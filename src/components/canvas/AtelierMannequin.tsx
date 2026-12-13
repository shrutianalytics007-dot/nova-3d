import { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Minimalist Parisian couture dressmaker bust & brushed-brass stand.
 * Visible in Atelier Showcase mode; hidden in Live Web Try-On mode.
 */
export function AtelierMannequin({ showPedestal = true }: { showPedestal?: boolean }) {
  const bustGeo = useMemo(() => {
    const points = [
      new THREE.Vector2(0.0, -0.34),
      new THREE.Vector2(0.16, -0.34),
      new THREE.Vector2(0.21, -0.22),
      new THREE.Vector2(0.19, -0.05),
      new THREE.Vector2(0.145, 0.14), // waist
      new THREE.Vector2(0.185, 0.36), // ribcage
      new THREE.Vector2(0.205, 0.52), // chest/bust
      new THREE.Vector2(0.185, 0.67), // upper chest
      new THREE.Vector2(0.075, 0.74), // collar base
      new THREE.Vector2(0.062, 0.87), // neck
      new THREE.Vector2(0.0, 0.89),
    ];
    const geo = new THREE.LatheGeometry(points, 48);
    // Flatten slightly front-to-back for human torso proportion
    geo.scale(1.06, 1.0, 0.74);
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <group>
      {/* Matte obsidian linen dressmaker torso */}
      <mesh geometry={bustGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#16161b"
          roughness={0.85}
          metalness={0.05}
          sheen={0.45}
          sheenColor="#3a332b"
          sheenRoughness={0.6}
        />
      </mesh>

      {/* Brushed brass neck finial cap */}
      <mesh position={[0, 0.905, 0]} castShadow>
        <cylinderGeometry args={[0.048, 0.064, 0.045, 32]} />
        <meshStandardMaterial color="#c9a96e" roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0.945, 0]} castShadow>
        <sphereGeometry args={[0.032, 24, 24]} />
        <meshStandardMaterial color="#d8bc84" roughness={0.22} metalness={0.92} />
      </mesh>

      {/* Subtle brass waist couture tape */}
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.07, 0.75, 1]}>
        <torusGeometry args={[0.147, 0.0035, 12, 64]} />
        <meshStandardMaterial color="#c9a96e" roughness={0.3} metalness={0.85} />
      </mesh>

      {showPedestal && (
        <group>
          {/* Slender brushed brass pole */}
          <mesh position={[0, -0.78, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.022, 0.9, 24]} />
            <meshStandardMaterial color="#b8975d" roughness={0.32} metalness={0.88} />
          </mesh>

          {/* Heavy obsidian & gold base disc */}
          <mesh position={[0, -1.21, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[0.32, 0.35, 0.04, 48]} />
            <meshStandardMaterial color="#101014" roughness={0.4} metalness={0.4} />
          </mesh>
          <mesh position={[0, -1.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.325, 0.005, 12, 64]} />
            <meshStandardMaterial color="#c9a96e" roughness={0.25} metalness={0.9} />
          </mesh>
        </group>
      )}
    </group>
  );
}
