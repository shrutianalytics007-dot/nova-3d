import { create } from 'zustand';
import {
  COLLECTION,
  type CameraPresetId,
  type GarmentId,
  type GarmentSize,
} from '../data/collection';
import { INITIAL_REVIEWS, type GarmentReview } from '../data/atelierData';

export type AppMode = 'atelier' | 'lookbook' | 'stylist' | 'archives' | 'tryon';
export type TryOnSource = 'webcam' | 'photo';
export type GuideTab = 'specs' | 'size';
export type PrivateCheckoutOption = 'salon' | 'courier' | 'virtual';

export interface BagLineItem {
  garmentId: GarmentId | 'custom-glb';
  customModelName?: string;
  fabricId: string;
  customColorHex?: string | null;
  size: GarmentSize;
  quantity: number;
}

export interface TryOnCalibration {
  scaleMultiplier: number;
  offsetY: number;
  offsetX: number;
  shoulderTilt: number;
}

export interface BespokeMeasurements {
  clientName: string;
  clientEmail: string;
  eventDate: string;
  heightCm: string;
  chestCm: string;
  waistCm: string;
  shoulderCm: string;
  notes: string;
}

export interface VipBookingRecord {
  id: string;
  salonCity: string;
  experience: string;
  date: string;
  slot: string;
  clientName: string;
  clientEmail: string;
  guests: number;
  hospitality: string;
  garmentName: string;
}

interface AtelierState {
  mode: AppMode;
  tryOnSource: TryOnSource;
  selectedGarmentId: GarmentId;
  selectedFabricByGarment: Record<GarmentId, string>;
  /** Custom hex colour override per garment (null = use fabric preset default) */
  customColorByGarment: Record<string, string | null>;
  selectedSize: GarmentSize;
  cameraPreset: CameraPresetId;
  autoRotate: boolean;
  showHotspots: boolean;
  activeHotspotId: string | null;

  /** 360-degree & Fabric-Zoom Loupe */
  fabricZoomActive: boolean;
  fabricZoomLevel: number;
  turntableAngleDeg: number;

  /** Garment Details & Size Consulting Modal */
  guideModalOpen: boolean;
  guideModalTab: GuideTab;

  /** VIP Salon Booking Modal */
  salonModalOpen: boolean;
  salonBookings: VipBookingRecord[];

  /** Trustworthy Reviews & Ratings Modal */
  reviewsModalOpen: boolean;
  reviews: GarmentReview[];

  /** Custom .GLB Model Loader */
  customGlbUrl: string | null;
  customGlbName: string | null;
  useCustomGlb: boolean;
  tintCustomGlb: boolean;
  customGlbError: string | null;

  /** Cart / Bag Drawer + Bespoke Checkout */
  bagOpen: boolean;
  bag: BagLineItem[];
  bespokeMeasurements: BespokeMeasurements;
  checkoutOption: PrivateCheckoutOption;

  tryOnCalibration: TryOnCalibration;
  uploadedPhotoUrl: string | null;
  snapshotRequestCount: number;

  setMode: (mode: AppMode) => void;
  setTryOnSource: (source: TryOnSource) => void;
  selectGarment: (id: GarmentId) => void;
  selectFabric: (garmentId: GarmentId, fabricId: string) => void;
  setCustomColor: (key: string, hex: string | null) => void;
  setSize: (size: GarmentSize) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  setAutoRotate: (enabled: boolean) => void;
  toggleHotspots: () => void;
  setActiveHotspot: (id: string | null) => void;

  setFabricZoomActive: (active: boolean) => void;
  setFabricZoomLevel: (level: number) => void;
  setTurntableAngleDeg: (deg: number) => void;

  openGuideModal: (tab: GuideTab) => void;
  closeGuideModal: () => void;
  setGuideModalTab: (tab: GuideTab) => void;

  openSalonModal: () => void;
  closeSalonModal: () => void;
  addSalonBooking: (booking: VipBookingRecord) => void;

  openReviewsModal: () => void;
  closeReviewsModal: () => void;
  addReview: (review: Omit<GarmentReview, 'id' | 'date' | 'helpfulCount'>) => void;
  markReviewHelpful: (id: string) => void;

  setCustomGlb: (url: string, name: string) => void;
  clearCustomGlb: () => void;
  setUseCustomGlb: (use: boolean) => void;
  setTintCustomGlb: (tint: boolean) => void;
  setCustomGlbError: (error: string | null) => void;

