import { useState } from 'react';
import { Camera, Download, ImagePlus, RotateCcw, SlidersHorizontal, Video } from 'lucide-react';
import { useStore } from '../../store/useStore';

export function TryOnControls() {
  const tryOnSource = useStore((s) => s.tryOnSource);
  const setTryOnSource = useStore((s) => s.setTryOnSource);
  const calibration = useStore((s) => s.tryOnCalibration);
  const updateCalibration = useStore((s) => s.updateCalibration);
  const resetCalibration = useStore((s) => s.resetCalibration);
  const setUploadedPhotoUrl = useStore((s) => s.setUploadedPhotoUrl);
  const requestSnapshot = useStore((s) => s.requestSnapshot);

  const [showSliders, setShowSliders] = useState(false);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedPhotoUrl(URL.createObjectURL(file));
    setTryOnSource('photo');
  };

  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2.5 lg:bottom-6">
      {/* Fit Fine-Tuning Drawer */}
      {showSliders && (
        <div className="luxury-glass pointer-events-auto w-72 rounded-2xl p-4 shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#c9a96e]">
              Fit Calibration
            </span>
            <button
              type="button"
              onClick={resetCalibration}
              className="flex items-center gap-1 text-[10px] text-[#b4a792] hover:text-[#f5f0e6]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          <div className="space-y-2.5 text-[11px] text-[#d8d0c3]">
            <label className="block">
              <div className="mb-1 flex justify-between">
                <span>Scale</span>
                <span className="text-[#c9a96e]">{calibration.scaleMultiplier.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.65}
                max={1.55}
                step={0.01}
                value={calibration.scaleMultiplier}
                onChange={(e) =>
                  updateCalibration({ scaleMultiplier: parseFloat(e.target.value) })
                }
                className="w-full accent-[#c9a96e]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between">
                <span>Vertical Offset</span>
                <span className="text-[#c9a96e]">{calibration.offsetY.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-0.45}
                max={0.45}
                step={0.01}
                value={calibration.offsetY}
                onChange={(e) =>
                  updateCalibration({ offsetY: parseFloat(e.target.value) })
                }
                className="w-full accent-[#c9a96e]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between">
                <span>Horizontal Shift</span>
                <span className="text-[#c9a96e]">{calibration.offsetX.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-0.45}
                max={0.45}
                step={0.01}
                value={calibration.offsetX}
                onChange={(e) =>
                  updateCalibration({ offsetX: parseFloat(e.target.value) })
                }
                className="w-full accent-[#c9a96e]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between">
                <span>Shoulder Tilt</span>
                <span className="text-[#c9a96e]">
                  {Math.round((calibration.shoulderTilt * 180) / Math.PI)}°
                </span>
              </div>
              <input
                type="range"
                min={-0.35}
                max={0.35}
                step={0.01}
                value={calibration.shoulderTilt}
                onChange={(e) =>
                  updateCalibration({ shoulderTilt: parseFloat(e.target.value) })
                }
                className="w-full accent-[#c9a96e]"
              />
            </label>
          </div>
        </div>
      )}

      {/* Main Try-On Action Bar */}
      <div className="luxury-glass pointer-events-auto flex items-center gap-1.5 rounded-full p-1.5 shadow-2xl">
        <button
          type="button"
          onClick={() => setTryOnSource('webcam')}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition ${
            tryOnSource === 'webcam'
              ? 'bg-[#c9a96e] text-[#08080a]'
              : 'text-[#d8d0c3] hover:bg-white/5'
          }`}
        >
          <Video className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Live Camera</span>
        </button>

        <label
          className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition ${
            tryOnSource === 'photo'
              ? 'bg-[#c9a96e] text-[#08080a]'
              : 'text-[#d8d0c3] hover:bg-white/5'
          }`}
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Photo Fit</span>
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoSelect}
            className="hidden"
          />
        </label>

        <div className="mx-0.5 h-5 w-[1px] bg-white/15" />

        <button
          type="button"
          onClick={() => setShowSliders((v) => !v)}
          className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] uppercase tracking-[0.12em] transition ${
            showSliders
              ? 'bg-white/15 text-[#e6d3b3]'
              : 'text-[#d8d0c3] hover:bg-white/5'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Tune Fit</span>
        </button>

        <button
          type="button"
          onClick={requestSnapshot}
          className="flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#f5f0e6] transition hover:bg-[#c9a96e] hover:text-[#08080a]"
        >
          {tryOnSource === 'webcam' ? (
            <Camera className="h-3.5 w-3.5" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          <span>Capture</span>
        </button>
      </div>
    </div>
  );
}
