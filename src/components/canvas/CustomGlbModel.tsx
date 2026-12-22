import React, { Component, Suspense, useEffect, useMemo } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

interface ErrorBoundaryProps {
  resetKey: string;
  onError: (msg: string) => void;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class GlbErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    this.props.onError(
      error.message || 'Could not parse this .glb/.gltf file. Check that it is a valid glTF 2.0 binary.',
    );
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <Html center>
          <div className="luxury-glass w-64 rounded-xl p-4 text-center">
            <p className="text-[10px] uppercase tracking-[0.2em] text-rose-300">
              Model Load Error
            </p>
            <p className="mt-1 text-xs text-[#d8d0c3]">
              Unable to render this .glb model. Try exporting as binary glTF 2.0 (.glb).
            </p>
          </div>
        </Html>
      );
    }
    return this.props.children;
  }
}

function NormalizedGlbScene({
  url,
  tintHex,
  applyTint,
  targetHeight = 1.35,
}: {
  url: string;
  tintHex: string | null;
  applyTint: boolean;
  targetHeight?: number;
}) {
  const gltf = useGLTF(url);

  const normalizedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);

    // Compute bounds and scale uniformly to fit atelier pedestal / try-on frame
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetHeight / maxDim;

    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      -center.y * scale + 0.2,
      -center.z * scale,
    );

    clone.traverse((node) => {
      if ((node as THREE.Mesh).isMesh) {
        const mesh = node as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        if (applyTint && tintHex) {
          const mat = Array.isArray(mesh.material)
            ? mesh.material[0]?.clone()
            : mesh.material?.clone();
          if (mat && 'color' in mat) {
            (mat as THREE.MeshStandardMaterial).color = new THREE.Color(tintHex);
            mesh.material = mat;
          }
        }
      }
    });

    return clone;
  }, [gltf.scene, targetHeight, applyTint, tintHex]);

  useEffect(() => {
    return () => {
      // Clean up cloned materials on unmount/change
      normalizedScene.traverse((node) => {
        if ((node as THREE.Mesh).isMesh) {
          const mat = (node as THREE.Mesh).material;
          if (Array.isArray(mat)) {
            mat.forEach((m) => m.dispose());
          } else {
            mat?.dispose();
          }
        }
      });
    };
  }, [normalizedScene]);

  return <primitive object={normalizedScene} />;
}

export function CustomGlbModel({
  url,
  targetHeight = 1.35,
}: {
  url: string;
  targetHeight?: number;
}) {
  const customColor = useStore((s) => s.customColorByGarment['custom-glb'] ?? null);
  const tintCustomGlb = useStore((s) => s.tintCustomGlb);
  const setCustomGlbError = useStore((s) => s.setCustomGlbError);

  return (
    <GlbErrorBoundary resetKey={url} onError={setCustomGlbError}>
      <Suspense
        fallback={
          <Html center>
            <div className="luxury-glass rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-[#e6d3b3]">
              Loading Custom .GLB Model...
            </div>
          </Html>
        }
      >
        <NormalizedGlbScene
          url={url}
          tintHex={customColor}
          applyTint={tintCustomGlb}
          targetHeight={targetHeight}
        />
      </Suspense>
    </GlbErrorBoundary>
  );
}
