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
  const fabricZoomActive = useStore((s) => s.fabricZoomActive);
  const fabricZoomLevel = useStore((s) => s.fabricZoomLevel);

  const isTransitioning = useRef(false);
  const targetPos = useRef(new THREE.Vector3(0, 0.55, 3.6));
  const targetLookAt = useRef(new THREE.Vector3(0, 0.2, 0));

  useEffect(() => {
    const preset = CAMERA_PRESETS.find((p) => p.id === cameraPreset) ?? CAMERA_PRESETS[0];
    if (fabricZoomActive) {
      // Optical macro zoom moves progressively closer to chest/lapel textile
      const dist = THREE.MathUtils.lerp(1.55, 0.72, (fabricZoomLevel - 1) / 2.5);
      targetPos.current.set(-0.18, 0.62, dist);
      targetLookAt.current.set(0, 0.54, 0.08);
    } else {
      targetPos.current.set(...preset.position);
      targetLookAt.current.set(...preset.target);
    }
    isTransitioning.current = true;
  }, [cameraPreset, fabricZoomActive, fabricZoomLevel]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioning.current) {
      const alpha = Math.min(1, delta * 5.2);
      camera.position.lerp(targetPos.current, alpha);
      controls.target.lerp(targetLookAt.current, alpha);

      if (
        camera.position.distanceTo(targetPos.current) < 0.012 &&
        controls.target.distanceTo(targetLookAt.current) < 0.012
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
      minDistance={0.68}
      maxDistance={5.2}
      minPolarAngle={Math.PI * 0.16}
      maxPolarAngle={Math.PI * 0.58}
      autoRotate={autoRotate}
      autoRotateSpeed={0.85}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
