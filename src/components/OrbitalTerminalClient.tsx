'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { createClient } from '@/lib/supabase/client';
import { useOrbitalStore, type PersistentCartLine, type WishlistItem } from '@/store/useOrbitalStore';
import { ORBITAL_NODES } from '@/data/orbitalNodes';
import { TelemetryCurtain } from './ui/TelemetryCurtain';
import { TerminalHeader } from './ui/TerminalHeader';
import { NodeInspectorDrawer } from './ui/NodeInspectorDrawer';
import { CartDrawer } from './ui/CartDrawer';
import { WishlistDrawer } from './ui/WishlistDrawer';

const OrbitalStage = dynamic(
  () => import('./canvas/OrbitalStage').then((m) => m.OrbitalStage),
  { ssr: false },
);

interface OrbitalTerminalClientProps {
  userId?: string | null;
  userEmail?: string | null;
}

export function OrbitalTerminalClient({
  userId,
  userEmail,
}: OrbitalTerminalClientProps) {
  const nodes = useOrbitalStore((s) => s.nodes);
  const activeNodeId = useOrbitalStore((s) => s.activeNodeId);
  const selectNode = useOrbitalStore((s) => s.selectNode);
  const setCartItems = useOrbitalStore((s) => s.setCartItems);
  const wishlistItems = useOrbitalStore((s) => s.wishlistItems);
  const setWishlistItems = useOrbitalStore((s) => s.setWishlistItems);

  // Hydrate persistent Supabase cart & merge guest wishlist on login
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    async function syncAccountState() {
      try {
        const supabase = createClient();

        // 1. Sync Cart
        const { data: cart } = await supabase
          .from('carts')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle();

        if (cart && !cancelled) {
          const { data: rows } = await supabase
            .from('cart_items')
            .select('id, product_id, variant_id, quantity')
            .eq('cart_id', cart.id);

          if (rows && !cancelled) {
            const hydrated: PersistentCartLine[] = [];
            for (const row of rows) {
              const node = ORBITAL_NODES.find((n) => n.id === row.product_id);
              const variant = node?.variants.find((v) => v.id === row.variant_id);
              if (node && variant) {
                hydrated.push({
                  id: row.id,
                  productId: node.id,
                  variantId: variant.id,
                  sku: variant.sku,
                  title: node.title,
                  variantTitle: variant.title,
                  colorHex: variant.colorHex,
                  priceCents: variant.priceCents,
                  quantity: row.quantity,
                });
              }
            }
            if (hydrated.length > 0) setCartItems(hydrated);
          }
        }

        // 2. Merge Guest LocalStorage Wishlist into Supabase & Hydrate
        if (wishlistItems.length > 0) {
          await supabase.from('wishlists').upsert(
            wishlistItems.map((w) => ({
              user_id: userId,
              product_id: w.productId,
              variant_id: w.variantId,
            })),
            { onConflict: 'user_id,variant_id' },
          );
        }

        const { data: wlRows } = await supabase
          .from('wishlists')
          .select('product_id, variant_id, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (wlRows && !cancelled) {
          const merged: WishlistItem[] = [];
          for (const row of wlRows) {
            const node = ORBITAL_NODES.find((n) => n.id === row.product_id);
            const variant = node?.variants.find((v) => v.id === row.variant_id);
            if (node && variant) {
              merged.push({
                productId: node.id,
                variantId: variant.id,
                sku: variant.sku,
                title: node.title,
                variantTitle: variant.title,
                colorHex: variant.colorHex,
                priceCents: variant.priceCents,
                addedAt: row.created_at,
              });
            }
          }
          setWishlistItems(merged);
        }
      } catch {
        // Ignore if schema is not yet seeded
      }
    }

    syncAccountState();
    return () => {
      cancelled = true;
    };
  }, [userId, setCartItems, setWishlistItems]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#060709] text-[#f4f0e8]">
      <TelemetryCurtain />
      <TerminalHeader userEmail={userEmail} />

      {/* 3D Kinetic Orbital Interface */}
      <div className="h-full w-full">
        <OrbitalStage />
      </div>

      {/* Bottom Orbital Node Quick-Select Telemetry Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
        <div className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-[#090a0e]/80 p-1.5 backdrop-blur-xl">
          {nodes.map((node) => {
            const active = node.id === activeNodeId;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => selectNode(node.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition ${
                  active
                    ? 'bg-[#c9a96e] font-semibold text-[#060709]'
                    : 'text-[#c8c2b8] hover:bg-white/5 hover:text-white'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    active ? 'bg-[#060709]' : 'bg-[#c9a96e]'
                  }`}
                />
                <span>{node.sku}</span>
                <span className="hidden sm:inline opacity-75">
                  · {node.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <NodeInspectorDrawer userId={userId} />
      <WishlistDrawer userId={userId} />
      <CartDrawer userId={userId} />
    </main>
  );
}
