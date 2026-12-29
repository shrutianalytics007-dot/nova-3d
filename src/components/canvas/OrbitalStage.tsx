'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Grid, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useOrbitalStore } from '@/store/useOrbitalStore';
import { OrbitalCameraRig } from './OrbitalCameraRig';
import { OrbitalNode } from './OrbitalNode';

function TelemetryCoreAnchor() {
  return (
    <group>
      {/* Central Precision Gyroscope Core */}
      <mesh>
        <octahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial
          color="#c9a96e"
          roughness={0.22}
          metalness={0.92}
          wireframe
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.52, 0.004, 12, 64]} />
        <meshStandardMaterial color="#595043" roughness={0.4} metalness={0.8} />
      </mesh>
    </group>
  );
}

export function OrbitalStage() {
  const nodes = useOrbitalStore((s) => s.nodes);
  const activeNodeId = useOrbitalStore((s) => s.activeNodeId);
  const closeInspector = useOrbitalStore((s) => s.closeInspector);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 2.35, 6.25], fov: 38, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onPointerMissed={() => {
        if (activeNodeId) closeInspector();
      }}
      className="h-full w-full"
    >
      <color attach="background" args={['#060709']} />
      <fog attach="fog" args={['#060709', 6.5, 16.5]} />

      {/* Heritage Salon Chiaroscuro Lighting */}
      <ambientLight intensity={0.26} color="#f4efe6" />
      <spotLight
        position={[3.8, 5.8, 4.2]}
        angle={0.42}
        penumbra={0.9}
        intensity={68}
        color="#fff1d6"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight
        position={[-4.2, 2.8, -3.5]}
        angle={0.55}
        penumbra={1}
        intensity={24}
        color="#9db4d9"
      />
      <pointLight position={[0, -0.4, 0]} intensity={14} color="#c9a96e" />

      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0.8]}>
          <Lightformer
            form="rect"
            intensity={2.6}
            position={[0, 5, -2]}
            scale={[10, 4, 1]}
            color="#fff6e6"
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            position={[-5, 1, 2]}
            rotation-y={Math.PI / 2}
            scale={[6, 4, 1]}
            color="#d8c39b"
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            position={[5, 1, 2]}
            rotation-y={-Math.PI / 2}
            scale={[6, 4, 1]}
            color="#98aecf"
          />
        </group>
      </Environment>

      <Suspense fallback={null}>
        <TelemetryCoreAnchor />
        {nodes.map((node) => (
          <OrbitalNode key={node.id} node={node} />
        ))}

        {/* Subtle Atmospheric Gold-Leaf Motes */}
        <Sparkles
          count={44}
          scale={[8, 4.5, 8]}
          size={1.3}
          speed={0.18}
          opacity={0.32}
          color="#dfc18c"
        />

        {/* Precision Engineering Coordinate Floor */}
        <Grid
          position={[0, -1.55, 0]}
          args={[18, 18]}
          cellSize={0.6}
          cellThickness={0.5}
          cellColor="#1c1e26"
          sectionSize={3}
          sectionThickness={1}
          sectionColor="#332e24"
          fadeDistance={14}
          fadeStrength={1.5}
        />
      </Suspense>

      <OrbitalCameraRig />
    </Canvas>
  );
}
