-- ============================================================================
-- NOVA LUXURY ORBITAL COMMERCE — PRODUCTION SUPABASE SCHEMA & RPC
-- ============================================================================
-- Run this entire script inside the Supabase SQL Editor.
-- Includes:
--   A. profiles
--   B. addresses
--   C. products & product_variants
--   D. carts & cart_items
--   E. orders & order_items (with order_status enum & immutable snapshots)
--   F. shipments
--   G. reviews (with verified_purchase & moderation status)
--   + Row Level Security (RLS) policies
--   + Auth user bootstrap trigger
--   + Transactional PL/pgSQL RPC: create_order_from_cart(...)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE order_status AS ENUM (
    'pending',
    'paid',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE review_status AS ENUM ('published', 'flagged');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ----------------------------------------------------------------------------
-- A. PROFILES & B. ADDRESSES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  default_address_id UUID NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Primary Residence',
  recipient_name TEXT NOT NULL DEFAULT '',
  line1 TEXT NOT NULL,
  line2 TEXT DEFAULT '',
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'France',
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_default_address_fkey;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_default_address_fkey
  FOREIGN KEY (default_address_id)
  REFERENCES public.addresses(id)
  ON DELETE SET NULL;

-- ----------------------------------------------------------------------------
-- C. PRODUCTS & PRODUCT_VARIANTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Atelier',
  description TEXT NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  node_config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  size TEXT NOT NULL DEFAULT 'M',
  color_name TEXT NOT NULL DEFAULT 'Obsidian',
  color_hex TEXT NOT NULL DEFAULT '#141419',
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  node_config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- D. CARTS & CART_ITEMS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cart_id, variant_id)
);

-- ----------------------------------------------------------------------------
-- E. ORDERS & ORDER_ITEMS (Immutable Snapshots)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  status order_status NOT NULL DEFAULT 'pending',
  subtotal_cents INTEGER NOT NULL CHECK (subtotal_cents >= 0),
  shipping_cents INTEGER NOT NULL DEFAULT 0 CHECK (shipping_cents >= 0),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  shipping_address_snapshot JSONB NOT NULL,
  delivery_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE RESTRICT,
  sku_snapshot TEXT NOT NULL,
  title_snapshot TEXT NOT NULL,
  variant_title_snapshot TEXT NOT NULL,
  price_cents_snapshot INTEGER NOT NULL CHECK (price_cents_snapshot >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  measurement_snapshot JSONB NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- H. WISHLISTS & I. MEASUREMENT PROFILES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, variant_id)
);

CREATE TABLE IF NOT EXISTS public.measurement_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_name TEXT NOT NULL,
  height_cm NUMERIC(5,1) NOT NULL CHECK (height_cm BETWEEN 120 AND 230),
  chest_cm NUMERIC(5,1) NOT NULL CHECK (chest_cm BETWEEN 60 AND 160),
  waist_cm NUMERIC(5,1) NOT NULL CHECK (waist_cm BETWEEN 45 AND 150),
  hip_cm NUMERIC(5,1) NOT NULL CHECK (hip_cm BETWEEN 65 AND 165),
  shoulder_cm NUMERIC(5,1) NOT NULL CHECK (shoulder_cm BETWEEN 30 AND 65),
  inseam_cm NUMERIC(5,1) NOT NULL DEFAULT 78 CHECK (inseam_cm BETWEEN 55 AND 110),
  notes TEXT NOT NULL DEFAULT '',
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- F. SHIPMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID UNIQUE NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  carrier TEXT NOT NULL DEFAULT 'NOVA White-Glove Express',
  tracking_code TEXT NOT NULL,
  estimated_delivery DATE NULL,
  dispatched_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- G. REVIEWS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_item_id UUID NULL REFERENCES public.order_items(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL DEFAULT 'Verified Client',
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  fit_scale TEXT NOT NULL CHECK (fit_scale IN ('Sculpted / Runs Small', 'True to Spec', 'Relaxed Drape')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  verified_purchase BOOLEAN NOT NULL DEFAULT false,
  status review_status NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_addresses_user ON public.addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_variants_product ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_cart ON public.cart_items(cart_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id, status);
CREATE INDEX IF NOT EXISTS idx_wishlists_user ON public.wishlists(user_id);
CREATE INDEX IF NOT EXISTS idx_measurements_user ON public.measurement_profiles(user_id);

-- ----------------------------------------------------------------------------
-- AUTH BOOTSTRAP TRIGGER (Auto-create Profile + Cart on Sign Up)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''))
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.carts (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.measurement_profiles ENABLE ROW LEVEL SECURITY;

-- Profiles: users can view & update their own profile
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Addresses: users can CRUD their own addresses
CREATE POLICY "addresses_all_own" ON public.addresses
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Products & Variants: public read for active items
CREATE POLICY "products_public_read" ON public.products
  FOR SELECT USING (is_active = true);
CREATE POLICY "variants_public_read" ON public.product_variants
  FOR SELECT USING (is_active = true);

-- Carts & Cart Items: owned by authenticated user
CREATE POLICY "carts_all_own" ON public.carts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "cart_items_all_own" ON public.cart_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid()
    )
  );

