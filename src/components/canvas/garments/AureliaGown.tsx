import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { FabricPreset } from '../../../data/collection';
import { useGarmentMaterialProps } from './useGarmentMaterialProps';

interface Props {
  fabric: FabricPreset;
}

export function AureliaGown({ fabric }: Props) {
  const matProps = useGarmentMaterialProps(fabric);
  const skirtRef = useRef<THREE.Mesh>(null);

  const { bodiceGeo, skirtGeo } = useMemo(() => {
    // Sculpted sweetheart bodice (sized cleanly over atelier torso)
    const bPts = [
      new THREE.Vector2(0.162, 0.14), // nipped waist
      new THREE.Vector2(0.196, 0.34),
      new THREE.Vector2(0.222, 0.50), // bust
      new THREE.Vector2(0.202, 0.62), // sweetheart upper line
    ];
    const bodice = new THREE.LatheGeometry(bPts, 56);
    // Subtle sweetheart dip at center front
    const bPos = bodice.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      const x = bPos.getX(i);
      const y = bPos.getY(i);
      const z = bPos.getZ(i);
      if (y > 0.55 && z > 0) {
        const centerFactor = Math.exp(-x * x * 90);
        bPos.setY(i, y - centerFactor * 0.075);
      }
    }
    bodice.scale(1.06, 1.0, 0.76);
    bodice.computeVertexNormals();

    // Sunburst pleated floor-length bias skirt
    const radialSegs = 96;
    const heightSegs = 28;
    const skirt = new THREE.CylinderGeometry(0.15, 0.48, 1.32, radialSegs, heightSegs, true);
    skirt.translate(0, -0.52, 0);

    const sPos = skirt.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const x = sPos.getX(i);
      const y = sPos.getY(i);
      const z = sPos.getZ(i);
      const angle = Math.atan2(z, x);
      const radius = Math.sqrt(x * x + z * z);

      // Progress from waist (y = 0.14) to floor hem (y = -1.18)
      const t = THREE.MathUtils.clamp((0.14 - y) / 1.32, 0, 1);
      // Graceful S-curve flare + subtle drape pleats
      const flare = 1 + Math.sin(t * Math.PI * 0.5) * 0.14;
      const pleatAmplitude = 0.008 + t * 0.026;
      const pleat = Math.sin(angle * 18 + t * 1.4) * pleatAmplitude;

      const newR = radius * flare + pleat;
      // Slightly longer train in the back (negative z)
      const trainDrop = z < 0 ? Math.abs(z / Math.max(radius, 0.001)) * t * 0.06 : 0;

      sPos.setX(i, Math.cos(angle) * newR * 1.04);
      sPos.setZ(i, Math.sin(angle) * newR * 0.84);
      sPos.setY(i, y - trainDrop);
    }
    skirt.computeVertexNormals();

    return { bodiceGeo: bodice, skirtGeo: skirt };
  }, []);

  // Gentle liquid-silk ambient sway
  useFrame((state) => {
    if (!skirtRef.current) return;
    const t = state.clock.getElapsedTime();
    skirtRef.current.rotation.z = Math.sin(t * 1.1) * 0.012;
    skirtRef.current.rotation.x = Math.cos(t * 0.85) * 0.008;
  });

  return (
    <group>
      {/* Fitted Sweetheart Bodice */}
      <mesh geometry={bodiceGeo} castShadow receiveShadow>
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Delicate silk spaghetti straps arching front-to-back over shoulders */}
      {[-1, 1].map((sign) => (
        <mesh
          key={sign}
          position={[sign * 0.138, 0.615, 0.0]}
          rotation={[0, Math.PI / 2, 0]}
          castShadow
        >
          <torusGeometry args={[0.105, 0.006, 10, 28, Math.PI]} />
          <meshPhysicalMaterial {...matProps} />
        </mesh>
      ))}

      {/* Hammered gold waist filigree cinch */}
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.07, 0.78, 1]}>
        <torusGeometry args={[0.151, 0.011, 16, 64]} />
        <meshStandardMaterial color="#d8ba7c" roughness={0.2} metalness={0.94} />
      </mesh>
      <mesh position={[0.09, 0.14, 0.105]} castShadow>
        <octahedronGeometry args={[0.02, 1]} />
        <meshStandardMaterial color="#ebd29e" roughness={0.14} metalness={0.96} />
      </mesh>

      {/* Flowing Sunburst Pleated Skirt */}
      <mesh ref={skirtRef} geometry={skirtGeo} castShadow receiveShadow>
        <meshPhysicalMaterial {...matProps} />
      </mesh>
    </group>
  );
}
