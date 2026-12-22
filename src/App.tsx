import { AnimatePresence, motion } from 'framer-motion';
import { StudioStage } from './components/canvas/StudioStage';
import { LiveTryOnStage } from './components/tryon/LiveTryOnStage';
import { LookbookExperience } from './components/experience/LookbookExperience';
import { AIStylistStudio } from './components/experience/AIStylistStudio';
import { CraftArchives } from './components/experience/CraftArchives';
import { Navbar } from './components/ui/Navbar';
import { GarmentInspector } from './components/ui/GarmentInspector';
import { FabricZoomBar } from './components/ui/FabricZoomBar';
import { TryOnControls } from './components/ui/TryOnControls';
import { BagDrawer } from './components/ui/BagDrawer';
import { GarmentGuideModal } from './components/ui/GarmentGuideModal';
import { VipSalonModal } from './components/ui/VipSalonModal';
import { ReviewsModal } from './components/ui/ReviewsModal';
import { useStore } from './store/useStore';

export function App() {
  const mode = useStore((state) => state.mode);
  const cartOpen = useStore((state) => state.bagOpen);
  const closeCart = useStore((state) => state.closeCart);

  const showInspector = mode === 'atelier' || mode === 'tryon';

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#08080a] text-[#f5f0e6]">
      <Navbar />

      {/* Active Experience Stage */}
      <AnimatePresence mode="wait">
        {mode === 'atelier' && (
          <motion.div
            key="atelier-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="h-full w-full"
          >
            <StudioStage />
          </motion.div>
        )}

        {mode === 'lookbook' && (
          <motion.div
            key="lookbook-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="h-full w-full"
          >
            <LookbookExperience />
          </motion.div>
        )}

        {mode === 'stylist' && (
          <motion.div
            key="stylist-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="h-full w-full"
          >
            <AIStylistStudio />
          </motion.div>
        )}

        {mode === 'archives' && (
          <motion.div
            key="archives-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="h-full w-full"
          >
            <CraftArchives />
          </motion.div>
        )}

        {mode === 'tryon' && (
          <motion.div
            key="tryon-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="h-full w-full"
          >
            <LiveTryOnStage />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 360° & Optical Macro Fabric-Zoom Bar */}
      {mode === 'atelier' && <FabricZoomBar />}

      {/* Garment Customizer, Colour Studio & Custom GLB Panel */}
      {showInspector && <GarmentInspector />}

      {/* Live Camera / Photo Fit Controls */}
      {mode === 'tryon' && <TryOnControls />}

      {/* Modals & Drawers */}
      <BagDrawer cartOpen={cartOpen} closeCart={closeCart} />
      <GarmentGuideModal />
      <VipSalonModal />
      <ReviewsModal />
    </main>
  );
}

export default App;
