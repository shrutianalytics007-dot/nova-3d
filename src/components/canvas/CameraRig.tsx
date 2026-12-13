import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { CAMERA_PRESETS } from '../../data/collection';
import { useStore } from '../../store/useStore';

export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const cameraPreset = useStore((s) => s.cameraPreset);
  const autoRotate = useStore((s) => s.autoRotate);

  const isTransitioning = useRef(false);
  const targetPos = useRef(new THREE.Vector3(0, 0.55, 3.6));
  const targetLookAt = useRef(new THREE.Vector3(0, 0.2, 0));

  useEffect(() => {
    const preset = CAMERA_PRESETS.find((p) => p.id === cameraPreset) ?? CAMERA_PRESETS[0];
    targetPos.current.set(...preset.position);
    targetLookAt.current.set(...preset.target);
    isTransitioning.current = true;
  }, [cameraPreset]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioning.current) {
      const alpha = Math.min(1, delta * 4.5);
      camera.position.lerp(targetPos.current, alpha);
      controls.target.lerp(targetLookAt.current, alpha);

      if (
        camera.position.distanceTo(targetPos.current) < 0.015 &&
        controls.target.distanceTo(targetLookAt.current) < 0.015
      ) {
        isTransitioning.current = false;
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      minDistance={1.15}
      maxDistance={5.2}
      minPolarAngle={Math.PI * 0.2}
      maxPolarAngle={Math.PI * 0.56}
      autoRotate={autoRotate}
      autoRotateSpeed={0.85}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
