import * as THREE from 'three';
import type { WeaveType } from '../data/collection';

interface TextureSet {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const cache = new Map<WeaveType, TextureSet>();

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, repeatX: number, repeatY: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function getFabricTextures(weave: WeaveType): TextureSet {
  const cached = cache.get(weave);
  if (cached) return cached;

  const size = 256;
  const [bumpCanvas, bCtx] = createCanvas(size);
  const [roughCanvas, rCtx] = createCanvas(size);

  if (weave === 'velvet') {
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#c8c8c8';
    rCtx.fillRect(0, 0, size, size);

    // Fine directional velvet pile micro-stipple
    for (let i = 0; i < 9000; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const px = Math.abs(x) * size;
      const py = Math.abs(y) * size;
      const shade = i % 2 === 0 ? 155 : 100;
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(px, py, 1.5, 2.4);

      const rShade = i % 3 === 0 ? 225 : 175;
      rCtx.fillStyle = `rgb(${rShade},${rShade},${rShade})`;
      rCtx.fillRect(px, py, 1.5, 2.4);
    }

    const set = {
      bumpMap: finalizeTexture(bumpCanvas, 10, 10),
      roughnessMap: finalizeTexture(roughCanvas, 10, 10),
    };
    cache.set(weave, set);
    return set;
  }

  if (weave === 'silk') {
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#555555';
    rCtx.fillRect(0, 0, size, size);

    // Fine diagonal satin twill threads
    for (let y = 0; y < size; y += 2) {
      bCtx.strokeStyle = y % 4 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)';
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(size, y + 24);
      bCtx.stroke();

      rCtx.strokeStyle = y % 4 === 0 ? 'rgba(95,95,95,0.4)' : 'rgba(40,40,40,0.4)';
      rCtx.beginPath();
      rCtx.moveTo(0, y);
      rCtx.lineTo(size, y + 24);
      rCtx.stroke();
    }

    const set = {
      bumpMap: finalizeTexture(bumpCanvas, 12, 12),
      roughnessMap: finalizeTexture(roughCanvas, 12, 12),
    };
    cache.set(weave, set);
    return set;
  }

  if (weave === 'wool') {
    bCtx.fillStyle = '#787878';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#b4b4b4';
    rCtx.fillRect(0, 0, size, size);

    // Tailored herringbone / barathea weave
    const step = 8;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const flip = ((x / step) % 2) === 0;
        bCtx.strokeStyle = flip ? 'rgba(220,220,220,0.28)' : 'rgba(40,40,40,0.28)';
        bCtx.lineWidth = 2;
        bCtx.beginPath();
        bCtx.moveTo(x, flip ? y : y + step);
        bCtx.lineTo(x + step, flip ? y + step : y);
        bCtx.stroke();
      }
    }

    const set = {
      bumpMap: finalizeTexture(bumpCanvas, 14, 14),
      roughnessMap: finalizeTexture(roughCanvas, 14, 14),
    };
    cache.set(weave, set);
    return set;
  }

  // 'sequin' — staggered micro-paillette grid
  bCtx.fillStyle = '#202020';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, size, size);

  const radius = 9;
  const dx = 18;
  const dy = 16;
  for (let row = -1; row <= size / dy + 1; row++) {
    for (let col = -1; col <= size / dx + 1; col++) {
      const cx = col * dx + (row % 2 === 0 ? 0 : dx / 2);
      const cy = row * dy;

      const grad = bCtx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, radius);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.72, '#9a9a9a');
      grad.addColorStop(1, '#262626');
      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      bCtx.fill();

      const rVal = ((row * 7 + col * 13) % 5) * 14 + 30;
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.beginPath();
      rCtx.arc(cx, cy, radius * 0.88, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  const set = {
    bumpMap: finalizeTexture(bumpCanvas, 6, 6),
    roughnessMap: finalizeTexture(roughCanvas, 6, 6),
  };
  cache.set(weave, set);
  return set;
}
