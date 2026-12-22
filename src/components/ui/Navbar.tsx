import { motion } from 'framer-motion';
import {
  BookOpen,
  CalendarHeart,
  Camera,
  Compass,
  Eye,
  Layers,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useStore, type AppMode } from '../../store/useStore';

const NAV_ITEMS: { id: AppMode; label: string; icon: typeof Compass }[] = [
  { id: 'atelier', label: '3D Atelier', icon: Compass },
  { id: 'lookbook', label: 'Lookbook', icon: BookOpen },
  { id: 'stylist', label: 'AI Stylist', icon: Wand2 },
  { id: 'archives', label: 'Archives', icon: Layers },
  { id: 'tryon', label: 'Live Try-On', icon: Camera },
];

export function Navbar() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const autoRotate = useStore((s) => s.autoRotate);
  const setAutoRotate = useStore((s) => s.setAutoRotate);
  const showHotspots = useStore((s) => s.showHotspots);
  const toggleHotspots = useStore((s) => s.toggleHotspots);
  const bag = useStore((s) => s.bag);
  const bagOpen = useStore((s) => s.bagOpen);
  const toggleCart = useStore((s) => s.toggleCart);
  const openSalonModal = useStore((s) => s.openSalonModal);

  const totalCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-4 py-4 md:px-7 md:py-5">
      {/* Brand Lockup */}
      <button
        type="button"
        onClick={() => setMode('atelier')}
        className="pointer-events-auto flex items-center gap-3 text-left"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#c9a96e]/40 bg-[#0d0d11]/80 text-[#c9a96e]">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="hidden sm:block">
          <p className="font-editorial text-xl tracking-[0.34em] text-[#f5f0e6] md:text-2xl">
            NOVA
          </p>
          <p className="text-[9px] uppercase tracking-[0.28em] text-[#b4a792]">
            Haute Evening &amp; Event Atelier
          </p>
        </div>
      </button>

      {/* Primary Experience Navigation */}
      <nav className="luxury-glass pointer-events-auto flex max-w-[62vw] items-center gap-0.5 overflow-x-auto rounded-full p-1 shadow-xl md:max-w-none">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors md:px-3.5 md:text-[11px] ${
                active ? 'text-[#08080a]' : 'text-[#d8d0c3] hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mode-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#c9a96e]"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10 hidden md:inline">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Utility & VIP Actions */}
      <div className="pointer-events-auto flex items-center gap-2">
        {mode === 'atelier' && (
          <div className="hidden items-center gap-1.5 xl:flex">
            <button
              type="button"
              onClick={() => setAutoRotate(!autoRotate)}
              title="Toggle Turntable Rotation"
              className={`luxury-glass-subtle flex h-9 items-center gap-1.5 rounded-full px-3 text-[10px] uppercase tracking-[0.12em] transition ${
                autoRotate
                  ? 'border-[#c9a96e]/50 text-[#e6d3b3]'
                  : 'text-[#9e9689] hover:text-[#f5f0e6]'
              }`}
            >
              <RotateCw
                className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin' : ''}`}
                style={{ animationDuration: '9s' }}
              />
              <span>Spin</span>
            </button>

            <button
              type="button"
              onClick={toggleHotspots}
              title="Toggle Craft Details"
              className={`luxury-glass-subtle flex h-9 items-center gap-1.5 rounded-full px-3 text-[10px] uppercase tracking-[0.12em] transition ${
                showHotspots
                  ? 'border-[#c9a96e]/50 text-[#e6d3b3]'
                  : 'text-[#9e9689] hover:text-[#f5f0e6]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Pins</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={openSalonModal}
          className="luxury-glass-subtle flex h-9 items-center gap-1.5 rounded-full border-[#c9a96e]/40 px-3 text-[10px] uppercase tracking-[0.14em] text-[#e6d3b3] transition hover:border-[#c9a96e] hover:bg-[#c9a96e]/15"
        >
          <CalendarHeart className="h-3.5 w-3.5 text-[#c9a96e]" />
          <span className="hidden lg:inline">VIP Salon</span>
        </button>

        <button
          type="button"
          onClick={toggleCart}
          aria-expanded={bagOpen}
          aria-label={bagOpen ? 'Close Atelier Bag' : 'Open Atelier Bag'}
          className={`luxury-glass flex h-9 items-center gap-2 rounded-full px-3.5 text-[11px] uppercase tracking-[0.14em] transition ${
            bagOpen
              ? 'border-[#c9a96e] text-[#e6d3b3]'
              : 'text-[#f5f0e6] hover:border-[#c9a96e]/60'
          }`}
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
