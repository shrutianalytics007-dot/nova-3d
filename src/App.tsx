import { AnimatePresence, motion } from 'framer-motion';
import { StudioStage } from './components/canvas/StudioStage';
import { LiveTryOnStage } from './components/tryon/LiveTryOnStage';
import { Navbar } from './components/ui/Navbar';
import { GarmentInspector } from './components/ui/GarmentInspector';
import { TryOnControls } from './components/ui/TryOnControls';
import { BagDrawer } from './components/ui/BagDrawer';
import { useStore } from './store/useStore';

export function App() {
  const mode = useStore((s) => s.mode);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#08080a] text-[#f5f0e6]">
      <Navbar />

      {/* Active 3D Stage: Studio Atelier vs Live Web Try-On */}
      <AnimatePresence mode="wait">
        {mode === 'atelier' ? (
          <motion.div
            key="atelier-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="h-full w-full"
          >
            <StudioStage />
          </motion.div>
        ) : (
          <motion.div
            key="tryon-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="h-full w-full"
          >
            <LiveTryOnStage />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Runway Subtitle Hint (Atelier Mode Desktop) */}
      {mode === 'atelier' && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-10 hidden -translate-x-1/2 lg:block">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#9e9689]/80">
            Drag to Orbit · Scroll to Inspect Textile · Click Pins for Tailoring Notes
          </p>
        </div>
      )}

      <GarmentInspector />

      {mode === 'tryon' && <TryOnControls />}

      <BagDrawer />
    </main>
  );
}

export default App;
