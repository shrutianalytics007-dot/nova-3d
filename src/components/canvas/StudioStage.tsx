import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  Sparkles,
} from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { CameraRig } from './CameraRig';
import { GarmentSwitcher } from './GarmentSwitcher';

export function StudioStage() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 0.55, 3.6], fov: 36, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        preserveDrawingBuffer: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      className="h-full w-full"
    >
      <color attach="background" args={['#08080a']} />
      <fog attach="fog" args={['#08080a', 5.5, 14]} />

      {/* Sculpted Editorial Three-Point Runway Lighting */}
      <ambientLight intensity={0.28} color="#f3eadb" />
      <spotLight
        position={[2.8, 3.8, 3.2]}
        angle={0.42}
        penumbra={0.85}
        intensity={48}
        color="#fff4e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
      />
      <spotLight
        position={[-3.2, 2.6, -2.2]}
        angle={0.5}
        penumbra={1}
        intensity={26}
        color="#b8c8e8"
      />
      <pointLight position={[0, 1.4, -2.5]} intensity={14} color="#c9a96e" />

      {/* Procedural Studio HDRI Reflections (No external HDR fetch required) */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={2.8}
            position={[0, 5, -2]}
            scale={[10, 4, 1]}
            color="#fff6e6"
          />
          <Lightformer
            form="rect"
            intensity={1.9}
            position={[-5, 1, 2]}
            rotation-y={Math.PI / 2}
            scale={[6, 4, 1]}
            color="#d8c39b"
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            position={[5, 1, 2]}
            rotation-y={-Math.PI / 2}
            scale={[6, 4, 1]}
            color="#a7b8d9"
          />
          <Lightformer
            form="ring"
            intensity={1.2}
            position={[0, 0.5, -5]}
            scale={[5, 5, 1]}
            color="#c9a96e"
          />
        </group>
      </Environment>

      <Suspense fallback={null}>
        <group position={[0, -0.05, 0]}>
          <GarmentSwitcher showMannequin={true} showHotspots={true} />

          {/* Runway Pedestal Platform */}
          <mesh position={[0, -1.26, 0]} receiveShadow>
            <cylinderGeometry args={[1.55, 1.65, 0.06, 64]} />
            <meshStandardMaterial color="#0e0e13" roughness={0.35} metalness={0.55} />
          </mesh>
          <mesh position={[0, -1.228, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.55, 0.005, 12, 96]} />
            <meshStandardMaterial color="#c9a96e" roughness={0.25} metalness={0.9} />
          </mesh>

          <ContactShadows
            position={[0, -1.225, 0]}
            opacity={0.75}
            scale={5.5}
            blur={2.2}
            far={2.5}
            color="#000000"
          />
        </group>

        {/* Subtle golden evening atmosphere motes */}
        <Sparkles
          count={38}
          scale={[3.8, 3.2, 3.8]}
          size={1.2}
          speed={0.22}
          opacity={0.38}
          color="#dfc18c"
        />
      </Suspense>

      <CameraRig />

      <EffectComposer>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.86}
          luminanceSmoothing={0.25}
          intensity={0.42}
        />
        <Vignette eskil={false} offset={0.22} darkness={0.58} />
      </EffectComposer>
    </Canvas>
  );
}
