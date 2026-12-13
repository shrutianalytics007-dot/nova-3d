import { useMemo } from 'react';
import * as THREE from 'three';
import type { FabricPreset } from '../../../data/collection';
import { getFabricTextures } from '../../../utils/fabricTextures';

export function useGarmentMaterialProps(fabric: FabricPreset) {
  return useMemo(() => {
    const { bumpMap, roughnessMap } = getFabricTextures(fabric.weave);
    const bumpScale =
      fabric.weave === 'sequin'
        ? 0.014
        : fabric.weave === 'wool'
          ? 0.008
          : fabric.weave === 'velvet'
            ? 0.006
            : 0.003;

    return {
      color: fabric.color,
      sheen: fabric.sheen,
      sheenRoughness: fabric.sheenRoughness,
      sheenColor: fabric.sheenColor,
      roughness: fabric.roughness,
      metalness: fabric.metalness,
      clearcoat: fabric.clearcoat,
      iridescence: fabric.iridescence,
      bumpMap,
      roughnessMap,
      bumpScale,
      side: THREE.DoubleSide as THREE.Side,
    };
  }, [fabric]);
}
