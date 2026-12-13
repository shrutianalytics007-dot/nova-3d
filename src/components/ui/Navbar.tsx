import { motion } from 'framer-motion';
import { Camera, Compass, Eye, RotateCw, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '../../store/useStore';

export function Navbar() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const autoRotate = useStore((s) => s.autoRotate);
  const setAutoRotate = useStore((s) => s.setAutoRotate);
  const showHotspots = useStore((s) => s.showHotspots);
  const toggleHotspots = useStore((s) => s.toggleHotspots);
  const bag = useStore((s) => s.bag);
  const setBagOpen = useStore((s) => s.setBagOpen);

  const totalCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-4 md:px-8 md:py-5">
      {/* Brand Lockup */}
      <div className="pointer-events-auto flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a96e]/40 bg-[#0d0d11]/80 text-[#c9a96e]">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <p className="font-editorial text-lg tracking-[0.22em] text-[#f5f0e6] md:text-xl">
            MAISON AURELIA
          </p>
          <p className="text-[9px] uppercase tracking-[0.28em] text-[#b4a792]">
            Haute Evening &amp; Event Atelier
          </p>
        </div>
      </div>

      {/* Mode Switcher */}
      <nav className="luxury-glass pointer-events-auto flex items-center gap-1 rounded-full p-1 shadow-xl">
        <button
          type="button"
          onClick={() => setMode('atelier')}
          className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors md:px-5 ${
            mode === 'atelier' ? 'text-[#08080a]' : 'text-[#d8d0c3] hover:text-white'
          }`}
        >
          {mode === 'atelier' && (
            <motion.span
              layoutId="mode-pill"
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="absolute inset-0 rounded-full bg-[#c9a96e]"
            />
          )}
          <Compass className="relative z-10 h-3.5 w-3.5" />
          <span className="relative z-10">3D Atelier</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('tryon')}
          className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors md:px-5 ${
            mode === 'tryon' ? 'text-[#08080a]' : 'text-[#d8d0c3] hover:text-white'
          }`}
        >
          {mode === 'tryon' && (
            <motion.span
              layoutId="mode-pill"
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="absolute inset-0 rounded-full bg-[#c9a96e]"
            />
          )}
          <Camera className="relative z-10 h-3.5 w-3.5" />
          <span className="relative z-10">Live Try-On</span>
        </button>
      </nav>

      {/* Utility Actions */}
      <div className="pointer-events-auto flex items-center gap-2">
        {mode === 'atelier' && (
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => setAutoRotate(!autoRotate)}
              title="Toggle Turntable Rotation"
              className={`luxury-glass-subtle flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] uppercase tracking-[0.12em] transition ${
                autoRotate
                  ? 'border-[#c9a96e]/50 text-[#e6d3b3]'
                  : 'text-[#9e9689] hover:text-[#f5f0e6]'
              }`}
            >
              <RotateCw className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '9s' }} />
              <span className="hidden lg:inline">Turntable</span>
            </button>

            <button
              type="button"
              onClick={toggleHotspots}
              title="Toggle Craft Details"
              className={`luxury-glass-subtle flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] uppercase tracking-[0.12em] transition ${
                showHotspots
                  ? 'border-[#c9a96e]/50 text-[#e6d3b3]'
                  : 'text-[#9e9689] hover:text-[#f5f0e6]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Details</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setBagOpen(true)}
          className="luxury-glass flex h-9 items-center gap-2 rounded-full px-3.5 text-[11px] uppercase tracking-[0.14em] text-[#f5f0e6] transition hover:border-[#c9a96e]/60"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-[#c9a96e]" />
          <span className="hidden sm:inline">Bag</span>
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c9a96e] px-1 text-[10px] font-semibold text-[#08080a]">
            {totalCount}
          </span>
        </button>
      </div>
    </header>
  );
}
