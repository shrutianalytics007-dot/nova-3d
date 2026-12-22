import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Ruler, ScrollText, Sparkles, X } from 'lucide-react';
import {
  COLLECTION,
  SIZE_CONSULTING_CHART,
  type GarmentSize,
} from '../../data/collection';
import { useStore } from '../../store/useStore';

function formatRange(range: [number, number], unit: 'cm' | 'in'): string {
  if (unit === 'cm') return `${range[0]}–${range[1]} cm`;
  const a = (range[0] / 2.54).toFixed(1);
  const b = (range[1] / 2.54).toFixed(1);
  return `${a}–${b}"`;
}

function formatSingle(cm: number, unit: 'cm' | 'in'): string {
  if (unit === 'cm') return `${cm} cm`;
  return `${(cm / 2.54).toFixed(1)}"`;
}

export function GarmentGuideModal() {
  const open = useStore((s) => s.guideModalOpen);
  const tab = useStore((s) => s.guideModalTab);
  const closeModal = useStore((s) => s.closeGuideModal);
  const setTab = useStore((s) => s.setGuideModalTab);

  const selectedGarmentId = useStore((s) => s.selectedGarmentId);
  const selectedFabricByGarment = useStore((s) => s.selectedFabricByGarment);
  const customColorByGarment = useStore((s) => s.customColorByGarment);
  const selectedSize = useStore((s) => s.selectedSize);
  const setSize = useStore((s) => s.setSize);

  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [consultChest, setConsultChest] = useState('90');
  const [consultWaist, setConsultWaist] = useState('72');

  const garment = useMemo(
    () => COLLECTION.find((g) => g.id === selectedGarmentId) ?? COLLECTION[0],
    [selectedGarmentId],
  );
  const fabric = useMemo(() => {
    const fId = selectedFabricByGarment[garment.id];
    return garment.fabrics.find((f) => f.id === fId) ?? garment.fabrics[0];
  }, [garment, selectedFabricByGarment]);
  const activeColorHex = customColorByGarment[garment.id] ?? fabric.swatchHex;

  // Smart size consulting recommendation
  const recommendedSize: GarmentSize = useMemo(() => {
    const chest = parseFloat(consultChest);
    const waist = parseFloat(consultWaist);
    if (Number.isNaN(chest) || Number.isNaN(waist)) return 'M';
    const chestCm = unit === 'in' ? chest * 2.54 : chest;
    const waistCm = unit === 'in' ? waist * 2.54 : waist;

    const standardRows = SIZE_CONSULTING_CHART.filter((r) => r.size !== 'Bespoke');
    for (const row of standardRows) {
      if (chestCm <= row.chestCm[1] && waistCm <= row.waistCm[1]) {
        return row.size;
      }
    }
    return 'Bespoke';
  }, [consultChest, consultWaist, unit]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, closeModal]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="NOVA Garment Specifications and Size Guide"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="luxury-glass pointer-events-auto flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-2xl">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.26em] text-[#c9a96e]">
                    NOVA Atelier Dossier
                  </p>
                  <h2 className="font-editorial text-2xl text-[#f5f0e6]">
                    {garment.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close specifications modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#d8d0c3] transition hover:border-[#c9a96e] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Tab Switcher */}
              <div className="flex items-center gap-2 border-b border-white/10 px-6 py-3">
                <button
                  type="button"
                  onClick={() => setTab('specs')}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition ${
                    tab === 'specs'
                      ? 'bg-[#c9a96e] text-[#08080a]'
                      : 'bg-white/5 text-[#d8d0c3] hover:bg-white/10'
                  }`}
                >
                  <ScrollText className="h-3.5 w-3.5" />
                  <span>Garment Specifications</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('size')}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition ${
                    tab === 'size'
                      ? 'bg-[#c9a96e] text-[#08080a]'
                      : 'bg-white/5 text-[#d8d0c3] hover:bg-white/10'
                  }`}
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Size Consulting</span>
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                {tab === 'specs' ? (
                  <div className="space-y-5">
                    {/* Selected Finish Banner */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#c9a96e]/25 bg-white/[0.03] p-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="h-10 w-10 rounded-full border border-white/25 shadow-inner"
                          style={{ backgroundColor: activeColorHex }}
                        />
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
                            Active Specification
                          </p>
                          <p className="font-editorial text-lg text-[#f5f0e6]">
                            {fabric.name}
                            {customColorByGarment[garment.id]
                              ? ` · Custom Tint (${activeColorHex.toUpperCase()})`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-[#e6d3b3]">
                        Cut: {selectedSize}
                      </span>
                    </div>

                    {/* Specification Grid */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {[
                        ['Outer Composition', garment.specifications.composition],
                        ['Interior Lining', garment.specifications.lining],
                        ['Silhouette Architecture', garment.specifications.silhouetteCut],
                        ['Atelier Origin', garment.specifications.origin],
                        ['Fabric Weight', garment.specifications.weightGrams],
                        ['Care & Preservation', garment.specifications.care],
                        ['Edition & Availability', garment.edition],
                        ['Tailoring Lead Time', garment.specifications.leadTime],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5"
                        >
                          <p className="text-[10px] uppercase tracking-[0.18em] text-[#9e9689]">
                            {label}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#eae3d7]">
                            {value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Craft Notes */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                      <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-[#c9a96e]">
                        NOVA Atelier Craft Details
                      </p>
                      <ul className="grid gap-1.5 sm:grid-cols-3">
                        {garment.craftNotes.map((note) => (
                          <li
                            key={note}
                            className="flex items-start gap-2 text-xs text-[#cfc7ba]"
                          >
                            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c9a96e]" />
                            <span>{note}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Interactive Size Consultant */}
                    <div className="rounded-xl border border-[#c9a96e]/30 bg-[#c9a96e]/[0.06] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
                            NOVA Fit Consultant
                          </p>
                          <p className="text-xs text-[#cfc7ba]">
                            Enter your bust/chest and natural waist to match your cut.
                          </p>
                        </div>
                        <div className="flex rounded-full border border-white/15 bg-black/30 p-0.5 text-[10px]">
                          {(['cm', 'in'] as const).map((u) => (
                            <button
                              key={u}
                              type="button"
                              onClick={() => {
                                if (u === unit) return;
                                setUnit(u);
                                const c = parseFloat(consultChest) || 90;
                                const w = parseFloat(consultWaist) || 72;
                                setConsultChest(
                                  u === 'in'
                                    ? (c / 2.54).toFixed(1)
                                    : Math.round(c * 2.54).toString(),
                                );
                                setConsultWaist(
                                  u === 'in'
                                    ? (w / 2.54).toFixed(1)
                                    : Math.round(w * 2.54).toString(),
                                );
                              }}
                              className={`rounded-full px-2.5 py-1 uppercase transition ${
                                unit === u
                                  ? 'bg-[#c9a96e] font-semibold text-[#08080a]'
                                  : 'text-[#b4a792]'
                              }`}
                            >
                              {u}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <label className="block text-[11px] text-[#d8d0c3]">
                          <span className="mb-1 block text-[10px] uppercase tracking-wider text-[#9e9689]">
                            Chest / Bust ({unit})
                          </span>
                          <input
                            type="number"
                            value={consultChest}
                            onChange={(e) => setConsultChest(e.target.value)}
                            className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                          />
                        </label>
                        <label className="block text-[11px] text-[#d8d0c3]">
                          <span className="mb-1 block text-[10px] uppercase tracking-wider text-[#9e9689]">
                            Natural Waist ({unit})
                          </span>
                          <input
                            type="number"
                            value={consultWaist}
                            onChange={(e) => setConsultWaist(e.target.value)}
                            className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                          />
                        </label>
                        <div className="flex flex-col justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setSize(recommendedSize);
                              closeModal();
                            }}
                            className="flex items-center justify-center gap-1.5 rounded-lg bg-[#c9a96e] px-3 py-2 text-xs font-semibold text-[#08080a] transition hover:bg-[#dfc18c]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Apply {recommendedSize}</span>
                          </button>
                        </div>
                      </div>

                      <p className="mt-2.5 text-[11px] text-[#e6d3b3]">
                        Recommended NOVA Cut:{' '}
                        <strong className="font-semibold">{recommendedSize}</strong>
                        {recommendedSize === 'Bespoke'
                          ? ' — Complete your exact measurements inside the Atelier Bag checkout.'
                          : ''}
                      </p>
                    </div>

                    {/* Measurement Table */}
                    <div className="overflow-x-auto rounded-xl border border-white/10">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="bg-white/[0.04] text-[10px] uppercase tracking-[0.16em] text-[#c9a96e]">
                          <tr>
                            <th className="px-3 py-2.5">Cut</th>
                            <th className="px-3 py-2.5">EU / US</th>
                            <th className="px-3 py-2.5">Chest</th>
                            <th className="px-3 py-2.5">Waist</th>
                            <th className="px-3 py-2.5">Hip</th>
                            <th className="px-3 py-2.5">Shoulder</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-[#d8d0c3]">
                          {SIZE_CONSULTING_CHART.map((row) => {
                            const isSelected = row.size === selectedSize;
                            const isRec = row.size === recommendedSize;
                            return (
                              <tr
                                key={row.size}
                                onClick={() => setSize(row.size)}
                                className={`cursor-pointer transition ${
                                  isSelected
                                    ? 'bg-[#c9a96e]/15 text-[#f5f0e6]'
                                    : 'hover:bg-white/[0.03]'
                                }`}
                              >
                                <td className="px-3 py-2.5 font-semibold text-[#e6d3b3]">
                                  {row.size}
                                  {isRec && (
                                    <span className="ml-1.5 rounded bg-[#c9a96e]/25 px-1.5 py-0.5 text-[9px] uppercase text-[#e6d3b3]">
                                      Match
                                    </span>
                                  )}
                                </td>
                                <td className="px-3 py-2.5 text-[#b4a792]">
                                  {row.eu} / {row.us}
                                </td>
                                <td className="px-3 py-2.5">
                                  {formatRange(row.chestCm, unit)}
                                </td>
                                <td className="px-3 py-2.5">
                                  {formatRange(row.waistCm, unit)}
                                </td>
                                <td className="px-3 py-2.5">
                                  {formatRange(row.hipCm, unit)}
                                </td>
                                <td className="px-3 py-2.5">
                                  {formatSingle(row.shoulderCm, unit)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
