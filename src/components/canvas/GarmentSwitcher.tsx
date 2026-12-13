import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  COLLECTION,
  SIZE_SCALE_MAP,
  type FabricPreset,
  type GarmentId,
  type GarmentSize,
} from '../../data/collection';
import { useStore } from '../../store/useStore';
import { AtelierMannequin } from './AtelierMannequin';
import { NocturneTuxedo } from './garments/NocturneTuxedo';
import { AureliaGown } from './garments/AureliaGown';
import { SovereignCape } from './garments/SovereignCape';
import { LumiereCorset } from './garments/LumiereCorset';

interface GarmentMeshProps {
  garmentId: GarmentId;
  fabric: FabricPreset;
}

export function GarmentMesh({ garmentId, fabric }: GarmentMeshProps) {
  switch (garmentId) {
    case 'nocturne-tuxedo':
      return <NocturneTuxedo fabric={fabric} />;
    case 'aurelia-gown':
      return <AureliaGown fabric={fabric} />;
    case 'sovereign-cape':
      return <SovereignCape fabric={fabric} />;
    case 'lumiere-corset':
      return <LumiereCorset fabric={fabric} />;
  }
}

interface SwitcherProps {
  showMannequin?: boolean;
  showHotspots?: boolean;
}

export function GarmentSwitcher({
  showMannequin = true,
  showHotspots = true,
}: SwitcherProps) {
  const selectedGarmentId = useStore((s) => s.selectedGarmentId);
  const selectedFabricByGarment = useStore((s) => s.selectedFabricByGarment);
  const selectedSize: GarmentSize = useStore((s) => s.selectedSize);
  const hotspotsEnabled = useStore((s) => s.showHotspots);
  const activeHotspotId = useStore((s) => s.activeHotspotId);
  const setActiveHotspot = useStore((s) => s.setActiveHotspot);

  const garment = useMemo(
    () => COLLECTION.find((g) => g.id === selectedGarmentId) ?? COLLECTION[0],
    [selectedGarmentId],
  );

  const fabric = useMemo(() => {
    const fId = selectedFabricByGarment[garment.id];
    return garment.fabrics.find((f) => f.id === fId) ?? garment.fabrics[0];
  }, [garment, selectedFabricByGarment]);

  const groupRef = useRef<THREE.Group>(null);
  const targetScale = SIZE_SCALE_MAP[selectedSize];

  // Smooth spring interpolation for garment size changes & subtle breathing motion
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const speed = Math.min(1, delta * 7);
    groupRef.current.scale.x = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale.xz,
      speed,
    );
    groupRef.current.scale.y = THREE.MathUtils.lerp(
      groupRef.current.scale.y,
      targetScale.y,
      speed,
    );
    groupRef.current.scale.z = THREE.MathUtils.lerp(
      groupRef.current.scale.z,
      targetScale.xz,
      speed,
    );
  });

  return (
    <group ref={groupRef}>
      {showMannequin && <AtelierMannequin showPedestal={true} />}
      <GarmentMesh garmentId={garment.id} fabric={fabric} />

      {/* Interactive 3D Atelier Craft Hotspots */}
      {showHotspots &&
        hotspotsEnabled &&
        garment.hotspots.map((spot) => {
          const isOpen = activeHotspotId === spot.id;
          return (
            <Html
              key={spot.id}
              position={spot.position}
              center
              distanceFactor={3.4}
              zIndexRange={[10, 0]}
            >
              <div className="relative flex flex-col items-center">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveHotspot(isOpen ? null : spot.id);
                  }}
                  aria-label={spot.label}
                  className={`group flex h-6 w-6 items-center justify-center rounded-full border transition-all duration-300 ${
                    isOpen
                      ? 'scale-110 border-[#e6d3b3] bg-[#c9a96e] text-[#08080a] shadow-[0_0_20px_rgba(201,169,110,0.7)]'
                      : 'border-[#c9a96e]/60 bg-[#0b0b0f]/80 text-[#e6d3b3] hover:scale-110 hover:border-[#e6d3b3]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isOpen ? 'bg-[#08080a]' : 'bg-[#e6d3b3] animate-pulse'
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="luxury-glass pointer-events-auto mt-2 w-52 rounded-lg p-3 text-left shadow-2xl">
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#c9a96e]">
                      Atelier Detail
                    </p>
                    <p className="font-editorial mt-0.5 text-base font-medium text-[#f5f0e6]">
                      {spot.label}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#cfc7ba]">
                      {spot.detail}
                    </p>
                  </div>
                )}
              </div>
            </Html>
          );
        })}
    </group>
  );
}
