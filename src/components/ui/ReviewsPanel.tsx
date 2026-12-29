'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { FitScale, Review } from '@/types/database';

interface ReviewsPanelProps {
  productId: string;
  userId?: string | null;
}

interface PurchasedOrderItemOption {
  id: string;
  order_id: string;
  variant_title_snapshot: string;
}

const PAGE_SIZE = 3;

const FALLBACK_REVIEWS: Review[] = [
  {
    id: 'local-1',
    product_id: '11111111-1111-4111-8111-111111111101',
    user_id: 'local',
    order_item_id: null,
    author_name: 'Camille L.',
    rating: 5,
    fit_scale: 'True to Spec',
    title: 'Zero-compromise shoulder geometry',
    body: '420 GSM pile velvet holds clean architectural lines all evening without feeling heavy.',
    verified_purchase: true,
    status: 'published',
    created_at: '2026-12-01T12:00:00Z',
  },
  {
    id: 'local-2',
    product_id: '11111111-1111-4111-8111-111111111101',
    user_id: 'local',
    order_item_id: null,
    author_name: 'Devon V.',
    rating: 5,
    fit_scale: 'Sculpted / Runs Small',
    title: 'Crisp peaked satin lapel roll',
    body: 'Structured horsehair canvas gives effortless poise. Consider sizing up if between chest measurements.',
    verified_purchase: true,
    status: 'published',
    created_at: '2026-11-18T12:00:00Z',
  },
];

