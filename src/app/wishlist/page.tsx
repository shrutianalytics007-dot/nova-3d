'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useOrbitalStore, type WishlistItem } from '@/store/useOrbitalStore';
import { createClient } from '@/lib/supabase/client';

export default function WishlistPage() {
  const router = useRouter();
  const wishlistItems = useOrbitalStore((s) => s.wishlistItems);
  const removeLocalWishlist = useOrbitalStore((s) => s.removeLocalWishlist);
  const addLocalCartItem = useOrbitalStore((s) => s.addLocalCartItem);

  const handleRemove = async (variantId: string) => {
    removeLocalWishlist(variantId);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from('wishlists')
        .delete()
        .eq('user_id', user.id)
        .eq('variant_id', variantId);
    }
  };

  const handleMoveToCart = async (item: WishlistItem) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: cart } = await supabase
        .from('carts')
        .select('id')
        .eq('user_id', user.id)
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
        .eq('user_id', user.id)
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
    router.push('/');
  };

  return (
    <main className="min-h-screen bg-[#060709] px-4 py-10 text-[#f4f0e8] md:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9e9689] hover:text-[#c9a96e]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to 3D Orbit</span>
          </Link>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#c9a96e]">
            SAVED SPECIMENS // WISHLIST
          </p>
          <h1 className="font-serif mt-1 text-4xl text-[#f4f0e8]">
            Atelier Wishlist ({wishlistItems.length})
          </h1>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0a0b10] p-12 text-center">
            <Heart className="mx-auto h-8 w-8 text-[#c9a96e]/60" />
            <p className="font-serif mt-3 text-2xl text-[#f4f0e8]">
              No saved specimens yet
            </p>
            <p className="mt-1 text-xs text-[#9e9689]">
              Click any 3D orbital node and tap the heart icon to save garments.
            </p>
            <Link
              href="/"
              className="mt-5 inline-block rounded-full bg-[#c9a96e] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-widest text-[#060709]"
            >
              Enter 3D Orbit
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {wishlistItems.map((item) => (
              <div
                key={item.variantId}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0a0b10] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-10 w-10 rounded-full border border-white/25"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <div>
                      <p className="font-serif text-xl text-[#f4f0e8]">
                        {item.title}
                      </p>
                      <p className="font-mono text-[10px] text-[#9e9689]">
                        {item.variantTitle} · {item.sku}
                      </p>
                      <p className="mt-1 font-mono text-sm text-[#c9a96e]">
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
                  onClick={() => handleMoveToCart(item)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#c9a96e] py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#060709] hover:bg-[#dec28c]"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Move to Cart</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
