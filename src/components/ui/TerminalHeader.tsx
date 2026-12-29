'use client';

import Link from 'next/link';
import {
  Activity,
  Heart,
  Package,
  ShoppingBag,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useOrbitalStore } from '@/store/useOrbitalStore';

interface TerminalHeaderProps {
  userEmail?: string | null;
}

export function TerminalHeader({ userEmail }: TerminalHeaderProps) {
  const audioMuted = useOrbitalStore((s) => s.audioMuted);
  const toggleAudioMute = useOrbitalStore((s) => s.toggleAudioMute);
  const orbitalSpeed = useOrbitalStore((s) => s.orbitalSpeed);
  const setOrbitalSpeed = useOrbitalStore((s) => s.setOrbitalSpeed);
  const activeNodeId = useOrbitalStore((s) => s.activeNodeId);
  const nodes = useOrbitalStore((s) => s.nodes);
  const cartItems = useOrbitalStore((s) => s.cartItems);
  const setCartOpen = useOrbitalStore((s) => s.setCartOpen);
  const wishlistItems = useOrbitalStore((s) => s.wishlistItems);
  const setWishlistOpen = useOrbitalStore((s) => s.setWishlistOpen);

  const activeNode = nodes.find((n) => n.id === activeNodeId);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-[#060709]/70 px-4 py-3 backdrop-blur-xl md:px-8">
      {/* Brand & Telemetry Readout */}
      <div className="pointer-events-auto flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#c9a96e]/50 font-mono text-xs text-[#c9a96e]">
            N
          </span>
          <div>
            <p className="font-serif text-lg tracking-[0.28em] text-[#f4f0e8]">
              NOVA
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#9e9689]">
              ORBITAL TERMINAL
            </p>
          </div>
        </Link>

        <div className="hidden h-7 w-[1px] bg-white/10 lg:block" />

        <div className="hidden items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#b4a792] lg:flex">
          <Activity className="h-3.5 w-3.5 text-[#c9a96e]" />
          <span>
            {activeNode
              ? `LOCKED: ${activeNode.sku} · ${activeNode.telemetry.fabricWeight}`
              : 'ORBIT: 04 SPECIMENS NOMINAL'}
          </span>
        </div>
      </div>

      {/* Orbital Velocity Control */}
      <div className="pointer-events-auto hidden items-center gap-3 rounded-full border border-white/10 bg-black/40 px-4 py-1.5 font-mono text-[10px] tracking-wider text-[#b4a792] md:flex">
        <span>VELOCITY</span>
        <input
          type="range"
          min={0}
          max={2.4}
          step={0.1}
          value={orbitalSpeed}
          onChange={(e) => setOrbitalSpeed(parseFloat(e.target.value))}
          className="w-20 accent-[#c9a96e]"
        />
        <span className="w-8 text-[#e8dfd0]">{orbitalSpeed.toFixed(1)}×</span>
      </div>

      {/* Right Terminal Actions */}
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onClick={toggleAudioMute}
          title={audioMuted ? 'Unmute organic UI sound' : 'Mute organic UI sound'}
          className="flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 font-mono text-[10px] tracking-wider text-[#d8d0c3] transition hover:border-[#c9a96e]"
        >
          {audioMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-[#9e9689]" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-[#c9a96e]" />
          )}
          <span className="hidden xl:inline">{audioMuted ? 'MUTE' : 'SOUND'}</span>
        </button>

        <Link
          href="/orders"
          className="flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 font-mono text-[10px] uppercase tracking-wider text-[#d8d0c3] transition hover:border-[#c9a96e]"
        >
          <Package className="h-3.5 w-3.5 text-[#c9a96e]" />
          <span className="hidden lg:inline">Orders</span>
        </Link>

        <Link
          href={userEmail ? '/account' : '/auth'}
          className="flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 font-mono text-[10px] uppercase tracking-wider text-[#d8d0c3] transition hover:border-[#c9a96e]"
        >
          <User className="h-3.5 w-3.5 text-[#c9a96e]" />
          <span className="hidden lg:inline">
            {userEmail ? 'Account' : 'Sign In'}
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setWishlistOpen(true)}
          aria-label="Open Wishlist"
          className="flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 font-mono text-[10px] uppercase tracking-wider text-[#d8d0c3] transition hover:border-[#c9a96e]"
        >
          <Heart className="h-3.5 w-3.5 text-[#c9a96e]" />
          <span className="text-[10px]">{wishlistItems.length}</span>
        </button>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex h-8 items-center gap-2 rounded-full border border-[#c9a96e]/50 bg-[#c9a96e]/15 px-3 font-mono text-[10px] uppercase tracking-wider text-[#f4f0e8] transition hover:bg-[#c9a96e]/25"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-[#c9a96e]" />
          <span className="hidden sm:inline">Bag</span>
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c9a96e] px-1 text-[10px] font-semibold text-[#060709]">
            {itemCount}
          </span>
        </button>
      </div>
    </header>
  );
}
