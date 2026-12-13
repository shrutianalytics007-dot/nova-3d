import { create } from 'zustand';
import {
  COLLECTION,
  type CameraPresetId,
  type GarmentId,
  type GarmentSize,
} from '../data/collection';

export type AppMode = 'atelier' | 'tryon';
export type TryOnSource = 'webcam' | 'photo';

export interface BagLineItem {
  garmentId: GarmentId;
  fabricId: string;
  size: GarmentSize;
  quantity: number;
}

export interface TryOnCalibration {
  scaleMultiplier: number;
  offsetY: number;
  offsetX: number;
  shoulderTilt: number;
}

interface AtelierState {
  mode: AppMode;
  tryOnSource: TryOnSource;
  selectedGarmentId: GarmentId;
  selectedFabricByGarment: Record<GarmentId, string>;
  selectedSize: GarmentSize;
  cameraPreset: CameraPresetId;
  autoRotate: boolean;
  showHotspots: boolean;
  activeHotspotId: string | null;
  bagOpen: boolean;
  bag: BagLineItem[];
  tryOnCalibration: TryOnCalibration;
  uploadedPhotoUrl: string | null;
  snapshotRequestCount: number;

  setMode: (mode: AppMode) => void;
  setTryOnSource: (source: TryOnSource) => void;
  selectGarment: (id: GarmentId) => void;
  selectFabric: (garmentId: GarmentId, fabricId: string) => void;
  setSize: (size: GarmentSize) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  setAutoRotate: (enabled: boolean) => void;
  toggleHotspots: () => void;
  setActiveHotspot: (id: string | null) => void;
  setBagOpen: (open: boolean) => void;
  addToBag: () => void;
  removeFromBag: (index: number) => void;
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

export const useStore = create<AtelierState>((set, get) => ({
  mode: 'atelier',
  tryOnSource: 'webcam',
  selectedGarmentId: COLLECTION[0].id,
  selectedFabricByGarment: initialFabrics,
  selectedSize: 'M',
  cameraPreset: 'full',
  autoRotate: true,
  showHotspots: true,
  activeHotspotId: null,
  bagOpen: false,
  bag: [],
  tryOnCalibration: DEFAULT_CALIBRATION,
  uploadedPhotoUrl: null,
  snapshotRequestCount: 0,

  setMode: (mode) => set({ mode, activeHotspotId: null }),
  setTryOnSource: (tryOnSource) => set({ tryOnSource }),
  selectGarment: (id) =>
    set({
      selectedGarmentId: id,
      activeHotspotId: null,
      cameraPreset: 'full',
    }),
  selectFabric: (garmentId, fabricId) =>
    set((state) => ({
      selectedFabricByGarment: {
        ...state.selectedFabricByGarment,
        [garmentId]: fabricId,
      },
    })),
  setSize: (selectedSize) => set({ selectedSize }),
  setCameraPreset: (cameraPreset) =>
    set({ cameraPreset, autoRotate: cameraPreset === 'full' }),
  setAutoRotate: (autoRotate) => set({ autoRotate }),
  toggleHotspots: () =>
    set((state) => ({
      showHotspots: !state.showHotspots,
      activeHotspotId: null,
    })),
  setActiveHotspot: (activeHotspotId) => set({ activeHotspotId }),
  setBagOpen: (bagOpen) => set({ bagOpen }),
  addToBag: () => {
    const { selectedGarmentId, selectedFabricByGarment, selectedSize, bag } = get();
    const fabricId = selectedFabricByGarment[selectedGarmentId];
    const existingIndex = bag.findIndex(
      (line) =>
        line.garmentId === selectedGarmentId &&
        line.fabricId === fabricId &&
        line.size === selectedSize,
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
          { garmentId: selectedGarmentId, fabricId, size: selectedSize, quantity: 1 },
        ],
        bagOpen: true,
      });
    }
  },
  removeFromBag: (index) =>
    set((state) => ({
      bag: state.bag.filter((_, idx) => idx !== index),
    })),
  updateCalibration: (patch) =>
    set((state) => ({
      tryOnCalibration: { ...state.tryOnCalibration, ...patch },
    })),
  resetCalibration: () => set({ tryOnCalibration: DEFAULT_CALIBRATION }),
  setUploadedPhotoUrl: (uploadedPhotoUrl) => set({ uploadedPhotoUrl }),
  requestSnapshot: () =>
    set((state) => ({ snapshotRequestCount: state.snapshotRequestCount + 1 })),
}));
