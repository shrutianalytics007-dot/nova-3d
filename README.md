# NOVA — Orbital Textile Terminal & Luxury E-Commerce

Production-grade luxury e-commerce application built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **React Three Fiber**, **Framer Motion**, **Zustand**, and **Supabase**.

## Folder Structure

```text
public/
  videos/
    demo one/
      nova-atelier.mp4        # 30s muted autoplay loop for TelemetryCurtain & NodeInspector
src/
  app/
    page.tsx                  # Orbital 3D Terminal entry (Server Component)
    auth/page.tsx             # Sign Up / Login
    account/page.tsx          # Protected client profile & shipping addresses
    account/measurements/     # Protected bespoke measurement profiles CRUD (cm/in)
    orders/page.tsx           # Protected orders list
    orders/[id]/page.tsx      # Itemized receipt + shipment timeline
    wishlist/page.tsx         # Persistent wishlist page
  components/
    canvas/                   # 3D OrbitalStage, OrbitalNode, OrbitalCameraRig
    ui/                       # TelemetryCurtain, TerminalHeader, NodeInspectorDrawer,
                              # CartDrawer, WishlistDrawer, ReviewsPanel
    OrbitalTerminalClient.tsx
  data/
    orbitalNodes.ts           # Orbital node telemetry & fallback catalog
  lib/
    audio.ts                  # Organic Web Audio API UI feedback engine
    supabase/                 # client.ts, server.ts, middleware.ts
  store/
    useOrbitalStore.ts        # Zustand store (3D orbit state, cart, persisted wishlist)
  types/
    database.ts               # Supabase TypeScript interfaces
supabase/
  schema.sql                  # Tables, enums, RLS policies, triggers & create_order_from_cart RPC
```

## Supabase Setup

1. Open your **Supabase Dashboard → SQL Editor**.
2. Paste and execute the full contents of `supabase/schema.sql`.
3. In **Authentication → Providers**, ensure Email/Password sign-up is enabled.

## Local Development

```bash
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Deploying to Vercel

1. Push this repository to GitHub (ensure `public/videos/demo one/nova-atelier.mp4` is committed or hosted via CDN).
2. Import the project in **Vercel → Add New Project**.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Keep the default **Framework Preset: Next.js** (`next build`).
5. In **Supabase → Authentication → URL Configuration**, add your Vercel production domain (`https://your-app.vercel.app/**`) to **Redirect URLs**.
