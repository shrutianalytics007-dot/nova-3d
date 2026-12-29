'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, Heart, RotateCcw, ShoppingBag, X } from 'lucide-react';
import { useOrbitalStore } from '@/store/useOrbitalStore';
import { createClient } from '@/lib/supabase/client';
import { ReviewsPanel } from './ReviewsPanel';

interface NodeInspectorDrawerProps {
  userId?: string | null;
}

export function NodeInspectorDrawer({ userId }: NodeInspectorDrawerProps) {
  const nodes = useOrbitalStore((s) => s.nodes);
  const activeNodeId = useOrbitalStore((s) => s.activeNodeId);
  const inspectorOpen = useOrbitalStore((s) => s.inspectorOpen);
  const closeInspector = useOrbitalStore((s) => s.closeInspector);
  const selectedVariantByProduct = useOrbitalStore((s) => s.selectedVariantByProduct);
  const selectVariant = useOrbitalStore((s) => s.selectVariant);
  const addLocalCartItem = useOrbitalStore((s) => s.addLocalCartItem);
  const wishlistItems = useOrbitalStore((s) => s.wishlistItems);
  const toggleLocalWishlist = useOrbitalStore((s) => s.toggleLocalWishlist);

  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const [adding, setAdding] = useState(false);

  const activeNode = nodes.find((n) => n.id === activeNodeId);
  const activeVariant = activeNode
    ? activeNode.variants.find(
        (v) => v.id === selectedVariantByProduct[activeNode.id],
      ) ?? activeNode.variants[0]
    : null;

  const isWishlisted = Boolean(
    activeVariant && wishlistItems.some((w) => w.variantId === activeVariant.id),
  );

  const handleToggleWishlist = async () => {
    if (!activeNode || !activeVariant) return;
    const added = toggleLocalWishlist({
      productId: activeNode.id,
      variantId: activeVariant.id,
      sku: activeVariant.sku,
      title: activeNode.title,
      variantTitle: activeVariant.title,
      colorHex: activeVariant.colorHex,
      priceCents: activeVariant.priceCents,
      addedAt: new Date().toISOString(),
    });

    if (!userId) return;
    const supabase = createClient();
    if (added) {
      await supabase.from('wishlists').upsert(
        {
          user_id: userId,
          product_id: activeNode.id,
          variant_id: activeVariant.id,
        },
        { onConflict: 'user_id,variant_id' },
      );
    } else {
      await supabase
        .from('wishlists')
        .delete()
        .eq('user_id', userId)
        .eq('variant_id', activeVariant.id);
    }
  };

  const handleAddToCart = async () => {
    if (!activeNode || !activeVariant) return;
    setAdding(true);

    try {
      if (userId) {
        const supabase = createClient();
        const { data: cart } = await supabase
          .from('carts')
          .select('id')
          .eq('user_id', userId)
          .single();

        if (cart) {
          const { data: existing } = await supabase
            .from('cart_items')
            .select('id, quantity')
            .eq('cart_id', cart.id)
            .eq('variant_id', activeVariant.id)
            .maybeSingle();

          if (existing) {
            await supabase
              .from('cart_items')
              .update({ quantity: existing.quantity + 1 })
              .eq('id', existing.id);
          } else {
            await supabase.from('cart_items').insert({
              cart_id: cart.id,
              product_id: activeNode.id,
              variant_id: activeVariant.id,
              quantity: 1,
            });
          }
        }
      }

      addLocalCartItem({
        productId: activeNode.id,
        variantId: activeVariant.id,
        sku: activeVariant.sku,
        title: activeNode.title,
        variantTitle: activeVariant.title,
        colorHex: activeVariant.colorHex,
        priceCents: activeVariant.priceCents,
        quantity: 1,
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <AnimatePresence>
      {inspectorOpen && activeNode && activeVariant && (
        <motion.aside
          key={activeNode.id}
          initial={{ x: '100%', opacity: 0.4 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 310, damping: 32 }}
          className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-[#c9a96e]/25 bg-[#090a0e]/92 p-6 shadow-2xl backdrop-blur-2xl"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#c9a96e]">
                NODE TELEMETRY · {activeNode.sku}
              </p>
              <h2 className="font-serif mt-1 text-3xl text-[#f4f0e8]">
                {activeNode.title}
              </h2>
              <p className="text-xs text-[#9e9689]">{activeNode.subtitle}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                  isWishlisted
                    ? 'border-[#c9a96e] bg-[#c9a96e]/20 text-[#c9a96e]'
                    : 'border-white/15 text-[#d8d0c3] hover:border-[#c9a96e]'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-[#c9a96e]' : ''}`}
                />
              </button>
              <button
                type="button"
                onClick={closeInspector}
                aria-label="Return to orbit"
                className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#d8d0c3] transition hover:border-[#c9a96e]"
              >
                <RotateCcw className="h-3 w-3 text-[#c9a96e]" />
                <span>Orbit</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Scrollable Technical Specification Overlay */}
          <div className="flex-1 space-y-5 overflow-y-auto py-5 pr-1">
            <p className="text-xs leading-relaxed text-[#c6beb2]">
              {activeNode.description}
            </p>

            {/* Technical Telemetry Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {[
                ['Fabric Weight', activeNode.telemetry.fabricWeight],
                ['Weave Structure', activeNode.telemetry.weave.toUpperCase()],
                ['Fit Scale', activeNode.telemetry.fitScale],
                ['Tensile Index', activeNode.telemetry.tensileIndex],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
                >
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#9e9689]">
                    {label}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#f4f0e8]">{val}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 font-mono text-[11px] text-[#b4a792]">
              <span className="text-[#c9a96e]">WEAVE SPEC:</span>{' '}
              {activeNode.telemetry.weaveSpec}
            </div>

            {/* Variant & Stock Selector */}
            <div>
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                <span className="text-[#9e9689]">Select Specimen Variant</span>
                <span className="text-emerald-300">
                  {activeVariant.stockQuantity} IN STOCK
                </span>
              </div>
              <div className="space-y-2">
                {activeNode.variants.map((variant) => {
                  const selected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => selectVariant(activeNode.id, variant.id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                        selected
                          ? 'border-[#c9a96e] bg-[#c9a96e]/12'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-5 w-5 rounded-full border border-white/30"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                        <div>
                          <p className="text-xs font-medium text-[#f4f0e8]">
                            {variant.title}
                          </p>
                          <p className="font-mono text-[10px] text-[#9e9689]">
                            SKU: {variant.sku}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#e8dfd0]">
                        ${(variant.priceCents / 100).toLocaleString()}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Demo One Video Preview inside Node Inspector Drawer */}
            <div className="rounded-xl border border-white/10 bg-black/40 p-3">
              <button
                type="button"
                onClick={() => setShowVideoPreview((v) => !v)}
                className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#e8dfd0]"
              >
                <span className="flex items-center gap-2">
                  <Film className="h-3.5 w-3.5 text-[#c9a96e]" />
                  Demo One Motion Textile Reel
                </span>
                <span className="text-[#c9a96e]">
                  {showVideoPreview ? 'Hide' : 'Preview'}
                </span>
              </button>
              {showVideoPreview && (
                <video
                  src="/videos/demo%20one/nova-atelier.mp4"
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  className="mt-3 aspect-video w-full rounded-lg border border-white/10 object-cover"
                />
              )}
            </div>

            {/* Verified Reviews */}
            <ReviewsPanel productId={activeNode.id} userId={userId} />
          </div>

          {/* Footer Action */}
          <div className="border-t border-white/10 pt-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9e9689]">
                Allocation Price
              </span>
              <span className="font-serif text-2xl text-[#e8dfd0]">
                ${(activeVariant.priceCents / 100).toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              disabled={adding || activeVariant.stockQuantity <= 0}
              onClick={handleAddToCart}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#c9a96e] py-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#060709] transition hover:bg-[#dec28c] disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{adding ? 'Syncing...' : 'Add to Persistent Cart'}</span>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
