'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Radio, Volume2, VolumeX } from 'lucide-react';
import { useOrbitalStore } from '@/store/useOrbitalStore';

export function TelemetryCurtain() {
  const curtainVisible = useOrbitalStore((s) => s.curtainVisible);
  const enterOrbit = useOrbitalStore((s) => s.enterOrbit);
  const audioMuted = useOrbitalStore((s) => s.audioMuted);
  const toggleAudioMute = useOrbitalStore((s) => s.toggleAudioMute);

  return (
    <AnimatePresence>
      {curtainVisible && (
        <motion.section
          key="telemetry-curtain"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: 'easeInOut' } }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#060709]"
        >
          {/* Full-Screen 30s Muted Autoplay Video Loop from public/videos/demo one/ */}
          <video
            src="/videos/demo%20one/nova-atelier.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />

          {/* Precision Engineering Grid & Vignette */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,7,9,0.28)_0%,rgba(6,7,9,0.9)_85%)]" />
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(201,169,110,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,169,110,0.12) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />

          {/* Top Telemetry Strip */}
          <div className="relative z-10 flex items-center justify-between border-b border-white/10 px-6 py-4 font-mono text-[10px] tracking-[0.22em] text-[#c8c2b8] md:px-10">
            <div className="flex items-center gap-3">
              <Radio className="h-3.5 w-3.5 text-[#c9a96e]" />
              <span>NOVA // ORBITAL TEXTILE TERMINAL v2.4</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline">48.8675° N, 2.3294° E · PARIS</span>
              <button
                type="button"
                onClick={toggleAudioMute}
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-[10px] text-[#e8dfd0] transition hover:border-[#c9a96e]"
              >
                {audioMuted ? (
                  <>
                    <VolumeX className="h-3 w-3 text-[#9e9689]" />
                    <span>AUDIO: MUTED</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3 w-3 text-[#c9a96e]" />
                    <span>AUDIO: ORGANIC</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Center Editorial + Telemetry Readout */}
          <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 text-center">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="font-mono text-[11px] uppercase tracking-[0.34em] text-[#c9a96e]"
            >
              ATELIER TELEMETRY · ARCHIVE 01–04
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="font-serif mt-4 text-6xl tracking-[0.22em] text-[#f4f0e8] md:text-8xl"
            >
              NOVA
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.2 }}
              className="mt-4 max-w-xl text-xs leading-relaxed text-[#cfc9be] md:text-sm"
            >
              Precision-engineered evening silhouettes mapped as kinetic 3D orbital
              specimens. Inspect fabric GSM, weave architecture, and stock telemetry
              in real time.
            </motion.p>

            <motion.button
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              onClick={enterOrbit}
              className="mt-9 inline-flex items-center gap-3 rounded-full border border-[#c9a96e] bg-[#c9a96e] px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#060709] shadow-[0_0_40px_rgba(201,169,110,0.3)] transition hover:bg-[#dec28c]"
            >
              <span>ENTER ORBIT</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>

          {/* Bottom Telemetry Metrics */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4 font-mono text-[10px] tracking-[0.18em] text-[#9e9689] md:px-10">
            <span>REEL: DEMO-01 · 30S LOOP</span>
            <span>SPECIMENS: 04 ACTIVE ORBITAL NODES</span>
            <span>COMMERCE: TRANSACTIONAL POSTGRES RPC</span>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
