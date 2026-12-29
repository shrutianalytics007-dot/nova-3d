'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitalNodeSpec } from '@/data/orbitalNodes';
import { useOrbitalStore } from '@/store/useOrbitalStore';
import { getFabricTextures } from '@/utils/fabricTextures';

interface OrbitalNodeProps {
  node: OrbitalNodeSpec;
}

export function OrbitalNode({ node }: OrbitalNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(node.orbit.phase);

  const activeNodeId = useOrbitalStore((s) => s.activeNodeId);
  const hoveredNodeId = useOrbitalStore((s) => s.hoveredNodeId);
  const orbitalSpeed = useOrbitalStore((s) => s.orbitalSpeed);
  const selectedVariantByProduct = useOrbitalStore((s) => s.selectedVariantByProduct);
  const setHoveredNode = useOrbitalStore((s) => s.setHoveredNode);
  const selectNode = useOrbitalStore((s) => s.selectNode);
  const setCameraTarget = useOrbitalStore((s) => s.setCameraTarget);

  const isActive = activeNodeId === node.id;
  const isHovered = hoveredNodeId === node.id;

  const activeVariant = useMemo(() => {
    const vId = selectedVariantByProduct[node.id];
    return node.variants.find((v) => v.id === vId) ?? node.variants[0];
  }, [node.id, node.variants, selectedVariantByProduct]);

  const textures = useMemo(
    () => getFabricTextures(node.telemetry.weave),
    [node.telemetry.weave],
  );

  useFrame((_, delta) => {
    // Pause or slow orbital drift when a node is actively inspected
    const effectiveSpeed = activeNodeId ? orbitalSpeed * 0.08 : orbitalSpeed;
    angleRef.current += delta * node.orbit.speed * effectiveSpeed;

    const r = node.orbit.radius;
    const x = Math.cos(angleRef.current) * r;
    const z = Math.sin(angleRef.current) * r;
    const y = Math.sin(angleRef.current + node.orbit.phase) * r * node.orbit.inclination;

    if (groupRef.current) {
      groupRef.current.position.set(x, y, z);
      const targetScale = isActive ? 1.24 : isHovered ? 1.12 : 1.0;
      groupRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        Math.min(1, delta * 8),
      );
    }

    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y += delta * 0.45;
      coreMeshRef.current.rotation.x = Math.sin(angleRef.current) * 0.12;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.35;
    }

    if (isActive) {
      setCameraTarget([x, y, z]);
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    const pos = groupRef.current?.position;
    selectNode(node.id, pos ? [pos.x, pos.y, pos.z] : [0, 0, 0]);
  };

  return (
    <group>
      {/* Orbital Trajectory Path */}
      <mesh rotation={[Math.PI / 2, node.orbit.inclination * 0.45, 0]}>
        <torusGeometry args={[node.orbit.radius, 0.004, 8, 128]} />
        <meshBasicMaterial
          color={isActive ? '#c9a96e' : '#3a3b42'}
          transparent
          opacity={isActive ? 0.85 : 0.35}
        />
      </mesh>

      {/* Kinetic Orbital Node */}
      <group
        ref={groupRef}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredNode(node.id);
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
          setHoveredNode(null);
        }}
      >
        {/* Sculpted Textile Specimen Core */}
        <mesh ref={coreMeshRef} castShadow receiveShadow>
          <icosahedronGeometry args={[0.28, 3]} />
          <meshPhysicalMaterial
            color={activeVariant.colorHex}
            roughness={node.telemetry.weave === 'silk' ? 0.25 : 0.65}
            metalness={node.telemetry.weave === 'sequin' ? 0.65 : 0.08}
            sheen={0.95}
            sheenColor="#d8bc84"
            sheenRoughness={0.3}
            clearcoat={node.telemetry.weave === 'silk' ? 0.4 : 0.1}
            bumpMap={textures.bumpMap}
            roughnessMap={textures.roughnessMap}
            bumpScale={0.01}
          />
        </mesh>

        {/* Precision Gimbal Telemetry Ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.3, 0]}>
          <torusGeometry args={[0.42, 0.007, 12, 64]} />
          <meshStandardMaterial
            color={isActive || isHovered ? '#e8d2a6' : '#8a7754'}
            roughness={0.25}
            metalness={0.9}
          />
        </mesh>

        {/* Minimal Floating Telemetry Tag */}
        <Html position={[0, 0.54, 0]} center distanceFactor={6.2} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={handleClick}
            className={`pointer-events-auto flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wider whitespace-nowrap transition-all ${
              isActive
                ? 'border-[#c9a96e] bg-[#c9a96e] text-[#060709] shadow-[0_0_24px_rgba(201,169,110,0.45)]'
                : isHovered
                  ? 'border-[#c9a96e]/80 bg-[#0d0e13]/90 text-[#f4f0e8]'
                  : 'border-white/15 bg-[#0a0b0f]/75 text-[#c8c2b8]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? 'bg-[#060709]' : 'bg-[#c9a96e]'
              }`}
            />
            <span>{node.sku}</span>
            <span className="opacity-70">·</span>
            <span>{node.telemetry.fabricWeight}</span>
          </button>
        </Html>
      </group>
    </group>
  );
}
