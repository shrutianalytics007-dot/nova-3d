import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Package, Truck } from 'lucide-react';
import { createServerSupabase } from '@/lib/supabase/server';
import type { Order, OrderItem, Shipment } from '@/types/database';

export const dynamic = 'force-dynamic';

interface OrderWithDetails extends Order {
  order_items: OrderItem[];
  shipments: Shipment[];
}

export default async function OrdersPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth?next=/orders');
  }

  const { data } = await supabase
    .from('orders')
    .select('*, order_items(*), shipments(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  const orders = (data ?? []) as OrderWithDetails[];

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
          <Link
            href="/account"
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c9a96e] hover:underline"
          >
            Client Account
          </Link>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#c9a96e]">
            PROTECTED ROUTE // ORDER LEDGER
          </p>
          <h1 className="font-serif mt-1 text-4xl text-[#f4f0e8]">
            Immutable Orders &amp; Shipments
          </h1>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0a0b10] p-10 text-center">
            <Package className="mx-auto h-8 w-8 text-[#c9a96e]" />
            <p className="font-serif mt-3 text-2xl text-[#f4f0e8]">
              No orders executed yet
            </p>
            <p className="mt-1 text-xs text-[#9e9689]">
              Allocate an orbital specimen from the 3D terminal and complete
              checkout to generate an immutable order dossier.
            </p>
            <Link
              href="/"
              className="mt-5 inline-block rounded-full bg-[#c9a96e] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-widest text-[#060709]"
            >
              Enter 3D Orbit
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const shipment = order.shipments?.[0];
              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-white/10 bg-[#0a0b10] p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#9e9689]">
                        Order UUID
                      </p>
                      <Link
                        href={`/orders/${order.id}`}
                        className="font-mono text-xs text-[#c9a96e] hover:underline"
                      >
                        {order.id} →
                      </Link>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full border border-[#c9a96e]/50 bg-[#c9a96e]/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#e8dfd0]">
                        {order.status}
                      </span>
                      <span className="font-serif text-2xl text-[#c9a96e]">
                        ${(order.total_cents / 100).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Line Item Snapshots */}
                  <div className="mt-4 space-y-2">
                    {order.order_items?.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-medium text-[#f4f0e8]">
                            {item.title_snapshot}
                          </p>
                          <p className="font-mono text-[10px] text-[#9e9689]">
                            {item.variant_title_snapshot} · SKU {item.sku_snapshot} · Qty{' '}
                            {item.quantity}
                          </p>
                        </div>
                        <span className="font-mono text-[#e8dfd0]">
                          ${((item.price_cents_snapshot * item.quantity) / 100).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Shipping Snapshot & Shipment Telemetry */}
                  <div className="mt-4 grid gap-3 border-t border-white/10 pt-4 text-xs sm:grid-cols-2">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#9e9689]">
                        Shipping Address Snapshot
                      </p>
                      <p className="mt-1 text-[#d8d0c3]">
                        {order.shipping_address_snapshot?.recipient_name} ·{' '}
                        {order.shipping_address_snapshot?.line1},{' '}
                        {order.shipping_address_snapshot?.city}{' '}
                        {order.shipping_address_snapshot?.postal_code},{' '}
                        {order.shipping_address_snapshot?.country}
                      </p>
                    </div>

                    {shipment && (
                      <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                        <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#c9a96e]">
                          <Truck className="h-3.5 w-3.5" />
                          {shipment.carrier}
                        </p>
                        <p className="mt-1 font-mono text-xs text-[#f4f0e8]">
                          Tracking: {shipment.tracking_code}
                        </p>
                        {shipment.estimated_delivery && (
                          <p className="font-mono text-[10px] text-[#9e9689]">
                            Est. Delivery: {shipment.estimated_delivery}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
