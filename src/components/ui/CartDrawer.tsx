'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Lock,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useOrbitalStore } from '@/store/useOrbitalStore';
import { createClient } from '@/lib/supabase/client';
import type { MeasurementProfile } from '@/types/database';

interface CartDrawerProps {
  userId?: string | null;
}

export function CartDrawer({ userId }: CartDrawerProps) {
  const router = useRouter();
  const cartOpen = useOrbitalStore((s) => s.cartOpen);
  const setCartOpen = useOrbitalStore((s) => s.setCartOpen);
  const cartItems = useOrbitalStore((s) => s.cartItems);
  const updateLocalCartQty = useOrbitalStore((s) => s.updateLocalCartQty);
  const removeLocalCartItem = useOrbitalStore((s) => s.removeLocalCartItem);
  const clearLocalCart = useOrbitalStore((s) => s.clearLocalCart);

  // Order & Delivery Shipping Address Form
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateProvince, setStateProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('France');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [measurementProfiles, setMeasurementProfiles] = useState<MeasurementProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!userId || !cartOpen) return;
    let active = true;
    async function loadMeasurements() {
      const supabase = createClient();
      const { data } = await supabase
        .from('measurement_profiles')
        .select('*')
        .eq('user_id', userId)
        .order('is_default', { ascending: false });
      if (!active || !data) return;
      const list = data as MeasurementProfile[];
      setMeasurementProfiles(list);
      const def = list.find((m) => m.is_default) ?? list[0];
      if (def) setSelectedProfileId(def.id);
    }
    loadMeasurements();
    return () => {
      active = false;
    };
  }, [userId, cartOpen]);

  const subtotalCents = cartItems.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0,
  );
  const shippingCents = subtotalCents >= 200000 || subtotalCents === 0 ? 0 : 4500;
  const totalCents = subtotalCents + shippingCents;

  const handleQtyChange = async (variantId: string, delta: number) => {
    updateLocalCartQty(variantId, delta);
    if (!userId) return;

    const supabase = createClient();
    const { data: cart } = await supabase
      .from('carts')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();
    if (!cart) return;

    const current = cartItems.find((i) => i.variantId === variantId);
    const nextQty = (current?.quantity ?? 1) + delta;
    if (nextQty <= 0) {
      await supabase
        .from('cart_items')
        .delete()
        .eq('cart_id', cart.id)
        .eq('variant_id', variantId);
    } else {
      await supabase
        .from('cart_items')
        .update({ quantity: nextQty })
        .eq('cart_id', cart.id)
        .eq('variant_id', variantId);
    }
  };

  const handleRemove = async (variantId: string) => {
    removeLocalCartItem(variantId);
    if (!userId) return;

    const supabase = createClient();
    const { data: cart } = await supabase
      .from('carts')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();
    if (!cart) return;

    await supabase
      .from('cart_items')
      .delete()
      .eq('cart_id', cart.id)
      .eq('variant_id', variantId);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!userId) {
      setCartOpen(false);
      router.push('/auth?next=/');
      return;
    }

    if (!line1.trim() || !city.trim() || !postalCode.trim() || !country.trim()) {
      setError('Complete shipping address (line1, city, postal code, country) is required.');
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data: newOrderId, error: rpcError } = await supabase.rpc(
        'create_order_from_cart',
        {
          p_shipping_address: {
            recipient_name: recipientName.trim(),
            phone: phone.trim(),
            line1: line1.trim(),
            city: city.trim(),
            state: stateProvince.trim(),
            postal_code: postalCode.trim(),
            country: country.trim(),
          },
          p_delivery_notes: deliveryNotes.trim(),
          p_measurement_profile_id: selectedProfileId || null,
        },
      );

      if (rpcError) throw rpcError;

      clearLocalCart();
      setOrderId(newOrderId as string);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Transactional checkout failed. Verify stock and Supabase schema.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="NOVA Persistent Cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#c9a96e]/25 bg-[#090a0e]/95 p-6 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#c9a96e]">
                  PERSISTENT CART &amp; DISPATCH
                </p>
                <h2 className="font-serif text-2xl text-[#f4f0e8]">Atelier Bag</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#d8d0c3] hover:border-[#c9a96e]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto py-5 pr-1">
              {orderId ? (
                <div className="space-y-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-300" />
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-300">
                    TRANSACTIONAL ORDER CONFIRMED
                  </p>
                  <p className="font-mono text-xs text-[#f4f0e8] break-all">
                    UUID: {orderId}
                  </p>
                  <p className="text-xs text-[#cfc9be]">
                    Stock decremented, address snapshotted, and shipment telemetry
                    initialized.
                  </p>
                  <Link
                    href={`/orders/${orderId}`}
                    onClick={() => setCartOpen(false)}
                    className="inline-block rounded-full bg-[#c9a96e] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-widest text-[#060709]"
                  >
                    View Itemized Receipt
                  </Link>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-serif text-xl text-[#d8d0c3]">
                    No orbital specimens allocated
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#9e9689]">
                    Click any kinetic 3D node to inspect fabric telemetry and add a
                    variant to your cart.
                  </p>
                </div>
              ) : (
                <>
                  {/* Line Items */}
                  <div className="space-y-2.5">
                    {cartItems.map((item) => (
                      <div
                        key={item.variantId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                      >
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
                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="flex items-center rounded-full border border-white/15 bg-black/40">
                                <button
                                  type="button"
                                  onClick={() => handleQtyChange(item.variantId, -1)}
                                  className="p-1 text-[#d8d0c3]"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="px-2 font-mono text-[11px] text-[#f4f0e8]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleQtyChange(item.variantId, 1)}
                                  className="p-1 text-[#d8d0c3]"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <span className="font-mono text-xs text-[#e8dfd0]">
                                ${((item.priceCents * item.quantity) / 100).toLocaleString()}
                              </span>
                            </div>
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
                    ))}
                  </div>

                  {/* Order & Delivery Shipping Form */}
                  <form id="nova-checkout-form" onSubmit={handleCheckout} className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#c9a96e]">
                      <Truck className="h-3.5 w-3.5" />
                      <span>Order &amp; Delivery Address</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <input
                        type="text"
                        required
                        placeholder="Recipient Name *"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
                      />
                      <input
                        type="tel"
                        placeholder="Phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
                      />
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Street Address Line 1 *"
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-xs text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
                    />

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <input
                        type="text"
                        required
                        placeholder="City *"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
                      />
                      <input
                        type="text"
                        placeholder="State / Region"
                        value={stateProvince}
                        onChange={(e) => setStateProvince(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <input
                        type="text"
                        required
                        placeholder="Postal Code *"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Country *"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
                      />
                    </div>

                    <input
                      type="text"
                      placeholder="Courier / Gate / Delivery Instructions"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-xs text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
                    />

                    {/* Measurement Profile Snapshot Selector */}
                    <div className="border-t border-white/10 pt-2.5">
                      <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                        <span className="flex items-center gap-1.5 text-[#c9a96e]">
                          <Ruler className="h-3 w-3" />
                          Measurement Snapshot
                        </span>
                        <Link
                          href="/account/measurements"
                          onClick={() => setCartOpen(false)}
                          className="text-[#9e9689] hover:text-[#c9a96e] underline"
                        >
                          Manage Profiles
                        </Link>
                      </div>
                      {measurementProfiles.length > 0 ? (
                        <select
                          value={selectedProfileId}
                          onChange={(e) => setSelectedProfileId(e.target.value)}
                          className="w-full rounded-lg border border-white/15 bg-[#0e1015] px-2.5 py-2 text-xs text-[#f4f0e8]"
                        >
                          {measurementProfiles.map((mp) => (
                            <option key={mp.id} value={mp.id}>
                              {mp.profile_name} ({mp.chest_cm} / {mp.waist_cm} /{' '}
                              {mp.hip_cm} cm){mp.is_default ? ' · Default' : ''}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="text-[11px] text-[#9e9689]">
                          No measurement profile saved yet (standard spec cut will be
                          used).
                        </p>
                      )}
                    </div>
                  </form>
                </>
              )}
            </div>

            {cartItems.length > 0 && !orderId && (
              <div className="border-t border-white/10 pt-4">
                <div className="space-y-1 font-mono text-[11px] text-[#9e9689]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-[#e8dfd0]">
                      ${(subtotalCents / 100).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Insured White-Glove Shipping</span>
                    <span className="text-[#e8dfd0]">
                      {shippingCents === 0 ? 'COMPLIMENTARY' : '$45'}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 text-xs text-[#f4f0e8]">
                    <span>SERVER TOTAL</span>
                    <span className="text-[#c9a96e]">
                      ${(totalCents / 100).toLocaleString()}
                    </span>
                  </div>
                </div>

                {error && (
                  <p className="mt-2 font-mono text-[11px] text-rose-300">{error}</p>
                )}

                <button
                  type="submit"
                  form="nova-checkout-form"
                  disabled={submitting}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#c9a96e] py-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#060709] transition hover:bg-[#dec28c] disabled:opacity-50"
                >
                  {userId ? (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      <span>
                        {submitting ? 'Executing RPC...' : 'Execute Order Checkout'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      <span>Sign In to Execute Checkout</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
