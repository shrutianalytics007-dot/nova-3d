export interface PoseTransform {
  x: number;
  y: number;
  scale: number;
  roll: number;
  yaw: number;
  detected: boolean;
  confidence: number;
}

/**
 * Maps normalized MediaPipe image coordinates into Three.js world space at z = 0,
 * accounting for CSS object-cover cropping and horizontal mirroring.
 */
export function normalizedToWorld(
  nx: number,
  ny: number,
  mediaWidth: number,
  mediaHeight: number,
  viewWidth: number,
  viewHeight: number,
  worldViewHeight: number,
  mirrored: boolean,
): { x: number; y: number } {
  const mx = mirrored ? 1 - nx : nx;
  const mediaAspect = mediaWidth / Math.max(1, mediaHeight);
  const viewAspect = viewWidth / Math.max(1, viewHeight);
  const worldViewWidth = worldViewHeight * viewAspect;

  let scaleX = 1;
  let scaleY = 1;
  if (mediaAspect > viewAspect) {
    scaleX = mediaAspect / viewAspect;
  } else {
    scaleY = viewAspect / mediaAspect;
  }

  const vx = (mx - 0.5) * scaleX + 0.5;
  const vy = (ny - 0.5) * scaleY + 0.5;

  return {
    x: (vx - 0.5) * worldViewWidth,
    y: (0.5 - vy) * worldViewHeight,
  };
}

export function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = target - current;
  while (diff < -Math.PI) diff += Math.PI * 2;
  while (diff > Math.PI) diff -= Math.PI * 2;
  return current + diff * alpha;
}
