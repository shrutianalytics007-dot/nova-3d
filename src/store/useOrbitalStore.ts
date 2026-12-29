import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ORBITAL_NODES, type OrbitalNodeSpec } from '@/data/orbitalNodes';
import { organicAudio } from '@/lib/audio';

export interface PersistentCartLine {
  id?: string;
  productId: string;
  variantId: string;
  sku: string;
  title: string;
  variantTitle: string;
  colorHex: string;
  priceCents: number;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  variantId: string;
  sku: string;
  title: string;
  variantTitle: string;
  colorHex: string;
  priceCents: number;
  addedAt: string;
}

interface OrbitalStoreState {
  curtainVisible: boolean;
  audioMuted: boolean;

  nodes: OrbitalNodeSpec[];
  activeNodeId: string | null;
  hoveredNodeId: string | null;
  orbitalSpeed: number;
  cameraTarget: [number, number, number];
  inspectorOpen: boolean;

  selectedVariantByProduct: Record<string, string>;

  cartOpen: boolean;
  cartItems: PersistentCartLine[];
  cartSyncing: boolean;

  wishlistOpen: boolean;
  wishlistItems: WishlistItem[];

  enterOrbit: () => void;
  toggleAudioMute: () => void;
  setHoveredNode: (id: string | null) => void;
  selectNode: (id: string, worldPos?: [number, number, number]) => void;
  closeInspector: () => void;
  setOrbitalSpeed: (speed: number) => void;
  setCameraTarget: (target: [number, number, number]) => void;
  selectVariant: (productId: string, variantId: string) => void;

  setCartOpen: (open: boolean) => void;
  setCartItems: (items: PersistentCartLine[]) => void;
  addLocalCartItem: (item: PersistentCartLine) => void;
  updateLocalCartQty: (variantId: string, delta: number) => void;
  removeLocalCartItem: (variantId: string) => void;
  clearLocalCart: () => void;
  setCartSyncing: (syncing: boolean) => void;

  setWishlistOpen: (open: boolean) => void;
  setWishlistItems: (items: WishlistItem[]) => void;
  toggleLocalWishlist: (item: WishlistItem) => boolean;
  removeLocalWishlist: (variantId: string) => void;
}

const defaultVariants = ORBITAL_NODES.reduce(
  (acc, node) => {
    acc[node.id] = node.variants[0].id;
    return acc;
  },
  {} as Record<string, string>,
);

export const useOrbitalStore = create<OrbitalStoreState>()(
  persist(
    (set, get) => ({
      curtainVisible: true,
      audioMuted: true,

      nodes: ORBITAL_NODES,
      activeNodeId: null,
      hoveredNodeId: null,
      orbitalSpeed: 1.0,
      cameraTarget: [0, 0, 0],
      inspectorOpen: false,

      selectedVariantByProduct: defaultVariants,

      cartOpen: false,
      cartItems: [],
      cartSyncing: false,

      wishlistOpen: false,
      wishlistItems: [],

      enterOrbit: () => {
        organicAudio.playWarmResonance();
        set({ curtainVisible: false });
      },

      toggleAudioMute: () => {
        const nextMuted = !get().audioMuted;
        organicAudio.setMuted(nextMuted);
        if (!nextMuted) {
          organicAudio.playTap(340);
        }
        set({ audioMuted: nextMuted });
      },

      setHoveredNode: (hoveredNodeId) => {
        if (hoveredNodeId && hoveredNodeId !== get().hoveredNodeId) {
          organicAudio.playLinenBrush();
        }
        set({ hoveredNodeId });
      },

      selectNode: (id, worldPos) => {
        organicAudio.playTap(310);
        set({
          activeNodeId: id,
          inspectorOpen: true,
          cameraTarget: worldPos ?? get().cameraTarget,
        });
      },

      closeInspector: () => {
        organicAudio.playTap(220);
        set({
          activeNodeId: null,
          inspectorOpen: false,
          cameraTarget: [0, 0, 0],
        });
      },

      setOrbitalSpeed: (orbitalSpeed) => set({ orbitalSpeed }),
      setCameraTarget: (cameraTarget) => set({ cameraTarget }),

      selectVariant: (productId, variantId) => {
        organicAudio.playTap(360);
        set((state) => ({
          selectedVariantByProduct: {
            ...state.selectedVariantByProduct,
            [productId]: variantId,
          },
        }));
      },

      setCartOpen: (cartOpen) => {
        organicAudio.playTap(cartOpen ? 300 : 230);
        set({ cartOpen });
      },

      setCartItems: (cartItems) => set({ cartItems }),

      addLocalCartItem: (item) =>
        set((state) => {
          const existing = state.cartItems.find(
            (c) => c.variantId === item.variantId,
          );
          if (existing) {
            return {
              cartItems: state.cartItems.map((c) =>
                c.variantId === item.variantId
                  ? { ...c, quantity: c.quantity + item.quantity }
                  : c,
              ),
              cartOpen: true,
            };
          }
          return {
            cartItems: [...state.cartItems, item],
            cartOpen: true,
          };
        }),

      updateLocalCartQty: (variantId, delta) =>
        set((state) => ({
          cartItems: state.cartItems
            .map((c) =>
              c.variantId === variantId
                ? { ...c, quantity: c.quantity + delta }
                : c,
            )
            .filter((c) => c.quantity > 0),
        })),

      removeLocalCartItem: (variantId) =>
        set((state) => ({
          cartItems: state.cartItems.filter((c) => c.variantId !== variantId),
        })),

      clearLocalCart: () => set({ cartItems: [] }),
      setCartSyncing: (cartSyncing) => set({ cartSyncing }),

      setWishlistOpen: (wishlistOpen) => {
        organicAudio.playTap(wishlistOpen ? 315 : 225);
        set({ wishlistOpen });
      },

      setWishlistItems: (wishlistItems) => set({ wishlistItems }),

      toggleLocalWishlist: (item) => {
        const exists = get().wishlistItems.some(
          (w) => w.variantId === item.variantId,
        );
        organicAudio.playTap(exists ? 240 : 380);
        if (exists) {
          set((state) => ({
            wishlistItems: state.wishlistItems.filter(
              (w) => w.variantId !== item.variantId,
            ),
          }));
          return false;
        }
        set((state) => ({
          wishlistItems: [item, ...state.wishlistItems],
        }));
        return true;
      },

      removeLocalWishlist: (variantId) =>
        set((state) => ({
          wishlistItems: state.wishlistItems.filter(
            (w) => w.variantId !== variantId,
          ),
        })),
    }),
    {
      name: 'nova-orbital-storage',
      partialize: (state) => ({
        wishlistItems: state.wishlistItems,
        cartItems: state.cartItems,
      }),
    },
  ),
);