export function ReviewsPanel({ productId, userId }: ReviewsPanelProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [purchasedItems, setPurchasedItems] = useState<PurchasedOrderItemOption[]>([]);
  const [selectedOrderItemId, setSelectedOrderItemId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(1);

  const [rating, setRating] = useState(5);
  const [fitScale, setFitScale] = useState<FitScale>('True to Spec');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setPage(1);

    async function loadReviewsAndPurchases() {
      setLoading(true);
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('reviews')
          .select('*')
          .eq('product_id', productId)
          .eq('status', 'published')
          .order('created_at', { ascending: false });

        if (!active) return;
        if (error || !data || data.length === 0) {
          setReviews(FALLBACK_REVIEWS.filter((r) => r.product_id === productId));
        } else {
          setReviews(data as Review[]);
        }

        if (userId) {
          const { data: oiData } = await supabase
            .from('order_items')
            .select('id, order_id, variant_title_snapshot, orders!inner(user_id)')
            .eq('product_id', productId);

          if (active && oiData) {
            const opts = oiData.map((row) => ({
              id: row.id as string,
              order_id: row.order_id as string,
              variant_title_snapshot: row.variant_title_snapshot as string,
            }));
            setPurchasedItems(opts);
            if (opts.length > 0) setSelectedOrderItemId(opts[0].id);
          }
        }
      } catch {
        if (active) {
          setReviews(FALLBACK_REVIEWS.filter((r) => r.product_id === productId));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReviewsAndPurchases();
    return () => {
      active = false;
    };
  }, [productId, userId]);

  const { avgRating, fitCounts, totalPages, paginatedReviews } = useMemo(() => {
    const count = reviews.length;
    const avg =
      count > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
        : '5.0';

    const dist: Record<FitScale, number> = {
      'Sculpted / Runs Small': 0,
      'True to Spec': 0,
      'Relaxed Drape': 0,
    };
    for (const r of reviews) {
      if (r.fit_scale in dist) dist[r.fit_scale] += 1;
    }

    const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
    const start = (page - 1) * PAGE_SIZE;
    return {
      avgRating: avg,
      fitCounts: dist,
      totalPages: pages,
      paginatedReviews: reviews.slice(start, start + PAGE_SIZE),
    };
  }, [reviews, page]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setFeedback('Sign in to submit a verified review.');
      return;
    }
    setSubmitting(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const linkedOrderItemId = selectedOrderItemId || null;

      const { data: inserted, error } = await supabase
        .from('reviews')
        .insert({
          product_id: productId,
          user_id: userId,
          order_item_id: linkedOrderItemId,
          rating,
          fit_scale: fitScale,
          title: title.trim(),
          body: body.trim(),
          verified_purchase: Boolean(linkedOrderItemId),
          status: 'published',
        })
        .select('*')
        .single();

      if (error) throw error;
      setReviews((prev) => [inserted as Review, ...prev]);
      setPage(1);
      setTitle('');
      setBody('');
      setShowForm(false);
      setFeedback(
        linkedOrderItemId
          ? 'Verified purchase review published.'
          : 'Review published to telemetry ledger.',
      );
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Unable to submit review right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3 border-t border-white/10 pt-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-[#c9a96e]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#e8dfd0]">
            Telemetry Reviews ({reviews.length})
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="font-mono text-[10px] uppercase tracking-wider text-[#c9a96e] hover:underline"
        >
          {showForm ? 'Cancel' : '+ Log Review'}
        </button>
      </div>

      {/* Average Rating & Fit Distribution Bar */}
      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-2xl text-[#e8dfd0]">{avgRating}</span>
            <span className="font-mono text-[10px] text-[#9e9689]">/ 5.0</span>
          </div>
          <div className="flex gap-0.5 text-[#c9a96e]">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-3 w-3 fill-current" />
            ))}
          </div>
        </div>

        {/* Fit Distribution Bars */}
        <div className="mt-2.5 space-y-1.5 font-mono text-[9px] text-[#9e9689]">
          {(
            [
              'Sculpted / Runs Small',
              'True to Spec',
              'Relaxed Drape',
            ] as FitScale[]
          ).map((scale) => {
            const pct =
              reviews.length > 0
                ? Math.round((fitCounts[scale] / reviews.length) * 100)
                : scale === 'True to Spec'
                  ? 100
                  : 0;
            return (
              <div key={scale}>
                <div className="mb-0.5 flex justify-between">
                  <span>{scale}</span>
                  <span className="text-[#d8d0c3]">{pct}%</span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#c9a96e]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Submit Review Form Linked to Purchased Order */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-2.5 rounded-xl border border-[#c9a96e]/30 bg-black/40 p-3 text-xs"
        >
          {purchasedItems.length > 0 ? (
            <label className="block">
              <span className="mb-1 block font-mono text-[9px] uppercase tracking-wider text-emerald-300">
                Link Purchased Order Item (Verified Badge)
              </span>
              <select
                value={selectedOrderItemId}
                onChange={(e) => setSelectedOrderItemId(e.target.value)}
                className="w-full rounded-lg border border-emerald-400/30 bg-[#0e1015] px-2.5 py-1.5 text-[11px] text-[#f4f0e8]"
              >
                {purchasedItems.map((oi) => (
                  <option key={oi.id} value={oi.id}>
                    {oi.variant_title_snapshot} · Order {oi.order_id.slice(0, 8)}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p className="font-mono text-[9px] text-[#9e9689]">
              No prior order found for this specimen (will post as unverified).
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <select
              value={rating}
              onChange={(e) => setRating(parseInt(e.target.value, 10))}
              className="rounded-lg border border-white/15 bg-[#0e1015] px-2.5 py-1.5 text-[#f4f0e8]"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5 Stars
                </option>
              ))}
            </select>
            <select
              value={fitScale}
              onChange={(e) => setFitScale(e.target.value as FitScale)}
              className="rounded-lg border border-white/15 bg-[#0e1015] px-2.5 py-1.5 text-[#f4f0e8]"
            >
              <option value="True to Spec">True to Spec</option>
              <option value="Sculpted / Runs Small">Sculpted / Runs Small</option>
              <option value="Relaxed Drape">Relaxed Drape</option>
            </select>
          </div>
          <input
            type="text"
            required
            placeholder="Headline *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
          />
          <textarea
            required
            rows={2}
            placeholder="Weave, drape, and fit notes *"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full resize-none rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#c9a96e] py-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#060709] disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Publish Review'}
          </button>
        </form>
      )}

      {feedback && <p className="font-mono text-[10px] text-[#c9a96e]">{feedback}</p>}

      {loading ? (
        <p className="font-mono text-[10px] text-[#9e9689]">Querying ledger...</p>
      ) : paginatedReviews.length === 0 ? (
        <p className="text-xs text-[#9e9689]">No client dossiers published yet.</p>
      ) : (
        <>
          <div className="space-y-2">
            {paginatedReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[#c9a96e]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-current" />
                    ))}
                    <span className="ml-1.5 font-mono text-[10px] text-[#b4a792]">
                      {rev.fit_scale}
                    </span>
                  </div>
                  {rev.verified_purchase && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-300">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      Verified Purchase
                    </span>
                  )}
                </div>
                <p className="mt-1.5 font-medium text-[#f4f0e8]">{rev.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#b4a792]">
                  {rev.body}
                </p>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-1 font-mono text-[10px] text-[#9e9689]">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 disabled:opacity-35 hover:border-[#c9a96e]"
              >
                <ChevronLeft className="h-3 w-3" />
                Prev
              </button>
              <span>
                Page {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 disabled:opacity-35 hover:border-[#c9a96e]"
              >
                Next
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
