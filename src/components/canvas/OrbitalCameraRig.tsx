'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useOrbitalStore } from '@/store/useOrbitalStore';

const OVERVIEW_CAMERA_POS = new THREE.Vector3(0, 2.35, 6.25);

export function OrbitalCameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const activeNodeId = useOrbitalStore((s) => s.activeNodeId);
  const cameraTarget = useOrbitalStore((s) => s.cameraTarget);

  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));
  const desiredCamPos = useRef(OVERVIEW_CAMERA_POS.clone());
  const userDragging = useRef(false);

  useEffect(() => {
    desiredTarget.current.set(...cameraTarget);
    if (activeNodeId) {
      // Position camera at an ergonomic offset from the active orbital node
      const targetVec = new THREE.Vector3(...cameraTarget);
      const radialDir = targetVec.clone().setY(0).normalize();
      if (radialDir.lengthSq() < 0.001) radialDir.set(0, 0, 1);
      desiredCamPos.current
        .copy(targetVec)
        .addScaledVector(radialDir, 1.85)
        .add(new THREE.Vector3(0, 0.55, 0));
    } else {
      desiredCamPos.current.copy(OVERVIEW_CAMERA_POS);
    }
  }, [activeNodeId, cameraTarget]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const alpha = Math.min(1, delta * 4.2);

    if (activeNodeId) {
      // Continuously track live cameraTarget synchronized by the active OrbitalNode
      desiredTarget.current.set(...cameraTarget);
      controls.target.lerp(desiredTarget.current, alpha);

      if (!userDragging.current) {
        const targetVec = desiredTarget.current;
        const radialDir = targetVec.clone().setY(0).normalize();
        if (radialDir.lengthSq() < 0.001) radialDir.set(0, 0, 1);
        desiredCamPos.current
          .copy(targetVec)
          .addScaledVector(radialDir, 1.85)
          .add(new THREE.Vector3(0, 0.55, 0));
        camera.position.lerp(desiredCamPos.current, alpha * 0.75);
      }
    } else {
      controls.target.lerp(desiredTarget.current, alpha);
      if (!userDragging.current && camera.position.distanceTo(OVERVIEW_CAMERA_POS) > 0.05) {
        camera.position.lerp(OVERVIEW_CAMERA_POS, alpha * 0.65);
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
      maxDistance={9.5}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.62}
      onStart={() => {
        userDragging.current = true;
      }}
      onEnd={() => {
        userDragging.current = false;
      }}
    />
  );
}
