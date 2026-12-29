import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Ruler, Truck } from 'lucide-react';
import { createServerSupabase } from '@/lib/supabase/server';
import type { Order, OrderItem, OrderStatus, Shipment } from '@/types/database';

export const dynamic = 'force-dynamic';

interface OrderDetail extends Order {
  order_items: OrderItem[];
  shipments: Shipment[];
}

const TIMELINE_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'pending', label: 'Order Logged' },
  { status: 'paid', label: 'Payment Cleared' },
  { status: 'processing', label: 'Atelier Prep' },
  { status: 'shipped', label: 'Courier Transit' },
  { status: 'delivered', label: 'Delivered' },
];

export default async function OrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/auth?next=/orders/${params.id}`);
  }

  const { data } = await supabase
    .from('orders')
    .select('*, order_items(*), shipments(*)')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  const order = data as OrderDetail;
  const shipment = order.shipments?.[0];
  const currentStepIndex = Math.max(
    0,
    TIMELINE_STEPS.findIndex((s) => s.status === order.status),
  );

  return (
    <main className="min-h-screen bg-[#060709] px-4 py-10 text-[#f4f0e8] md:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9e9689] hover:text-[#c9a96e]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Orders</span>
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
            IMMUTABLE RECEIPT
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#9e9689]">
              ORDER UUID // {order.id}
            </p>
            <h1 className="font-serif mt-1 text-4xl text-[#f4f0e8]">
              Itemized Receipt &amp; Shipment Timeline
            </h1>
          </div>
          <span className="rounded-full border border-[#c9a96e]/50 bg-[#c9a96e]/15 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-[#e8dfd0]">
            {order.status}
          </span>
        </div>

        {/* Shipment Timeline */}
        <section className="rounded-2xl border border-white/10 bg-[#0a0b10] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
              <Truck className="h-3.5 w-3.5" />
              Shipment Telemetry
            </p>
            {shipment && (
              <p className="font-mono text-xs text-[#d8d0c3]">
                {shipment.carrier} · Tracking:{' '}
                <strong className="text-[#c9a96e]">{shipment.tracking_code}</strong>
              </p>
            )}
          </div>

          {order.status === 'cancelled' ? (
            <p className="mt-4 font-mono text-xs text-rose-300">
              This order was cancelled.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {TIMELINE_STEPS.map((step, idx) => {
                const completed = idx <= currentStepIndex;
                return (
                  <div
                    key={step.status}
                    className={`rounded-xl border p-3 ${
                      completed
                        ? 'border-[#c9a96e]/60 bg-[#c9a96e]/12'
                        : 'border-white/10 bg-white/[0.02] opacity-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] text-[#9e9689]">
                        0{idx + 1}
                      </span>
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          completed ? 'text-[#c9a96e]' : 'text-[#555]'
                        }`}
                      />
                    </div>
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-[#f4f0e8]">
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {shipment?.estimated_delivery && (
            <p className="mt-4 font-mono text-[11px] text-[#9e9689]">
              Estimated Delivery Date:{' '}
              <span className="text-[#f4f0e8]">{shipment.estimated_delivery}</span>
            </p>
          )}
        </section>

        {/* Itemized Line Items & Measurement Snapshots */}
        <section className="rounded-2xl border border-white/10 bg-[#0a0b10] p-6">
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
            Itemized Allocation Snapshots
          </p>
          <div className="space-y-3">
            {order.order_items?.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-serif text-xl text-[#f4f0e8]">
                      {item.title_snapshot}
                    </p>
                    <p className="font-mono text-[11px] text-[#9e9689]">
                      {item.variant_title_snapshot} · SKU {item.sku_snapshot} · Qty{' '}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="font-mono text-sm text-[#e8dfd0]">
                    ${((item.price_cents_snapshot * item.quantity) / 100).toLocaleString()}
                  </p>
                </div>

                {item.measurement_snapshot && (
                  <div className="mt-3 rounded-lg border border-[#c9a96e]/25 bg-black/40 p-3 font-mono text-[10px] text-[#b4a792]">
                    <p className="flex items-center gap-1.5 text-[#c9a96e]">
                      <Ruler className="h-3 w-3" />
                      Immutable Measurement Snapshot:{' '}
                      {item.measurement_snapshot.profile_name}
                    </p>
                    <p className="mt-1">
                      Height {item.measurement_snapshot.height_cm}cm · Chest{' '}
                      {item.measurement_snapshot.chest_cm}cm · Waist{' '}
                      {item.measurement_snapshot.waist_cm}cm · Hip{' '}
                      {item.measurement_snapshot.hip_cm}cm · Shoulder{' '}
                      {item.measurement_snapshot.shoulder_cm}cm
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="mt-5 space-y-1.5 border-t border-white/10 pt-4 font-mono text-xs text-[#9e9689]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-[#e8dfd0]">
                ${(order.subtotal_cents / 100).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Insured White-Glove Shipping</span>
              <span className="text-[#e8dfd0]">
                {order.shipping_cents === 0
                  ? 'COMPLIMENTARY'
                  : `$${(order.shipping_cents / 100).toLocaleString()}`}
              </span>
            </div>
            <div className="flex justify-between pt-2 text-sm text-[#f4f0e8]">
              <span>TOTAL PAID ({order.currency})</span>
              <span className="text-[#c9a96e]">
                ${(order.total_cents / 100).toLocaleString()}
              </span>
            </div>
          </div>
        </section>

        {/* Shipping Address & Delivery Instructions */}
        <section className="grid gap-4 rounded-2xl border border-white/10 bg-[#0a0b10] p-6 text-xs sm:grid-cols-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
              Shipping Address Snapshot
            </p>
            <p className="mt-2 text-[#f4f0e8]">
              {order.shipping_address_snapshot?.recipient_name}
            </p>
            <p className="text-[#b4a792]">
              {order.shipping_address_snapshot?.line1}
            </p>
            <p className="text-[#b4a792]">
              {order.shipping_address_snapshot?.city},{' '}
              {order.shipping_address_snapshot?.state}{' '}
              {order.shipping_address_snapshot?.postal_code}
            </p>
            <p className="text-[#b4a792]">
              {order.shipping_address_snapshot?.country}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
              Delivery Instructions
            </p>
            <p className="mt-2 text-[#d8d0c3]">
              {order.delivery_notes || 'No special courier instructions logged.'}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
