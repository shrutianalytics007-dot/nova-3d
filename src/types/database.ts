export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type ReviewStatus = 'published' | 'flagged';
export type FitScale = 'Sculpted / Runs Small' | 'True to Spec' | 'Relaxed Drape';

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  default_address_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at: string;
}

export interface NodeConfigJson {
  orbitRadius: number;
  orbitSpeed: number;
  orbitPhase: number;
  inclination: number;
  weave: 'velvet' | 'silk' | 'wool' | 'sequin';
  fabricWeight: string;
  fitScale: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  price_cents: number;
  node_config_json: NodeConfigJson;
  is_active: boolean;
  created_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  title: string;
  size: string;
  color_name: string;
  color_hex: string;
  price_cents: number;
  stock_quantity: number;
  node_config_json: Record<string, unknown>;
  is_active: boolean;
  created_at: string;
}

export interface Cart {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  variant_id: string;
  quantity: number;
  created_at: string;
}

export interface ShippingAddressSnapshot {
  recipient_name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  currency: string;
  shipping_address_snapshot: ShippingAddressSnapshot;
  delivery_notes: string;
  created_at: string;
  updated_at: string;
}

export interface MeasurementSnapshot {
  profile_id: string;
  profile_name: string;
  height_cm: number;
  chest_cm: number;
  waist_cm: number;
  hip_cm: number;
  shoulder_cm: number;
  inseam_cm: number;
  notes?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string;
  sku_snapshot: string;
  title_snapshot: string;
  variant_title_snapshot: string;
  price_cents_snapshot: number;
  quantity: number;
  measurement_snapshot: MeasurementSnapshot | null;
  created_at: string;
}

export interface WishlistRecord {
  id: string;
  user_id: string;
  product_id: string;
  variant_id: string;
  created_at: string;
}

export interface MeasurementProfile {
  id: string;
  user_id: string;
  profile_name: string;
  height_cm: number;
  chest_cm: number;
  waist_cm: number;
  hip_cm: number;
  shoulder_cm: number;
  inseam_cm: number;
  notes: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Shipment {
  id: string;
  order_id: string;
  carrier: string;
  tracking_code: string;
  estimated_delivery: string | null;
  dispatched_at: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  order_item_id: string | null;
  author_name: string;
  rating: number;
  fit_scale: FitScale;
  title: string;
  body: string;
  verified_purchase: boolean;
  status: ReviewStatus;
  created_at: string;
}
