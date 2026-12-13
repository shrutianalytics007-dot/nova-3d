import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Check, ChevronDown, ChevronUp, ShoppingBag, Sparkles } from 'lucide-react';
import {
  CAMERA_PRESETS,
  COLLECTION,
  SIZE_SCALE_MAP,
  type GarmentSize,
} from '../../data/collection';
import { useStore } from '../../store/useStore';

const SIZES: GarmentSize[] = ['XS', 'S', 'M', 'L', 'Bespoke'];

export function GarmentInspector() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const selectedGarmentId = useStore((s) => s.selectedGarmentId);
  const selectGarment = useStore((s) => s.selectGarment);
  const selectedFabricByGarment = useStore((s) => s.selectedFabricByGarment);
  const selectFabric = useStore((s) => s.selectFabric);
  const selectedSize = useStore((s) => s.selectedSize);
  const setSize = useStore((s) => s.setSize);
  const cameraPreset = useStore((s) => s.cameraPreset);
  const setCameraPreset = useStore((s) => s.setCameraPreset);
  const addToBag = useStore((s) => s.addToBag);

  const [mobileExpanded, setMobileExpanded] = useState(false);

  const garment = useMemo(
    () => COLLECTION.find((g) => g.id === selectedGarmentId) ?? COLLECTION[0],
    [selectedGarmentId],
  );
  const activeFabricId = selectedFabricByGarment[garment.id];
  const activeFabric =
    garment.fabrics.find((f) => f.id === activeFabricId) ?? garment.fabrics[0];

  return (
    <>
      {/* Left Collection Selector (Desktop) */}
      <aside className="pointer-events-none fixed top-24 left-6 z-20 hidden w-64 flex-col gap-2.5 lg:flex">
        <p className="px-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[#b4a792]">
          Nocturne Collection
        </p>
        {COLLECTION.map((item, idx) => {
          const isActive = item.id === garment.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectGarment(item.id)}
              className={`pointer-events-auto group relative overflow-hidden rounded-xl p-3.5 text-left transition-all duration-300 ${
                isActive
                  ? 'luxury-glass border-[#c9a96e]/55 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
                  : 'luxury-glass-subtle hover:border-[#c9a96e]/30'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-[#c9a96e]">
                    Look 0{idx + 1} · {item.category}
                  </p>
                  <p className="font-editorial mt-0.5 text-lg font-medium text-[#f5f0e6]">
                    {item.name}
                  </p>
                </div>
                <span className="text-[11px] font-medium text-[#d8cfc1]">
                  ${item.price.toLocaleString()}
                </span>
              </div>
              {isActive && (
                <motion.div
                  layoutId="collection-accent"
                  className="mt-2 h-[1px] w-full bg-gradient-to-r from-[#c9a96e] to-transparent"
                />
              )}
            </button>
          );
        })}

        {/* Camera Focus Presets in Atelier Mode */}
        {mode === 'atelier' && (
          <div className="luxury-glass-subtle pointer-events-auto mt-2 rounded-xl p-3">
            <p className="mb-2 text-[9px] uppercase tracking-[0.22em] text-[#b4a792]">
              Camera Focus
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {CAMERA_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setCameraPreset(preset.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-[10px] tracking-wide transition ${
                    cameraPreset === preset.id
                      ? 'bg-[#c9a96e] font-semibold text-[#08080a]'
                      : 'bg-white/5 text-[#d4ccc0] hover:bg-white/10'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Right Atelier Inspector (Desktop) & Bottom Sheet (Mobile/Tablet) */}
      <aside className="pointer-events-none fixed inset-x-3 bottom-3 z-20 lg:inset-x-auto lg:top-24 lg:right-6 lg:bottom-auto lg:w-80">
        {/* Mobile Garment Strip */}
        <div className="pointer-events-auto mb-2 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
          {COLLECTION.map((item) => {
            const isActive = item.id === garment.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectGarment(item.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] transition ${
                  isActive
                    ? 'bg-[#c9a96e] font-semibold text-[#08080a]'
                    : 'luxury-glass-subtle text-[#e6dfd3]'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="luxury-glass pointer-events-auto rounded-2xl p-4 shadow-2xl md:p-5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#c9a96e]">
                {garment.edition}
              </p>
              <h1 className="font-editorial mt-0.5 text-2xl leading-tight text-[#f5f0e6] md:text-[26px]">
                {garment.name}
              </h1>
              <p className="text-xs text-[#b4a792]">{garment.subtitle}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="font-editorial text-xl text-[#e6d3b3]">
                ${garment.price.toLocaleString()}
              </span>
              <button
                type="button"
                onClick={() => setMobileExpanded((v) => !v)}
                className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#c9a96e] lg:hidden"
              >
                {mobileExpanded ? 'Less' : 'Customize'}
                {mobileExpanded ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronUp className="h-3 w-3" />
                )}
              </button>
            </div>
          </div>

          <div className={`${mobileExpanded ? 'block' : 'hidden'} lg:block`}>
            <p className="mt-3 text-xs leading-relaxed text-[#c6beb2]">
              {garment.description}
            </p>

            {/* Fabric & Colorway Switcher */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em]">
                <span className="text-[#9e9689]">Atelier Textile</span>
                <span className="text-[#e6d3b3]">{activeFabric.name}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {garment.fabrics.map((fab) => {
                  const selected = fab.id === activeFabric.id;
                  return (
                    <button
                      key={fab.id}
                      type="button"
                      onClick={() => selectFabric(garment.id, fab.id)}
                      title={fab.name}
                      className={`relative flex h-8 w-8 items-center justify-center rounded-full border transition-transform ${
                        selected
                          ? 'scale-110 border-[#e6d3b3] ring-2 ring-[#c9a96e]/40'
                          : 'border-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: fab.swatchHex }}
                    >
                      {selected && (
                        <Check className="h-3.5 w-3.5 text-white drop-shadow" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size & Cut Selector */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em]">
                <span className="text-[#9e9689]">Silhouette Cut</span>
                <span className="text-[#b4a792]">
                  {SIZE_SCALE_MAP[selectedSize].fitLabel}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSize(sz)}
                    className={`rounded-lg py-1.5 text-[11px] font-medium transition ${
                      selectedSize === sz
                        ? 'bg-[#c9a96e] text-[#08080a]'
                        : 'bg-white/5 text-[#d8d0c3] hover:bg-white/10'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Craft Highlights */}
            <ul className="mt-4 space-y-1 border-t border-white/10 pt-3">
              {garment.craftNotes.map((note) => (
                <li
                  key={note}
                  className="flex items-center gap-2 text-[11px] text-[#b9b1a4]"
                >
                  <Sparkles className="h-3 w-3 shrink-0 text-[#c9a96e]" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Primary Action Buttons */}
          <div className="mt-4 flex gap-2">
            {mode === 'atelier' && (
              <button
                type="button"
                onClick={() => setMode('tryon')}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#c9a96e]/55 bg-[#c9a96e]/12 px-3 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#e6d3b3] transition hover:bg-[#c9a96e]/25"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Try On Live</span>
              </button>
            )}
            <button
              type="button"
              onClick={addToBag}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#c9a96e] px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#08080a] transition hover:bg-[#dfc18c]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Reserve Piece</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
