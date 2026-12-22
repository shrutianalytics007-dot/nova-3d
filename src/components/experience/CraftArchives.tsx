import { useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Layers, Sparkles, UserCheck } from 'lucide-react';
import { CRAFT_ARCHIVES } from '../../data/atelierData';
import { useStore } from '../../store/useStore';

export function CraftArchives() {
  const [activeId, setActiveId] = useState(CRAFT_ARCHIVES[0].id);
  const [layerView, setLayerView] = useState<'outer' | 'internal'>('outer');

  const selectGarment = useStore((s) => s.selectGarment);
  const setMode = useStore((s) => s.setMode);
  const setCameraPreset = useStore((s) => s.setCameraPreset);

  const activePlate =
    CRAFT_ARCHIVES.find((p) => p.id === activeId) ?? CRAFT_ARCHIVES[0];

  return (
    <div className="h-full w-full overflow-y-auto bg-[#08080a] pt-24 pb-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#c9a96e]">
              Behind the Seams · NOVA Archives
            </p>
            <h1 className="font-editorial mt-2 text-4xl text-[#f5f0e6] md:text-5xl">
              Craft &amp; Textile Engineering
            </h1>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#b4a792]">
            Explore the heritage looms, horsehair canvases, and hand-finishing
            hours concealed inside each NOVA silhouette.
          </p>
        </div>

        {/* Interactive Archival Plate Selector */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CRAFT_ARCHIVES.map((plate) => {
            const selected = plate.id === activePlate.id;
            return (
              <motion.button
                key={plate.id}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveId(plate.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  selected
                    ? 'luxury-glass border-[#c9a96e] shadow-[0_10px_30px_rgba(201,169,110,0.12)]'
                    : 'luxury-glass-subtle border-white/10 hover:border-white/25'
                }`}
              >
                <p className="font-mono text-[10px] tracking-widest text-[#c9a96e]">
                  {plate.code}
                </p>
                <p className="font-editorial mt-1 text-xl text-[#f5f0e6]">
                  {plate.title}
                </p>
                <p className="mt-1 text-[11px] text-[#9e9689]">{plate.atelier}</p>
              </motion.button>
            );
          })}
        </div>

        {/* Active Archive Dossier */}
        <motion.div
          key={activePlate.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="luxury-glass mt-6 grid gap-8 rounded-3xl p-6 md:p-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#b4a792]">
              <span className="rounded-full border border-[#c9a96e]/40 px-3 py-0.5 text-[10px] uppercase tracking-[0.18em] text-[#c9a96e]">
                {activePlate.code}
              </span>
              <span className="flex items-center gap-1.5">
                <UserCheck className="h-3.5 w-3.5 text-[#c9a96e]" />
                {activePlate.artisan}
              </span>
            </div>

            <h2 className="font-editorial mt-3 text-3xl text-[#f5f0e6] md:text-4xl">
              {activePlate.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#c6beb2]">
              {activePlate.summary}
            </p>

            {/* Telemetry Metrics */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {activePlate.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                >
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#9e9689]">
                    {m.label}
                  </p>
                  <p className="font-editorial mt-1 text-2xl text-[#e6d3b3]">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-4 flex items-center gap-2 text-xs text-[#b4a792]">
              <Sparkles className="h-3.5 w-3.5 text-[#c9a96e]" />
              Density / Stitch Count: <strong className="text-[#f5f0e6]">{activePlate.stitches}</strong>
            </p>
          </div>

          {/* Interactive Layer X-Ray Comparison */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-black/35 p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
                  <Layers className="h-3.5 w-3.5" />
                  Construction Anatomy
                </span>

                <div className="flex rounded-full border border-white/15 bg-black/40 p-0.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setLayerView('outer')}
                    className={`rounded-full px-3 py-1 transition ${
                      layerView === 'outer'
                        ? 'bg-[#c9a96e] font-semibold text-[#08080a]'
                        : 'text-[#b4a792]'
                    }`}
                  >
                    Outer Drape
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayerView('internal')}
                    className={`rounded-full px-3 py-1 transition ${
                      layerView === 'internal'
                        ? 'bg-[#c9a96e] font-semibold text-[#08080a]'
                        : 'text-[#b4a792]'
                    }`}
                  >
                    Inner Architecture
                  </button>
                </div>
              </div>

              <motion.div
                key={layerView}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 rounded-xl border border-[#c9a96e]/25 bg-white/[0.03] p-5"
              >
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
                  {layerView === 'outer'
                    ? 'Visible Surface Finish'
                    : 'Concealed Structural Core'}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#f5f0e6]">
                  {layerView === 'outer'
                    ? activePlate.outerFinish
                    : activePlate.internalStructure}
                </p>
              </motion.div>
            </div>

            <button
              type="button"
              onClick={() => {
                selectGarment(activePlate.garmentId);
                setMode('atelier');
                setCameraPreset('macro');
              }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#c9a96e] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#08080a] transition hover:bg-[#dfc18c]"
            >
              <Compass className="h-4 w-4" />
              <span>Inspect Weave in 360° Macro</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
