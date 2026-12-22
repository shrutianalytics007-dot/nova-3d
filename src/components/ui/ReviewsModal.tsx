import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, Star, ThumbsUp, X } from 'lucide-react';
import { COLLECTION, type GarmentSize } from '../../data/collection';
import type { GarmentReview } from '../../data/atelierData';
import { useStore } from '../../store/useStore';

const SIZES: GarmentSize[] = ['XS', 'S', 'M', 'L', 'Bespoke'];

export function ReviewsModal() {
  const open = useStore((s) => s.reviewsModalOpen);
  const closeModal = useStore((s) => s.closeReviewsModal);
  const selectedGarmentId = useStore((s) => s.selectedGarmentId);
  const reviews = useStore((s) => s.reviews);
  const addReview = useStore((s) => s.addReview);
  const markHelpful = useStore((s) => s.markReviewHelpful);

  const garment = useMemo(
    () => COLLECTION.find((g) => g.id === selectedGarmentId) ?? COLLECTION[0],
    [selectedGarmentId],
  );

  const garmentReviews = useMemo(
    () => reviews.filter((r) => r.garmentId === garment.id),
    [reviews, garment.id],
  );

  const [filter, setFilter] = useState<'all' | 'salon' | 'true'>('all');
  const [showForm, setShowForm] = useState(false);

  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState(5);
  const [fitVerdict, setFitVerdict] =
    useState<GarmentReview['fitVerdict']>('True to Size');
  const [sizeWorn, setSizeWorn] = useState<GarmentSize>('M');
  const [occasion, setOccasion] = useState('Black-Tie Gala');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, closeModal]);

  const filteredReviews = useMemo(() => {
    if (filter === 'salon') {
      return garmentReviews.filter(
        (r) => r.verifiedType === 'Verified Salon Fitting',
      );
    }
    if (filter === 'true') {
      return garmentReviews.filter((r) => r.fitVerdict === 'True to Size');
    }
    return garmentReviews;
  }, [garmentReviews, filter]);

  const stats = useMemo(() => {
    const count = garmentReviews.length || 1;
    const avg =
      garmentReviews.reduce((s, r) => s + r.rating, 0) / count;
    const fit =
      garmentReviews.reduce((s, r) => s + r.subScores.fit, 0) / count;
    const fabric =
      garmentReviews.reduce((s, r) => s + r.subScores.fabric, 0) / count;
    const craft =
      garmentReviews.reduce((s, r) => s + r.subScores.craft, 0) / count;
    return {
      avg: avg.toFixed(1),
      fit: fit.toFixed(1),
      fabric: fabric.toFixed(1),
      craft: craft.toFixed(1),
    };
  }, [garmentReviews]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !title.trim() || !comment.trim()) return;

    addReview({
      garmentId: garment.id,
      author: author.trim(),
      location: location.trim() || 'Private Client',
      rating,
      fitVerdict,
      sizeWorn,
      occasion,
      verifiedType: 'Verified Atelier Purchase',
      title: title.trim(),
      comment: comment.trim(),
      subScores: { fit: rating, fabric: 5, craft: 5 },
    });

    setAuthor('');
    setLocation('');
    setTitle('');
    setComment('');
    setShowForm(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="NOVA Verified Client Reviews"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="luxury-glass pointer-events-auto flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div>
                  <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-[#c9a96e]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    NOVA Verified Client Ledger
                  </p>
                  <h2 className="font-editorial text-2xl text-[#f5f0e6]">
                    {garment.name} · Reviews
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close reviews modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#d8d0c3] transition hover:border-[#c9a96e]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                {/* Trustworthy Aggregate Score Card */}
                <div className="grid gap-4 rounded-2xl border border-[#c9a96e]/25 bg-white/[0.03] p-5 sm:grid-cols-12">
                  <div className="flex flex-col justify-center sm:col-span-4">
                    <div className="flex items-baseline gap-2">
                      <span className="font-editorial text-5xl text-[#e6d3b3]">
                        {stats.avg}
                      </span>
                      <span className="text-xs text-[#9e9689]">/ 5.0</span>
                    </div>
                    <div className="mt-1 flex gap-1 text-[#c9a96e]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#b4a792]">
                      {garmentReviews.length} Verified Client Dossiers
                    </p>
                  </div>

                  <div className="space-y-2 sm:col-span-8">
                    {[
                      ['Fit & Silhouette Accuracy', stats.fit],
                      ['Textile & Sheen Quality', stats.fabric],
                      ['Hand-Finished Craftsmanship', stats.craft],
                    ].map(([label, score]) => (
                      <div key={label} className="text-[11px]">
                        <div className="mb-1 flex justify-between text-[#d8d0c3]">
                          <span>{label}</span>
                          <span className="font-mono text-[#e6d3b3]">{score}</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#c9a96e]"
                            style={{ width: `${(parseFloat(score) / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Filters + Write Review Trigger */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['all', 'All Verified'],
                        ['salon', 'Salon Fittings'],
                        ['true', 'True to Size'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setFilter(id)}
                        className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.14em] transition ${
                          filter === id
                            ? 'bg-[#c9a96e] font-semibold text-[#08080a]'
                            : 'bg-white/5 text-[#d8d0c3] hover:bg-white/10'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowForm((v) => !v)}
                    className="rounded-full border border-[#c9a96e]/50 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#e6d3b3] transition hover:bg-[#c9a96e]/15"
                  >
                    {showForm ? 'Cancel Review' : '+ Write Verified Review'}
                  </button>
                </div>

                {/* Submit Verified Review Form */}
                {showForm && (
                  <form
                    onSubmit={handleSubmit}
                    className="space-y-3 rounded-2xl border border-[#c9a96e]/35 bg-black/35 p-4 text-xs"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Your Name (e.g. Elena V.) *"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                      />
                      <input
                        type="text"
                        placeholder="City (e.g. Paris, FR)"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <label className="block">
                        <span className="mb-1 block text-[10px] uppercase text-[#9e9689]">
                          Rating
                        </span>
                        <select
                          value={rating}
                          onChange={(e) => setRating(parseInt(e.target.value, 10))}
                          className="w-full rounded-lg border border-white/15 bg-[#111116] px-2.5 py-2 text-[#f5f0e6]"
                        >
                          {[5, 4, 3].map((n) => (
                            <option key={n} value={n}>
                              {n} Stars
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[10px] uppercase text-[#9e9689]">
                          Fit Verdict
                        </span>
                        <select
                          value={fitVerdict}
                          onChange={(e) =>
                            setFitVerdict(
                              e.target.value as GarmentReview['fitVerdict'],
                            )
                          }
                          className="w-full rounded-lg border border-white/15 bg-[#111116] px-2.5 py-2 text-[#f5f0e6]"
                        >
                          <option value="True to Size">True to Size</option>
                          <option value="Runs Small">Runs Small</option>
                          <option value="Relaxed Drape">Relaxed Drape</option>
                        </select>
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[10px] uppercase text-[#9e9689]">
                          Size Worn
                        </span>
                        <select
                          value={sizeWorn}
                          onChange={(e) =>
                            setSizeWorn(e.target.value as GarmentSize)
                          }
                          className="w-full rounded-lg border border-white/15 bg-[#111116] px-2.5 py-2 text-[#f5f0e6]"
                        >
                          {SIZES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Headline *"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                      />
                      <input
                        type="text"
                        placeholder="Occasion (e.g. Premiere)"
                        value={occasion}
                        onChange={(e) => setOccasion(e.target.value)}
                        className="rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                      />
                    </div>

                    <textarea
                      required
                      rows={3}
                      placeholder="Share fabric drape, tailoring, and fit feedback *"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="w-full resize-none rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                    />

                    <button
                      type="submit"
                      className="rounded-full bg-[#c9a96e] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#08080a] hover:bg-[#dfc18c]"
                    >
                      Publish to NOVA Ledger
                    </button>
                  </form>
                )}

                {/* Review Cards */}
                <div className="space-y-3">
                  {filteredReviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#f5f0e6]">
                            {rev.author}
                          </span>
                          <span className="text-[11px] text-[#9e9689]">
                            {rev.location}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[9px] uppercase tracking-wider text-emerald-300">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            {rev.verifiedType}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#9e9689]">{rev.date}</span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2.5">
                        <div className="flex gap-0.5 text-[#c9a96e]">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="h-3 w-3 fill-current" />
                          ))}
                        </div>
                        <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-[#e6d3b3]">
                          Cut {rev.sizeWorn} · {rev.fitVerdict}
                        </span>
                        <span className="text-[10px] text-[#b4a792]">
                          Worn for: {rev.occasion}
                        </span>
                      </div>

                      <h3 className="font-editorial mt-2 text-xl text-[#f5f0e6]">
                        {rev.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#c6beb2]">
                        {rev.comment}
                      </p>

                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => markHelpful(rev.id)}
                          className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-[10px] text-[#b4a792] transition hover:border-[#c9a96e]/50 hover:text-[#e6d3b3]"
                        >
                          <ThumbsUp className="h-3 w-3" />
                          <span>Helpful ({rev.helpfulCount})</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
