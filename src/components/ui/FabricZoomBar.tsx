import { useMemo } from 'react';
import { Rotate3d, Search, ZoomIn, ZoomOut } from 'lucide-react';
import { COLLECTION } from '../../data/collection';
import { useStore } from '../../store/useStore';
import { applyCustomColorToFabric } from '../canvas/GarmentSwitcher';

export function FabricZoomBar() {
  const selectedGarmentId = useStore((s) => s.selectedGarmentId);
  const selectedFabricByGarment = useStore((s) => s.selectedFabricByGarment);
  const customColorByGarment = useStore((s) => s.customColorByGarment);
  const fabricZoomActive = useStore((s) => s.fabricZoomActive);
  const fabricZoomLevel = useStore((s) => s.fabricZoomLevel);
  const turntableAngleDeg = useStore((s) => s.turntableAngleDeg);
  const setFabricZoomActive = useStore((s) => s.setFabricZoomActive);
  const setFabricZoomLevel = useStore((s) => s.setFabricZoomLevel);
  const setTurntableAngleDeg = useStore((s) => s.setTurntableAngleDeg);

  const garment = useMemo(
    () => COLLECTION.find((g) => g.id === selectedGarmentId) ?? COLLECTION[0],
    [selectedGarmentId],
  );
  const fabric = useMemo(() => {
    const fId = selectedFabricByGarment[garment.id];
    const preset = garment.fabrics.find((f) => f.id === fId) ?? garment.fabrics[0];
    return applyCustomColorToFabric(preset, customColorByGarment[garment.id]);
  }, [garment, selectedFabricByGarment, customColorByGarment]);

  return (
    <>
      {/* Optical Loupe Reticle Overlay when Fabric-Zoom is Active */}
      {fabricZoomActive && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-[#c9a96e]/35 shadow-[0_0_80px_rgba(201,169,110,0.1)] md:h-80 md:w-80">
            <div className="absolute inset-4 rounded-full border border-dashed border-[#c9a96e]/20" />
            <span className="absolute -top-6 rounded-full bg-[#08080a]/85 px-3 py-0.5 text-[9px] uppercase tracking-[0.24em] text-[#c9a96e]">
              Optical Macro · {fabricZoomLevel.toFixed(1)}× · {fabric.weave}
            </span>
          </div>
        </div>
      )}

      {/* Bottom 360° & Fabric-Zoom Control Bar (Desktop) */}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-20 hidden -translate-x-1/2 lg:flex flex-col items-center gap-2">
        {fabricZoomActive && (
          <div className="luxury-glass pointer-events-auto flex items-center gap-4 rounded-full px-4 py-1.5 text-[10px] tracking-wider text-[#d8d0c3]">
            <span className="uppercase text-[#c9a96e]">{fabric.name}</span>
            <span className="h-3 w-[1px] bg-white/15" />
            <span>Weave: <strong className="text-[#f5f0e6] uppercase">{fabric.weave}</strong></span>
            <span>Sheen: <strong className="text-[#f5f0e6]">{Math.round(fabric.sheen * 100)}%</strong></span>
            <span>Luster: <strong className="text-[#f5f0e6]">{Math.round((1 - fabric.roughness) * 100)}%</strong></span>
          </div>
        )}

        <div className="luxury-glass pointer-events-auto flex items-center gap-3 rounded-full px-3.5 py-2 shadow-2xl">
          <button
            type="button"
            onClick={() => setFabricZoomActive(!fabricZoomActive)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
              fabricZoomActive
                ? 'bg-[#c9a96e] text-[#08080a]'
                : 'bg-white/5 text-[#e6d3b3] hover:bg-white/10'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span>{fabricZoomActive ? 'Exit Macro Zoom' : '360° Fabric Zoom'}</span>
          </button>

          <div className="h-4 w-[1px] bg-white/15" />

          {/* 360° Turntable Scrubber */}
          <label className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[#b4a792]">
            <Rotate3d className="h-3.5 w-3.5 text-[#c9a96e]" />
            <span>360°</span>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={turntableAngleDeg}
              onChange={(e) => setTurntableAngleDeg(parseInt(e.target.value, 10))}
              className="w-24 accent-[#c9a96e]"
            />
            <span className="w-8 font-mono text-[10px] text-[#e6d3b3]">
              {turntableAngleDeg}°
            </span>
          </label>

          {/* Optical Magnification Slider */}
          {fabricZoomActive && (
            <>
              <div className="h-4 w-[1px] bg-white/15" />
              <div className="flex items-center gap-1.5 text-[10px] text-[#b4a792]">
                <ZoomOut className="h-3 w-3" />
                <input
                  type="range"
                  min={1.0}
                  max={3.5}
                  step={0.1}
                  value={fabricZoomLevel}
                  onChange={(e) => setFabricZoomLevel(parseFloat(e.target.value))}
                  className="w-20 accent-[#c9a96e]"
                />
                <ZoomIn className="h-3 w-3 text-[#c9a96e]" />
                <span className="w-8 font-mono text-[10px] text-[#e6d3b3]">
                  {fabricZoomLevel.toFixed(1)}×
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
