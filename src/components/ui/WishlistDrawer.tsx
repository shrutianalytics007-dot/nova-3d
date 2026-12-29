'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useOrbitalStore, type WishlistItem } from '@/store/useOrbitalStore';
import { createClient } from '@/lib/supabase/client';

interface WishlistDrawerProps {
  userId?: string | null;
}

export function WishlistDrawer({ userId }: WishlistDrawerProps) {
  const wishlistOpen = useOrbitalStore((s) => s.wishlistOpen);
  const setWishlistOpen = useOrbitalStore((s) => s.setWishlistOpen);
  const wishlistItems = useOrbitalStore((s) => s.wishlistItems);
  const removeLocalWishlist = useOrbitalStore((s) => s.removeLocalWishlist);
  const addLocalCartItem = useOrbitalStore((s) => s.addLocalCartItem);
  const setCartOpen = useOrbitalStore((s) => s.setCartOpen);

  const [movingId, setMovingId] = useState<string | null>(null);

  const handleRemove = async (variantId: string) => {
    removeLocalWishlist(variantId);
    if (!userId) return;
    const supabase = createClient();
    await supabase
      .from('wishlists')
      .delete()
      .eq('user_id', userId)
      .eq('variant_id', variantId);
  };

  const handleMoveToCart = async (item: WishlistItem) => {
    setMovingId(item.variantId);
    try {
      if (userId) {
        const supabase = createClient();
        const { data: cart } = await supabase
          .from('carts')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle();

        if (cart) {
          const { data: existing } = await supabase
            .from('cart_items')
            .select('id, quantity')
            .eq('cart_id', cart.id)
            .eq('variant_id', item.variantId)
            .maybeSingle();

          if (existing) {
            await supabase
              .from('cart_items')
              .update({ quantity: existing.quantity + 1 })
              .eq('id', existing.id);
          } else {
            await supabase.from('cart_items').insert({
              cart_id: cart.id,
              product_id: item.productId,
              variant_id: item.variantId,
              quantity: 1,
            });
          }
        }

        await supabase
          .from('wishlists')
          .delete()
          .eq('user_id', userId)
          .eq('variant_id', item.variantId);
      }

      addLocalCartItem({
        productId: item.productId,
        variantId: item.variantId,
        sku: item.sku,
        title: item.title,
        variantTitle: item.variantTitle,
        colorHex: item.colorHex,
        priceCents: item.priceCents,
        quantity: 1,
      });
      removeLocalWishlist(item.variantId);
      setWishlistOpen(false);
      setCartOpen(true);
    } finally {
      setMovingId(null);
    }
  };

  return (
    <AnimatePresence>
      {wishlistOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWishlistOpen(false)}
            className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="NOVA Wishlist"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#c9a96e]/25 bg-[#090a0e]/95 p-6 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#c9a96e]">
                  SAVED SPECIMENS // SYNCED
                </p>
                <h2 className="font-serif text-2xl text-[#f4f0e8]">
                  Atelier Wishlist
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#d8d0c3] hover:border-[#c9a96e]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto py-5 pr-1">
              {wishlistItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Heart className="h-7 w-7 text-[#c9a96e]/60" />
                  <p className="font-serif mt-3 text-xl text-[#d8d0c3]">
                    Your Wishlist is empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#9e9689]">
                    Inspect any 3D orbital node and tap the heart icon to save
                    specimens across sessions.
                  </p>
                </div>
              ) : (
                wishlistItems.map((item) => (
                  <div
                    key={item.variantId}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="h-8 w-8 shrink-0 rounded-full border border-white/25"
                          style={{ backgroundColor: item.colorHex }}
                        />
                        <div>
                          <p className="font-serif text-base text-[#f4f0e8]">
                            {item.title}
                          </p>
                          <p className="font-mono text-[10px] text-[#9e9689]">
                            {item.variantTitle} · {item.sku}
                          </p>
                          <p className="mt-0.5 font-mono text-xs text-[#e8dfd0]">
                            ${(item.priceCents / 100).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(item.variantId)}
                        className="p-1.5 text-[#9e9689] hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={movingId === item.variantId}
                      onClick={() => handleMoveToCart(item)}
                      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full border border-[#c9a96e]/50 bg-[#c9a96e]/12 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#e8dfd0] transition hover:bg-[#c9a96e] hover:text-[#060709] disabled:opacity-50"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>
                        {movingId === item.variantId
                          ? 'Moving...'
                          : 'Move to Cart'}
                      </span>
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-white/10 pt-4">
              <Link
                href="/wishlist"
                onClick={() => setWishlistOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#d8d0c3] transition hover:border-[#c9a96e] hover:text-[#e8dfd0]"
              >
                <span>Open Full Wishlist Page</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
