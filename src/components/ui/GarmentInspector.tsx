import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Palette,
  RotateCcw,
  Ruler,
  ScrollText,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  COLLECTION,
  CURATED_ATELIER_SWATCHES,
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
  const customColorByGarment = useStore((s) => s.customColorByGarment);
  const setCustomColor = useStore((s) => s.setCustomColor);
  const selectedSize = useStore((s) => s.selectedSize);
  const setSize = useStore((s) => s.setSize);
  const cameraPreset = useStore((s) => s.cameraPreset);
  const setCameraPreset = useStore((s) => s.setCameraPreset);
  const addToBag = useStore((s) => s.addToBag);
  const openGuideModal = useStore((s) => s.openGuideModal);
  const openReviewsModal = useStore((s) => s.openReviewsModal);
  const reviews = useStore((s) => s.reviews);

  const customGlbUrl = useStore((s) => s.customGlbUrl);
  const customGlbName = useStore((s) => s.customGlbName);
  const useCustomGlb = useStore((s) => s.useCustomGlb);
  const tintCustomGlb = useStore((s) => s.tintCustomGlb);
  const customGlbError = useStore((s) => s.customGlbError);
  const setCustomGlb = useStore((s) => s.setCustomGlb);
  const clearCustomGlb = useStore((s) => s.clearCustomGlb);
  const setUseCustomGlb = useStore((s) => s.setUseCustomGlb);
  const setTintCustomGlb = useStore((s) => s.setTintCustomGlb);

  const [mobileExpanded, setMobileExpanded] = useState(false);

  const garment = useMemo(
    () => COLLECTION.find((g) => g.id === selectedGarmentId) ?? COLLECTION[0],
    [selectedGarmentId],
  );
  const garmentReviewStats = useMemo(() => {
    const list = reviews.filter((r) => r.garmentId === garment.id);
    if (list.length === 0) return { avg: '5.0', count: 0 };
    const avg = list.reduce((sum, r) => sum + r.rating, 0) / list.length;
    return { avg: avg.toFixed(1), count: list.length };
  }, [reviews, garment.id]);
  const activeFabricId = selectedFabricByGarment[garment.id];
  const activeFabric =
    garment.fabrics.find((f) => f.id === activeFabricId) ?? garment.fabrics[0];

  const colorKey = useCustomGlb ? 'custom-glb' : garment.id;
  const customColorHex = customColorByGarment[colorKey] ?? null;
  const activeColorHex = customColorHex ?? activeFabric.swatchHex;

  const handleGlbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomGlb(url, file.name);
    e.target.value = '';
  };

  return (
    <>
      {/* Left Collection & Custom GLB Selector (Desktop) */}
      <aside className="pointer-events-none fixed top-24 left-6 z-20 hidden max-h-[calc(100vh-7rem)] w-64 flex-col gap-2.5 overflow-y-auto pr-1 lg:flex">
        <p className="px-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[#b4a792]">
          NOVA Collection
        </p>
        {COLLECTION.map((item, idx) => {
          const isActive = !useCustomGlb && item.id === garment.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectGarment(item.id)}
              className={`pointer-events-auto group relative overflow-hidden rounded-xl p-3 text-left transition-all duration-300 ${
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

        {/* Custom .GLB Model Loader Card */}
        <div
          className={`pointer-events-auto rounded-xl p-3 transition ${
            useCustomGlb ? 'luxury-glass border-[#c9a96e]/60' : 'luxury-glass-subtle'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#c9a96e]">
              <Box className="h-3.5 w-3.5" />
              <span>Custom .GLB Loader</span>
            </div>
            {customGlbUrl && (
              <button
                type="button"
                onClick={clearCustomGlb}
                title="Remove custom .glb model"
                className="text-[#9e9689] transition hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {customGlbUrl ? (
            <div className="mt-2 space-y-2">
              <button
                type="button"
                onClick={() => setUseCustomGlb(!useCustomGlb)}
                className={`w-full truncate rounded-lg px-2.5 py-1.5 text-left text-[11px] transition ${
                  useCustomGlb
                    ? 'bg-[#c9a96e] font-semibold text-[#08080a]'
                    : 'bg-white/5 text-[#e6dfd3] hover:bg-white/10'
                }`}
              >
                {useCustomGlb ? `Viewing: ${customGlbName}` : `Preview ${customGlbName}`}
              </button>

              <label className="flex cursor-pointer items-center justify-between text-[11px] text-[#cfc7ba]">
                <span>Tint with NOVA Colour</span>
                <input
                  type="checkbox"
                  checked={tintCustomGlb}
                  onChange={(e) => setTintCustomGlb(e.target.checked)}
                  className="accent-[#c9a96e]"
                />
              </label>

              {customGlbError && (
                <p className="text-[10px] text-rose-300">{customGlbError}</p>
              )}
            </div>
          ) : (
            <p className="mt-1 text-[11px] leading-snug text-[#9e9689]">
              Drop a Blender or CLO3D <code className="text-[#e6d3b3]">.glb</code> model to
              inspect it on the NOVA stage.
            </p>
          )}

          <label className="mt-2.5 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#c9a96e]/45 bg-white/[0.03] px-2.5 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#e6d3b3] transition hover:border-[#c9a96e] hover:bg-[#c9a96e]/10">
            <Upload className="h-3.5 w-3.5" />
            <span>{customGlbUrl ? 'Replace .GLB File' : 'Upload .GLB Model'}</span>
            <input
              type="file"
              accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
              onChange={handleGlbUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Camera Focus Presets in Atelier Mode */}
        {mode === 'atelier' && (
          <div className="luxury-glass-subtle pointer-events-auto rounded-xl p-3">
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

      {/* Right NOVA Inspector (Desktop) & Bottom Sheet (Mobile/Tablet) */}
      <aside className="pointer-events-none fixed inset-x-3 bottom-3 z-20 lg:inset-x-auto lg:top-24 lg:right-6 lg:bottom-auto lg:w-[340px]">
        {/* Mobile Garment + GLB Strip */}
        <div className="pointer-events-auto mb-2 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
          {COLLECTION.map((item) => {
            const isActive = !useCustomGlb && item.id === garment.id;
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
          <label className="luxury-glass-subtle flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] text-[#e6d3b3]">
            <Upload className="h-3 w-3" />
            <span>{customGlbUrl ? 'GLB Ready' : 'Load .GLB'}</span>
            <input
              type="file"
              accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
              onChange={handleGlbUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="luxury-glass pointer-events-auto max-h-[calc(100vh-7.5rem)] overflow-y-auto rounded-2xl p-4 shadow-2xl md:p-5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#c9a96e]">
                {useCustomGlb ? 'NOVA Custom .GLB Studio' : garment.edition}
              </p>
              <h1 className="font-editorial mt-0.5 text-2xl leading-tight text-[#f5f0e6] md:text-[26px]">
                {useCustomGlb ? (customGlbName ?? 'Custom Silhouette') : garment.name}
              </h1>
              <p className="text-xs text-[#b4a792]">
                {useCustomGlb ? 'Interactive External 3D Preview' : garment.subtitle}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="font-editorial text-xl text-[#e6d3b3]">
                ${(useCustomGlb ? 3800 : garment.price).toLocaleString()}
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
            <p className="mt-2.5 text-xs leading-relaxed text-[#c6beb2]">
              {useCustomGlb
                ? 'Inspect your uploaded .glb model with NOVA studio lighting, orbit controls, custom colour tinting, and Live Try-On overlay.'
                : garment.description}
            </p>

            {/* Garment Specs, Size Guide & Reviews Modal Triggers */}
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => openGuideModal('specs')}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/[0.03] px-2 py-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#e6dfd3] transition hover:border-[#c9a96e]/60 hover:text-[#e6d3b3]"
              >
                <ScrollText className="h-3 w-3 text-[#c9a96e]" />
                <span>Specs</span>
              </button>
              <button
                type="button"
                onClick={() => openGuideModal('size')}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/[0.03] px-2 py-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#e6dfd3] transition hover:border-[#c9a96e]/60 hover:text-[#e6d3b3]"
              >
                <Ruler className="h-3 w-3 text-[#c9a96e]" />
                <span>Sizes</span>
              </button>
              <button
                type="button"
                onClick={openReviewsModal}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/[0.03] px-2 py-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#e6d3b3] transition hover:border-[#c9a96e]/60"
              >
                <Star className="h-3 w-3 fill-[#c9a96e] text-[#c9a96e]" />
                <span>{garmentReviewStats.avg}</span>
              </button>
            </div>

            {/* Signature Fabric & Weave Presets */}
            {!useCustomGlb && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em]">
                  <span className="text-[#9e9689]">Atelier Textile</span>
                  <span className="text-[#e6d3b3]">{activeFabric.name}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {garment.fabrics.map((fab) => {
                    const selected = !customColorHex && fab.id === activeFabric.id;
                    return (
                      <button
                        key={fab.id}
                        type="button"
                        onClick={() => selectFabric(garment.id, fab.id)}
                        title={fab.name}
                        className={`relative flex h-7 w-7 items-center justify-center rounded-full border transition-transform ${
                          selected
                            ? 'scale-110 border-[#e6d3b3] ring-2 ring-[#c9a96e]/40'
                            : 'border-white/20 hover:scale-105'
                        }`}
                        style={{ backgroundColor: fab.swatchHex }}
                      >
                        {selected && (
                          <Check className="h-3 w-3 text-white drop-shadow" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Interactive Colour Customization: Curated Swatches + Live Colour Picker */}
            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em]">
                <span className="flex items-center gap-1.5 text-[#9e9689]">
                  <Palette className="h-3 w-3 text-[#c9a96e]" />
                  Colour Studio
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-[#e6d3b3]">
                    {activeColorHex.toUpperCase()}
                  </span>
                  {customColorHex && (
                    <button
                      type="button"
                      onClick={() => setCustomColor(colorKey, null)}
                      title="Reset to default textile colour"
                      className="text-[#9e9689] hover:text-[#e6d3b3]"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {CURATED_ATELIER_SWATCHES.map((swatch) => {
                  const isMatch =
                    customColorHex?.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      title={swatch.name}
                      onClick={() => {
                        setCustomColor(colorKey, swatch.hex);
                        if (useCustomGlb) setTintCustomGlb(true);
                      }}
                      className={`h-6 w-6 rounded-full border transition-transform ${
                        isMatch
                          ? 'scale-110 border-[#e6d3b3] ring-2 ring-[#c9a96e]/40'
                          : 'border-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}

                {/* Custom Spectrum Colour Picker */}
                <label
                  title="Pick any custom colour"
                  className="relative ml-auto flex h-6 cursor-pointer items-center gap-1.5 rounded-full border border-[#c9a96e]/45 bg-black/40 px-2 text-[10px] text-[#e6d3b3] transition hover:border-[#c9a96e]"
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/30"
                    style={{
                      background:
                        'conic-gradient(#ff6b6b, #feca57, #1dd1a1, #54a0ff, #5f27cd, #ff6b6b)',
                    }}
                  />
                  <span>Pick</span>
                  <input
                    type="color"
                    aria-label="Custom garment colour picker"
                    value={activeColorHex}
                    onChange={(e) => {
                      setCustomColor(colorKey, e.target.value);
                      if (useCustomGlb) setTintCustomGlb(true);
                    }}
                    className="sr-only"
                  />
                </label>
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
            {!useCustomGlb && (
              <ul className="mt-3.5 space-y-1 border-t border-white/10 pt-3">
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
            )}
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