  setBagOpen: (open: boolean) => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addToBag: () => void;
  updateBagQuantity: (index: number, delta: number) => void;
  removeFromBag: (index: number) => void;
  clearBag: () => void;
  updateBespokeMeasurements: (patch: Partial<BespokeMeasurements>) => void;
  setCheckoutOption: (opt: PrivateCheckoutOption) => void;

  updateCalibration: (patch: Partial<TryOnCalibration>) => void;
  resetCalibration: () => void;
  setUploadedPhotoUrl: (url: string | null) => void;
  requestSnapshot: () => void;
}

const initialFabrics = COLLECTION.reduce(
  (acc, item) => {
    acc[item.id] = item.fabrics[0].id;
    return acc;
  },
  {} as Record<GarmentId, string>,
);

const DEFAULT_CALIBRATION: TryOnCalibration = {
  scaleMultiplier: 1.0,
  offsetY: 0,
  offsetX: 0,
  shoulderTilt: 0,
};

const DEFAULT_MEASUREMENTS: BespokeMeasurements = {
  clientName: '',
  clientEmail: '',
  eventDate: '',
  heightCm: '172',
  chestCm: '90',
  waistCm: '70',
  shoulderCm: '40',
  notes: '',
};

export const useStore = create<AtelierState>((set, get) => ({
  mode: 'atelier',
  tryOnSource: 'webcam',
  selectedGarmentId: COLLECTION[0].id,
  selectedFabricByGarment: initialFabrics,
  customColorByGarment: {},
  selectedSize: 'M',
  cameraPreset: 'full',
  autoRotate: true,
  showHotspots: true,
  activeHotspotId: null,

  fabricZoomActive: false,
  fabricZoomLevel: 2.0,
  turntableAngleDeg: 0,

  guideModalOpen: false,
  guideModalTab: 'specs',

  salonModalOpen: false,
  salonBookings: [],

  reviewsModalOpen: false,
  reviews: INITIAL_REVIEWS,

  customGlbUrl: null,
  customGlbName: null,
  useCustomGlb: false,
  tintCustomGlb: false,
  customGlbError: null,

  bagOpen: false,
  bag: [],
  bespokeMeasurements: DEFAULT_MEASUREMENTS,
  checkoutOption: 'salon',

  tryOnCalibration: DEFAULT_CALIBRATION,
  uploadedPhotoUrl: null,
  snapshotRequestCount: 0,

  setMode: (mode) => set({ mode, activeHotspotId: null }),
  setTryOnSource: (tryOnSource) => set({ tryOnSource }),
  selectGarment: (id) =>
    set({
      selectedGarmentId: id,
      useCustomGlb: false,
      activeHotspotId: null,
      cameraPreset: 'full',
      fabricZoomActive: false,
    }),
  selectFabric: (garmentId, fabricId) =>
    set((state) => ({
      selectedFabricByGarment: {
        ...state.selectedFabricByGarment,
        [garmentId]: fabricId,
      },
      customColorByGarment: {
        ...state.customColorByGarment,
        [garmentId]: null,
      },
    })),
  setCustomColor: (key, hex) =>
    set((state) => ({
      customColorByGarment: {
        ...state.customColorByGarment,
        [key]: hex,
      },
    })),
  setSize: (selectedSize) => set({ selectedSize }),
  setCameraPreset: (cameraPreset) =>
    set({
      cameraPreset,
      fabricZoomActive: cameraPreset === 'macro',
      autoRotate: cameraPreset === 'full',
    }),
  setAutoRotate: (autoRotate) => set({ autoRotate }),
  toggleHotspots: () =>
    set((state) => ({
      showHotspots: !state.showHotspots,
      activeHotspotId: null,
    })),
  setActiveHotspot: (activeHotspotId) => set({ activeHotspotId }),

  setFabricZoomActive: (active) =>
    set({
      fabricZoomActive: active,
      cameraPreset: active ? 'macro' : 'full',
      autoRotate: !active,
    }),
  setFabricZoomLevel: (fabricZoomLevel) => set({ fabricZoomLevel }),
  setTurntableAngleDeg: (turntableAngleDeg) =>
    set({ turntableAngleDeg, autoRotate: false }),

  openGuideModal: (tab) => set({ guideModalOpen: true, guideModalTab: tab }),
  closeGuideModal: () => set({ guideModalOpen: false }),
  setGuideModalTab: (guideModalTab) => set({ guideModalTab }),

  openSalonModal: () => set({ salonModalOpen: true }),
  closeSalonModal: () => set({ salonModalOpen: false }),
  addSalonBooking: (booking) =>
    set((state) => ({ salonBookings: [booking, ...state.salonBookings] })),

  openReviewsModal: () => set({ reviewsModalOpen: true }),
  closeReviewsModal: () => set({ reviewsModalOpen: false }),
  addReview: (review) =>
    set((state) => ({
      reviews: [
        {
          ...review,
          id: `rev-${Date.now()}`,
          date: 'Dec 2026',
          helpfulCount: 0,
        },
        ...state.reviews,
      ],
    })),
  markReviewHelpful: (id) =>
    set((state) => ({
      reviews: state.reviews.map((r) =>
        r.id === id ? { ...r, helpfulCount: r.helpfulCount + 1 } : r,
      ),
    })),

  setCustomGlb: (url, name) =>
    set((state) => {
      if (state.customGlbUrl && state.customGlbUrl.startsWith('blob:')) {
        URL.revokeObjectURL(state.customGlbUrl);
      }
      return {
        customGlbUrl: url,
        customGlbName: name,
        useCustomGlb: true,
        customGlbError: null,
        activeHotspotId: null,
        cameraPreset: 'full',
      };
    }),
  clearCustomGlb: () =>
    set((state) => {
      if (state.customGlbUrl && state.customGlbUrl.startsWith('blob:')) {
        URL.revokeObjectURL(state.customGlbUrl);
      }
      return {
        customGlbUrl: null,
        customGlbName: null,
        useCustomGlb: false,
        customGlbError: null,
      };
    }),
  setUseCustomGlb: (useCustomGlb) =>
    set({ useCustomGlb, activeHotspotId: null, cameraPreset: 'full' }),
  setTintCustomGlb: (tintCustomGlb) => set({ tintCustomGlb }),
  setCustomGlbError: (customGlbError) => set({ customGlbError }),

  setBagOpen: (bagOpen) => set({ bagOpen }),
  openCart: () => set({ bagOpen: true }),
  closeCart: () => set({ bagOpen: false }),
  toggleCart: () => set((state) => ({ bagOpen: !state.bagOpen })),
  addToBag: () => {
    const {
      selectedGarmentId,
      selectedFabricByGarment,
      customColorByGarment,
      selectedSize,
      useCustomGlb,
      customGlbName,
      bag,
    } = get();

    const garmentKey = useCustomGlb ? 'custom-glb' : selectedGarmentId;
    const fabricId = useCustomGlb
      ? 'custom-material'
      : selectedFabricByGarment[selectedGarmentId];
    const customColorHex = customColorByGarment[garmentKey] ?? null;

    const existingIndex = bag.findIndex(
      (line) =>
        line.garmentId === garmentKey &&
        line.fabricId === fabricId &&
        line.size === selectedSize &&
        (line.customColorHex ?? null) === customColorHex &&
        (line.customModelName ?? null) === (useCustomGlb ? customGlbName : null),
    );

    if (existingIndex >= 0) {
      const updated = [...bag];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + 1,
      };
      set({ bag: updated, bagOpen: true });
    } else {
      set({
        bag: [
          ...bag,
          {
            garmentId: garmentKey,
            customModelName: useCustomGlb ? (customGlbName ?? 'Custom Atelier GLB') : undefined,
            fabricId,
            customColorHex,
            size: selectedSize,
            quantity: 1,
          },
        ],
        bagOpen: true,
      });
    }
  },
  updateBagQuantity: (index, delta) =>
    set((state) => {
      const updated = state.bag
        .map((item, idx) =>
          idx === index ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0);
      return { bag: updated };
    }),
  removeFromBag: (index) =>
    set((state) => ({
      bag: state.bag.filter((_, idx) => idx !== index),
    })),
  clearBag: () => set({ bag: [] }),
  updateBespokeMeasurements: (patch) =>
    set((state) => ({
      bespokeMeasurements: { ...state.bespokeMeasurements, ...patch },
    })),
  setCheckoutOption: (checkoutOption) => set({ checkoutOption }),

  updateCalibration: (patch) =>
    set((state) => ({
      tryOnCalibration: { ...state.tryOnCalibration, ...patch },
    })),
  resetCalibration: () => set({ tryOnCalibration: DEFAULT_CALIBRATION }),
  setUploadedPhotoUrl: (uploadedPhotoUrl) => set({ uploadedPhotoUrl }),
  requestSnapshot: () =>
    set((state) => ({ snapshotRequestCount: state.snapshotRequestCount + 1 })),
}));