-- Orders, Order Items & Shipments: read-only to owning user (writes happen via SECURITY DEFINER RPC)
CREATE POLICY "orders_select_own" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "order_items_select_own" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "shipments_select_own" ON public.shipments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = shipments.order_id AND o.user_id = auth.uid()
    )
  );

-- Reviews: anyone can read published reviews; authenticated users can insert/edit their own
CREATE POLICY "reviews_public_read" ON public.reviews
  FOR SELECT USING (status = 'published' OR auth.uid() = user_id);

CREATE POLICY "reviews_insert_own" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "reviews_update_own" ON public.reviews
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Wishlists & Measurement Profiles: owned by authenticated user
CREATE POLICY "wishlists_all_own" ON public.wishlists
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "measurement_profiles_all_own" ON public.measurement_profiles
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- TRANSACTIONAL PL/pgSQL RPC: create_order_from_cart(...)
-- ----------------------------------------------------------------------------
-- Locks cart & product_variants rows FOR UPDATE, validates stock, computes
-- totals server-side, decrements stock, snapshots shipping address & line items,
-- creates an initial shipment record, clears the cart, and returns order UUID.
-- ----------------------------------------------------------------------------
DROP FUNCTION IF EXISTS public.create_order_from_cart(JSONB, TEXT);
CREATE OR REPLACE FUNCTION public.create_order_from_cart(
  p_shipping_address JSONB,
  p_delivery_notes TEXT DEFAULT '',
  p_measurement_profile_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_cart_id UUID;
  v_order_id UUID;
  v_subtotal_cents INTEGER := 0;
  v_shipping_cents INTEGER := 0;
  v_total_cents INTEGER := 0;
  v_item_count INTEGER := 0;
  v_rec RECORD;
  v_tracking TEXT;
  v_measurement_snapshot JSONB := NULL;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to execute checkout.';
  END IF;

  IF p_shipping_address IS NULL
     OR COALESCE(TRIM(p_shipping_address->>'line1'), '') = ''
     OR COALESCE(TRIM(p_shipping_address->>'city'), '') = ''
     OR COALESCE(TRIM(p_shipping_address->>'postal_code'), '') = ''
     OR COALESCE(TRIM(p_shipping_address->>'country'), '') = '' THEN
    RAISE EXCEPTION 'Complete shipping address (line1, city, postal_code, country) is required.';
  END IF;

  -- Lock user's cart
  SELECT id INTO v_cart_id
  FROM public.carts
  WHERE user_id = v_user_id
  FOR UPDATE;

  IF v_cart_id IS NULL THEN
    RAISE EXCEPTION 'No active cart found for this account.';
  END IF;

  -- Validate every cart item and lock variant rows in deterministic order to avoid deadlocks
  FOR v_rec IN
    SELECT
      ci.id AS cart_item_id,
      ci.quantity,
      p.id AS product_id,
      p.title AS product_title,
      p.is_active AS product_active,
      pv.id AS variant_id,
      pv.sku AS variant_sku,
      pv.title AS variant_title,
      pv.price_cents,
      pv.stock_quantity,
      pv.is_active AS variant_active
    FROM public.cart_items ci
    JOIN public.products p ON p.id = ci.product_id
    JOIN public.product_variants pv ON pv.id = ci.variant_id
    WHERE ci.cart_id = v_cart_id
    ORDER BY pv.id
    FOR UPDATE OF pv
  LOOP
    v_item_count := v_item_count + 1;

    IF NOT v_rec.product_active OR NOT v_rec.variant_active THEN
      RAISE EXCEPTION 'Item % (%) is no longer active.', v_rec.product_title, v_rec.variant_sku;
    END IF;

    IF v_rec.stock_quantity < v_rec.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for % (%): requested %, available %.',
        v_rec.product_title, v_rec.variant_sku, v_rec.quantity, v_rec.stock_quantity;
    END IF;

    v_subtotal_cents := v_subtotal_cents + (v_rec.price_cents * v_rec.quantity);
  END LOOP;

  IF v_item_count = 0 THEN
    RAISE EXCEPTION 'Your cart is empty.';
  END IF;

  -- Snapshot selected (or default) measurement profile if available
  SELECT jsonb_build_object(
    'profile_id', mp.id,
    'profile_name', mp.profile_name,
    'height_cm', mp.height_cm,
    'chest_cm', mp.chest_cm,
    'waist_cm', mp.waist_cm,
    'hip_cm', mp.hip_cm,
    'shoulder_cm', mp.shoulder_cm,
    'inseam_cm', mp.inseam_cm,
    'notes', mp.notes
  ) INTO v_measurement_snapshot
  FROM public.measurement_profiles mp
  WHERE mp.user_id = v_user_id
    AND (
      (p_measurement_profile_id IS NOT NULL AND mp.id = p_measurement_profile_id)
      OR (p_measurement_profile_id IS NULL AND mp.is_default = true)
    )
  ORDER BY mp.is_default DESC, mp.updated_at DESC
  LIMIT 1;

  -- Complimentary insured white-glove shipping over $2,000, else $45
  IF v_subtotal_cents >= 200000 THEN
    v_shipping_cents := 0;
  ELSE
    v_shipping_cents := 4500;
  END IF;

  v_total_cents := v_subtotal_cents + v_shipping_cents;

  -- Create immutable Order record
  INSERT INTO public.orders (
    user_id,
    status,
    subtotal_cents,
    shipping_cents,
    total_cents,
    currency,
    shipping_address_snapshot,
    delivery_notes
  )
  VALUES (
    v_user_id,
    'paid',
    v_subtotal_cents,
    v_shipping_cents,
    v_total_cents,
    'USD',
    p_shipping_address,
    COALESCE(p_delivery_notes, '')
  )
  RETURNING id INTO v_order_id;

  -- Snapshot order items & decrement variant stock atomically
  FOR v_rec IN
    SELECT
      ci.quantity,
      p.id AS product_id,
      p.title AS product_title,
      pv.id AS variant_id,
      pv.sku AS variant_sku,
      pv.title AS variant_title,
      pv.price_cents
    FROM public.cart_items ci
    JOIN public.products p ON p.id = ci.product_id
    JOIN public.product_variants pv ON pv.id = ci.variant_id
    WHERE ci.cart_id = v_cart_id
  LOOP
    INSERT INTO public.order_items (
      order_id,
      product_id,
      variant_id,
      sku_snapshot,
      title_snapshot,
      variant_title_snapshot,
      price_cents_snapshot,
      quantity,
      measurement_snapshot
    )
    VALUES (
      v_order_id,
      v_rec.product_id,
      v_rec.variant_id,
      v_rec.variant_sku,
      v_rec.product_title,
      v_rec.variant_title,
      v_rec.price_cents,
      v_rec.quantity,
      v_measurement_snapshot
    );

    UPDATE public.product_variants
    SET stock_quantity = stock_quantity - v_rec.quantity
    WHERE id = v_rec.variant_id;
  END LOOP;

  -- Create shipment telemetry record
  v_tracking := 'NV-' || UPPER(SUBSTRING(REPLACE(v_order_id::text, '-', ''), 1, 10));
  INSERT INTO public.shipments (
    order_id,
    carrier,
    tracking_code,
    estimated_delivery
  )
  VALUES (
    v_order_id,
    'NOVA Orbital Armored Courier',
    v_tracking,
    (CURRENT_DATE + INTERVAL '5 days')::date
  );

  -- Clear user's cart
  DELETE FROM public.cart_items WHERE cart_id = v_cart_id;

  RETURN v_order_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_order_from_cart(JSONB, TEXT, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order_from_cart(JSONB, TEXT, UUID) TO authenticated;

-- ----------------------------------------------------------------------------
-- SEED CATALOG (Matches 3D Orbital Nodes)
-- ----------------------------------------------------------------------------
INSERT INTO public.products (id, slug, sku, title, subtitle, category, description, price_cents, node_config_json, is_active)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'nocturne-velvet-tuxedo',
    'NV-ORB-01',
    'Nocturne Velvet Tuxedo',
    '420 GSM Mulberry Silk-Pile Architecture',
    'Evening Tailoring',
    'Precision-draped double-breasted evening jacket engineered with 3-ply horsehair chest canvas and bias-cut duchesse satin lapels.',
    345000,
    '{"orbitRadius": 2.15, "orbitSpeed": 0.24, "orbitPhase": 0.0, "inclination": 0.14, "weave": "velvet", "fabricWeight": "420 GSM", "fitScale": "Sculpted · EU 34-42"}'::jsonb,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'nova-draped-gown',
    'NV-ORB-02',
    'Nova Bias-Cut Gown',
    '30 Momme Liquid Charmeuse Column',
    'Gala Couture',
    'Cut on the true 45-degree bias and suspended 72 hours prior to hemming for fluid movement and controlled specular highlights.',
    490000,
    '{"orbitRadius": 2.65, "orbitSpeed": 0.19, "orbitPhase": 1.57, "inclination": -0.18, "weave": "silk", "fabricWeight": "30 Momme", "fitScale": "True to Spec · EU 34-42"}'::jsonb,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'sovereign-evening-cape',
    'NV-ORB-03',
    'Sovereign Opera Cape',
    '85/15 Double-Faced Cashmere-Silk',
    'Outerwear Architecture',
    'Hand-split double-faced cashmere seams closed with 9,600 invisible slip-stitches, anchored by a hammered brass collar clasp.',
    420000,
    '{"orbitRadius": 3.05, "orbitSpeed": 0.15, "orbitPhase": 3.14, "inclination": 0.22, "weave": "wool", "fabricWeight": "510 GSM", "fitScale": "Relaxed Drape · One / Bespoke"}'::jsonb,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'lumiere-sequined-bustier',
    'NV-ORB-04',
    'Lumière Steel-Boned Bustier',
    '14-Channel Spiral Steel & Micro-Paillette',
    'Cocktail Engineering',
    'Hand-anchored iridescent micro-paillettes over silk tulle mounted atop a 14-channel carbon-steel coutil core.',
    268000,
    '{"orbitRadius": 1.75, "orbitSpeed": 0.29, "orbitPhase": 4.71, "inclination": -0.12, "weave": "sequin", "fabricWeight": "380 GSM", "fitScale": "Precision Corseted · EU 34-40"}'::jsonb,
    true
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.product_variants (product_id, sku, title, size, color_name, color_hex, price_cents, stock_quantity, is_active)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'NV-ORB-01-OBS-M', 'Obsidian Velvet · M', 'M', 'Obsidian', '#141419', 345000, 12, true),
  ('11111111-1111-4111-8111-111111111101', 'NV-ORB-01-BRD-S', 'Bordeaux Velvet · S', 'S', 'Bordeaux', '#46101b', 345000, 8, true),
  ('11111111-1111-4111-8111-111111111102', 'NV-ORB-02-CHM-S', 'Champagne Silk · S', 'S', 'Champagne', '#d4ba8d', 490000, 6, true),
  ('11111111-1111-4111-8111-111111111102', 'NV-ORB-02-EMR-M', 'Emerald Charmeuse · M', 'M', 'Emerald', '#0f382c', 490000, 5, true),
  ('11111111-1111-4111-8111-111111111103', 'NV-ORB-03-NOI-M', 'Noir Cashmere · M', 'M', 'Noir', '#131316', 420000, 9, true),
  ('11111111-1111-4111-8111-111111111103', 'NV-ORB-03-ALB-L', 'Alabaster Wool · L', 'L', 'Alabaster', '#eae2d4', 420000, 4, true),
  ('11111111-1111-4111-8111-111111111104', 'NV-ORB-04-GLD-S', 'Gilded Champagne · S', 'S', 'Gilded', '#c29e5e', 268000, 10, true),
  ('11111111-1111-4111-8111-111111111104', 'NV-ORB-04-ONX-M', 'Onyx Paillette · M', 'M', 'Onyx', '#1c1e26', 268000, 7, true)
ON CONFLICT (sku) DO NOTHING;
