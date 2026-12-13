import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { FabricPreset } from '../../../data/collection';
import { useGarmentMaterialProps } from './useGarmentMaterialProps';

interface Props {
  fabric: FabricPreset;
}

export function SovereignCape({ fabric }: Props) {
  const matProps = useGarmentMaterialProps(fabric);
  const capeShellRef = useRef<THREE.Mesh>(null);

  const { capeGeo, collarGeo, chainGeo } = useMemo(() => {
    // Architectural open-front opera cape sweeping from shoulder yoke
    const pts = [
      new THREE.Vector2(0.49, -1.08),
      new THREE.Vector2(0.45, -0.65),
      new THREE.Vector2(0.39, -0.15),
      new THREE.Vector2(0.33, 0.35),
      new THREE.Vector2(0.28, 0.65),
      new THREE.Vector2(0.11, 0.76),
    ];
    // Open front gap so interior silhouette reads cleanly
    const cape = new THREE.LatheGeometry(pts, 64, Math.PI * 0.15, Math.PI * 1.7);
    const pos = cape.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const angle = Math.atan2(z, x);
      const t = THREE.MathUtils.clamp((0.76 - y) / 1.84, 0, 1);
      // Dramatic back fold ripples
      const fold = Math.sin(angle * 7) * (0.01 + t * 0.028);
      pos.setX(i, x * 1.08 + Math.cos(angle) * fold);
      pos.setZ(i, z * 0.86 + Math.sin(angle) * fold - t * 0.06);
    }
    cape.computeVertexNormals();

    // High sculpted stand opera collar
    const collar = new THREE.CylinderGeometry(
      0.105,
      0.115,
      0.14,
      36,
      1,
      true,
      Math.PI * 0.16,
      Math.PI * 1.68,
    );
    collar.translate(0, 0.81, -0.01);

    // Hammered gold collar clasp chain
    const chainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.085, 0.75, 0.095),
      new THREE.Vector3(-0.04, 0.695, 0.135),
      new THREE.Vector3(0.0, 0.68, 0.145),
      new THREE.Vector3(0.04, 0.695, 0.135),
      new THREE.Vector3(0.085, 0.75, 0.095),
    ]);
    const chain = new THREE.TubeGeometry(chainCurve, 28, 0.007, 12, false);

    return { capeGeo: cape, collarGeo: collar, chainGeo: chain };
  }, []);

  useFrame((state) => {
    if (!capeShellRef.current) return;
    const t = state.clock.getElapsedTime();
    capeShellRef.current.rotation.z = Math.sin(t * 0.7) * 0.008;
  });

  return (
    <group>
      {/* Sweeping Outer Cape */}
      <mesh ref={capeShellRef} geometry={capeGeo} castShadow receiveShadow>
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Stand Mandarin Collar */}
      <mesh geometry={collarGeo} castShadow receiveShadow>
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Gold Collar Chain & Twin Medallions */}
      <mesh geometry={chainGeo} castShadow>
        <meshStandardMaterial color={fabric.accentColor} roughness={0.22} metalness={0.94} />
      </mesh>
      {[-1, 1].map((sign) => (
        <mesh
          key={sign}
          position={[sign * 0.088, 0.75, 0.098]}
          rotation={[Math.PI / 2, 0, sign * -0.25]}
          castShadow
        >
          <cylinderGeometry args={[0.02, 0.02, 0.008, 24]} />
          <meshStandardMaterial color={fabric.accentColor} roughness={0.2} metalness={0.95} />
        </mesh>
      ))}
    </group>
  );
}
