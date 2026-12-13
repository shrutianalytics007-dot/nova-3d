import { useMemo } from 'react';
import * as THREE from 'three';
import type { FabricPreset } from '../../../data/collection';
import { useGarmentMaterialProps } from './useGarmentMaterialProps';

interface Props {
  fabric: FabricPreset;
}

export function LumiereCorset({ fabric }: Props) {
  const matProps = useGarmentMaterialProps(fabric);

  const { corsetGeo, boningGeos } = useMemo(() => {
    // Sculpted hourglass strapless bustier
    const pts = [
      new THREE.Vector2(0.195, -0.04), // pointed hip hem
      new THREE.Vector2(0.162, 0.14), // cinched waist
      new THREE.Vector2(0.198, 0.36),
      new THREE.Vector2(0.222, 0.52), // bust peak
      new THREE.Vector2(0.20, 0.59), // top sweetheart rim
    ];
    const geo = new THREE.LatheGeometry(pts, 56);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      // Sweetheart neckline dip at front center + basque V point at bottom front
      if (z > 0) {
        const centerFactor = Math.exp(-x * x * 85);
        if (y > 0.52) {
          pos.setY(i, y - centerFactor * 0.065);
        }
        if (y < 0.02) {
          pos.setY(i, y - centerFactor * 0.055);
        }
      }
    }
    geo.scale(1.07, 1.0, 0.77);
    geo.computeVertexNormals();

    // 8 architectural external boning channels hugging torso silhouette
    const angles = [0.22, 0.58, 1.05, 2.1, -0.22, -0.58, -1.05, -2.1];
    const bonings = angles.map((theta) => {
      const curvePts = pts.map((p) => {
        const r = p.x + 0.004;
        return new THREE.Vector3(Math.sin(theta) * r * 1.07, p.y, Math.cos(theta) * r * 0.77);
      });
      const curve = new THREE.CatmullRomCurve3(curvePts);
      return new THREE.TubeGeometry(curve, 20, 0.004, 8, false);
    });

    return { corsetGeo: geo, boningGeos: bonings };
  }, []);

  return (
    <group>
      {/* Sequined Couture Bustier Body */}
      <mesh geometry={corsetGeo} castShadow receiveShadow>
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* External Metallic Boning Channels */}
      {boningGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow>
          <meshStandardMaterial
            color={fabric.accentColor}
            roughness={0.24}
            metalness={0.88}
          />
        </mesh>
      ))}

      {/* Satin-piped waist accent band */}
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.08, 0.78, 1]}>
        <torusGeometry args={[0.155, 0.006, 12, 64]} />
        <meshStandardMaterial color={fabric.accentColor} roughness={0.22} metalness={0.85} />
      </mesh>
    </group>
  );
}
