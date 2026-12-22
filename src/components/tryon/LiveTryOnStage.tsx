import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import * as THREE from 'three';
import { COLLECTION, SIZE_SCALE_MAP } from '../../data/collection';
import { useStore } from '../../store/useStore';
import { applyCustomColorToFabric, GarmentMesh } from '../canvas/GarmentSwitcher';
import { CustomGlbModel } from '../canvas/CustomGlbModel';
import { lerpAngle, normalizedToWorld, type PoseTransform } from '../../utils/poseSmoother';

const TRYON_CAMERA_Z = 3.2;
const TRYON_CAMERA_FOV = 40;
const WORLD_VIEW_HEIGHT = 2 * TRYON_CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(TRYON_CAMERA_FOV / 2));

interface OverlayMeshProps {
  poseRef: React.MutableRefObject<PoseTransform>;
}

function TryOnGarment3D({ poseRef }: OverlayMeshProps) {
  const selectedGarmentId = useStore((s) => s.selectedGarmentId);
  const selectedFabricByGarment = useStore((s) => s.selectedFabricByGarment);
  const customColorByGarment = useStore((s) => s.customColorByGarment);
  const selectedSize = useStore((s) => s.selectedSize);
  const calibration = useStore((s) => s.tryOnCalibration);
  const useCustomGlb = useStore((s) => s.useCustomGlb);
  const customGlbUrl = useStore((s) => s.customGlbUrl);

  const garment = useMemo(
    () => COLLECTION.find((g) => g.id === selectedGarmentId) ?? COLLECTION[0],
    [selectedGarmentId],
  );
  const fabric = useMemo(() => {
    const fId = selectedFabricByGarment[garment.id];
    const preset = garment.fabrics.find((f) => f.id === fId) ?? garment.fabrics[0];
    return applyCustomColorToFabric(preset, customColorByGarment[garment.id]);
  }, [garment, selectedFabricByGarment, customColorByGarment]);

  const groupRef = useRef<THREE.Group>(null);
  const smoothed = useRef({
    x: 0,
    y: 0.12,
    scale: 1.0,
    roll: 0,
    yaw: 0,
  });

  const sizeScale = SIZE_SCALE_MAP[selectedSize];

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const pose = poseRef.current;
    const alpha = Math.min(1, delta * 11);

    const targetX = (pose.detected ? pose.x : 0) + calibration.offsetX;
    const targetY = (pose.detected ? pose.y : 0.16) + calibration.offsetY;
    const targetScale =
      (pose.detected ? pose.scale : 1.05) * calibration.scaleMultiplier;
    const targetRoll = (pose.detected ? pose.roll : 0) + calibration.shoulderTilt;
    const targetYaw = pose.detected ? pose.yaw : 0;

    smoothed.current.x = THREE.MathUtils.lerp(smoothed.current.x, targetX, alpha);
    smoothed.current.y = THREE.MathUtils.lerp(smoothed.current.y, targetY, alpha);
    smoothed.current.scale = THREE.MathUtils.lerp(smoothed.current.scale, targetScale, alpha);
    smoothed.current.roll = lerpAngle(smoothed.current.roll, targetRoll, alpha);
    smoothed.current.yaw = lerpAngle(smoothed.current.yaw, targetYaw, alpha);

    groupRef.current.position.set(smoothed.current.x, smoothed.current.y, 0);
    groupRef.current.rotation.set(0, smoothed.current.yaw, smoothed.current.roll);
    groupRef.current.scale.set(
      smoothed.current.scale * sizeScale.xz,
      smoothed.current.scale * sizeScale.y,
      smoothed.current.scale * sizeScale.xz,
    );
  });

  return (
    <group ref={groupRef}>
      {/* Offset model so its shoulder line sits at the tracked shoulder midpoint */}
      <group position={[0, -0.66, 0]}>
        {useCustomGlb && customGlbUrl ? (
          <CustomGlbModel url={customGlbUrl} targetHeight={1.45} />
        ) : (
          <GarmentMesh garmentId={garment.id} fabric={fabric} />
        )}
      </group>
    </group>
  );
}

function WebGLBridge({
  glCanvasRef,
}: {
  glCanvasRef: React.MutableRefObject<HTMLCanvasElement | null>;
}) {
  const { gl } = useThree();
  useEffect(() => {
    glCanvasRef.current = gl.domElement;
  }, [gl, glCanvasRef]);
  return null;
}

export function LiveTryOnStage() {
  const tryOnSource = useStore((s) => s.tryOnSource);
  const setTryOnSource = useStore((s) => s.setTryOnSource);
  const selectedGarmentId = useStore((s) => s.selectedGarmentId);
  const uploadedPhotoUrl = useStore((s) => s.uploadedPhotoUrl);
  const setUploadedPhotoUrl = useStore((s) => s.setUploadedPhotoUrl);
  const snapshotRequestCount = useStore((s) => s.snapshotRequestCount);

  const garment = useMemo(
    () => COLLECTION.find((g) => g.id === selectedGarmentId) ?? COLLECTION[0],
    [selectedGarmentId],
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const landmarkerRef = useRef<PoseLandmarker | null>(null);
  const rafRef = useRef<number>(0);

  const poseRef = useRef<PoseTransform>({
    x: 0,
    y: 0.16,
    scale: 1.0,
    roll: 0,
    yaw: 0,
    detected: false,
    confidence: 0,
  });

  const [trackerStatus, setTrackerStatus] = useState<
    'loading-ai' | 'requesting-camera' | 'tracking' | 'no-pose' | 'camera-denied' | 'photo-ready'
  >('loading-ai');
  const [statusMessage, setStatusMessage] = useState('Initializing Atelier Pose AI...');

  // Initialize MediaPipe PoseLandmarker once
  useEffect(() => {
    let cancelled = false;
    let instance: PoseLandmarker | null = null;

    async function initPose() {
      try {
        setTrackerStatus('loading-ai');
        setStatusMessage('Loading local Pose AI engine...');
        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        instance = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/models/pose_landmarker_lite.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.45,
          minPosePresenceConfidence: 0.45,
          minTrackingConfidence: 0.45,
        });

        if (cancelled) {
          instance.close();
          return;
        }
        landmarkerRef.current = instance;
        setStatusMessage(
          tryOnSource === 'webcam'
            ? 'Pose AI ready — activating camera...'
            : 'Pose AI ready — upload a portrait to fit.',
        );
      } catch (err) {
        console.error('MediaPipe init failed:', err);
        if (!cancelled) {
          setTrackerStatus('no-pose');
          setStatusMessage(
            'Pose AI unavailable — manual garment alignment active.',
          );
        }
      }
    }

    initPose();

    return () => {
      cancelled = true;
      if (instance) {
        instance.close();
      }
      landmarkerRef.current = null;
    };
  }, []);

  // Compute pose transform from MediaPipe landmarks
  const applyLandmarks = (
    landmarks: { x: number; y: number; z: number; visibility?: number }[],
    mediaW: number,
    mediaH: number,
    mirrored: boolean,
  ) => {
    const container = containerRef.current;
    if (!container) return;
    const viewW = container.clientWidth || 1;
    const viewH = container.clientHeight || 1;

    const lShoulder = landmarks[11];
    const rShoulder = landmarks[12];
    if (!lShoulder || !rShoulder) {
      poseRef.current.detected = false;
      return;
    }

    const vis = Math.min(lShoulder.visibility ?? 1, rShoulder.visibility ?? 1);
    if (vis < 0.35) {
      poseRef.current.detected = false;
      return;
    }

    const wL = normalizedToWorld(
      lShoulder.x,
      lShoulder.y,
      mediaW,
      mediaH,
      viewW,
      viewH,
      WORLD_VIEW_HEIGHT,
      mirrored,
    );
    const wR = normalizedToWorld(
      rShoulder.x,
      rShoulder.y,
      mediaW,
      mediaH,
      viewW,
      viewH,
      WORLD_VIEW_HEIGHT,
      mirrored,
    );

    const midX = (wL.x + wR.x) / 2;
    const midY = (wL.y + wR.y) / 2;
    const dx = wR.x - wL.x;
    const dy = wR.y - wL.y;
    const shoulderSpan = Math.hypot(dx, dy);

    // Ensure roll stays upright regardless of left/right mirror order
    let roll = Math.atan2(dy, dx);
    if (roll > Math.PI / 2) roll -= Math.PI;
    if (roll < -Math.PI / 2) roll += Math.PI;

    const zDiff = (rShoulder.z - lShoulder.z) * (mirrored ? -1 : 1);
    const yaw = THREE.MathUtils.clamp(zDiff * 1.6, -0.55, 0.55);

    const scale =
      (shoulderSpan / garment.tryOn.shoulderSpanMeters) * garment.tryOn.baseScale;

    poseRef.current = {
      x: midX,
      y: midY,
      scale: THREE.MathUtils.clamp(scale, 0.45, 2.8),
      roll,
      yaw,
      detected: true,
      confidence: vis,
    };
  };

  // Start / manage webcam tracking loop
  useEffect(() => {
    if (tryOnSource !== 'webcam') return;

    let active = true;
    let stream: MediaStream | null = null;
    let lastVideoTime = -1;

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setTrackerStatus('camera-denied');
        setStatusMessage('Camera API unavailable in this browser. Switch to Photo Try-On.');
        return;
      }

      try {
        setTrackerStatus('requesting-camera');
        setStatusMessage('Requesting camera permission...');
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
          setTrackerStatus('no-pose');
          setStatusMessage('Step into frame — tracking shoulders & posture');
          tick();
        }
      } catch (err) {
        console.warn('Camera permission / stream error:', err);
        if (active) {
          setTrackerStatus('camera-denied');
          setStatusMessage(
            'Camera access blocked or unavailable — use Photo Try-On or grant access.',
          );
        }
      }
    }

    const tick = () => {
      if (!active) return;
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;

      if (video && landmarker && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        const result = landmarker.detectForVideo(video, performance.now());
        if (result.landmarks && result.landmarks.length > 0) {
          applyLandmarks(
            result.landmarks[0],
            video.videoWidth,
            video.videoHeight,
            true,
          );
          if (poseRef.current.detected) {
            setTrackerStatus('tracking');
            setStatusMessage('Live Body Fit Locked · 60fps');
          } else {
            setTrackerStatus('no-pose');
            setStatusMessage('Step slightly back so both shoulders are visible');
          }
        } else {
          poseRef.current.detected = false;
          setTrackerStatus('no-pose');
          setStatusMessage('Searching for upper-body silhouette...');
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    startCamera();

    return () => {
      active = false;
      cancelAnimationFrame(rafRef.current);
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [tryOnSource, garment.tryOn.baseScale, garment.tryOn.shoulderSpanMeters]);

  // Run static image detection when Photo Try-On is active
  const runPhotoPoseDetection = async () => {
    const img = imgRef.current;
    const landmarker = landmarkerRef.current;
    if (!img || !img.complete || img.naturalWidth === 0) return;

    if (!landmarker) {
      setTrackerStatus('photo-ready');
      setStatusMessage('Photo loaded — use Fine-Tune sliders to fit.');
      return;
    }

    try {
      await landmarker.setOptions({ runningMode: 'IMAGE' });
      const result = landmarker.detect(img);
      await landmarker.setOptions({ runningMode: 'VIDEO' });

      if (result.landmarks && result.landmarks.length > 0) {
        applyLandmarks(result.landmarks[0], img.naturalWidth, img.naturalHeight, false);
        setTrackerStatus('tracking');
        setStatusMessage('Portrait Silhouette Matched');
      } else {
        poseRef.current.detected = false;
        setTrackerStatus('photo-ready');
        setStatusMessage('No shoulders auto-detected — adjust manually below.');
      }
    } catch {
      poseRef.current.detected = false;
      setTrackerStatus('photo-ready');
      setStatusMessage('Photo loaded — adjust fit manually below.');
    }
  };

  // Capture composite PNG snapshot when requested
  useEffect(() => {
    if (snapshotRequestCount === 0) return;

    const container = containerRef.current;
    const glCanvas = glCanvasRef.current;
    if (!container || !glCanvas) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    const out = document.createElement('canvas');
    out.width = width * 2;
    out.height = height * 2;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.scale(2, 2);
    ctx.fillStyle = '#08080a';
    ctx.fillRect(0, 0, width, height);

    const drawCoveredMedia = (
      source: HTMLVideoElement | HTMLImageElement,
      srcW: number,
      srcH: number,
      mirror: boolean,
    ) => {
      if (!srcW || !srcH) return;
      const srcAspect = srcW / srcH;
      const dstAspect = width / height;
      let drawW = width;
      let drawH = height;
      let offsetX = 0;
      let offsetY = 0;

      if (srcAspect > dstAspect) {
        drawW = height * srcAspect;
        offsetX = (width - drawW) / 2;
      } else {
        drawH = width / srcAspect;
        offsetY = (height - drawH) / 2;
      }

      ctx.save();
      if (mirror) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(source, offsetX, offsetY, drawW, drawH);
      ctx.restore();
    };

    if (tryOnSource === 'webcam' && videoRef.current && videoRef.current.readyState >= 2) {
      drawCoveredMedia(
        videoRef.current,
        videoRef.current.videoWidth,
        videoRef.current.videoHeight,
        true,
      );
    } else if (tryOnSource === 'photo' && imgRef.current && imgRef.current.complete) {
      drawCoveredMedia(
        imgRef.current,
        imgRef.current.naturalWidth,
        imgRef.current.naturalHeight,
        false,
      );
    }

    ctx.drawImage(glCanvas, 0, 0, width, height);

    // Subtle NOVA editorial stamp
    ctx.fillStyle = 'rgba(201, 169, 110, 0.9)';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('NOVA  ·  LIVE ATELIER TRY-ON', 24, height - 24);

    const link = document.createElement('a');
    link.download = `nova-${garment.id}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  }, [snapshotRequestCount]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPhotoUrl(url);
    setTryOnSource('photo');
  };

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-[#08080a]">
      {/* Background Video (Webcam) or Uploaded Photo */}
      {tryOnSource === 'webcam' ? (
        <video
          ref={videoRef}
          playsInline
          muted
          className="absolute inset-0 h-full w-full -scale-x-100 object-cover opacity-95"
        />
      ) : uploadedPhotoUrl ? (
        <img
          ref={imgRef}
          src={uploadedPhotoUrl}
          alt="Uploaded portrait for virtual try-on"
          onLoad={runPhotoPoseDetection}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#18161b_0%,_#08080a_75%)] px-6 text-center">
          <div className="luxury-glass max-w-md rounded-2xl p-7">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#c9a96e]">
              Private Portrait Fitting
            </p>
            <h3 className="font-editorial mt-2 text-3xl text-[#f5f0e6]">
              Upload a Front-Facing Portrait
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#b9b1a4]">
              Our browser-side Pose AI detects your shoulder line and scales the 3D
              couture silhouette onto your photo locally—nothing leaves your device.
            </p>
            <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#c9a96e] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#08080a] transition hover:bg-[#dfc18c]">
              Select Portrait Photo
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}

      {/* Camera Denied Fallback Overlay */}
      {tryOnSource === 'webcam' && trackerStatus === 'camera-denied' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#08080a]/85 px-6 text-center backdrop-blur-md">
          <div className="luxury-glass max-w-md rounded-2xl p-7">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#c9a96e]">
              Camera Access Needed
            </p>
            <h3 className="font-editorial mt-2 text-2xl text-[#f5f0e6]">
              Enable Live Webcam or Use Photo Fitting
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#b9b1a4]">
              Your browser blocked or could not find a camera. You can still try on
              every 3D garment seamlessly by uploading a portrait photo.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <label className="cursor-pointer rounded-full bg-[#c9a96e] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#08080a] transition hover:bg-[#dfc18c]">
                Upload Portrait
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => setTryOnSource('photo')}
                className="rounded-full border border-white/15 px-5 py-2.5 text-xs uppercase tracking-[0.15em] text-[#e6dfd3] transition hover:border-[#c9a96e]/60"
              >
                Switch to Photo Mode
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Framing Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_52%,rgba(8,8,10,0.68)_100%)]" />

      {/* Transparent 3D AR Overlay Canvas */}
      <Canvas
        dpr={[1, 2]}
        camera={{
          position: [0, 0, TRYON_CAMERA_Z],
          fov: TRYON_CAMERA_FOV,
          near: 0.1,
          far: 30,
        }}
        gl={{
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        className="pointer-events-none !absolute inset-0 h-full w-full"
      >
        <WebGLBridge glCanvasRef={glCanvasRef} />
        <ambientLight intensity={0.65} color="#fff6ea" />
        <directionalLight position={[2, 3, 4]} intensity={2.6} color="#fff2dc" />
        <directionalLight position={[-3, 1, 2]} intensity={1.1} color="#b7c8eb" />

        <Environment resolution={128}>
          <Lightformer
            form="rect"
            intensity={2.4}
            position={[0, 4, 2]}
            scale={[8, 4, 1]}
            color="#fff6e6"
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            position={[-4, 0, 2]}
            rotation-y={Math.PI / 2}
            scale={[5, 4, 1]}
            color="#d8c39b"
          />
        </Environment>

        <Suspense fallback={null}>
          <TryOnGarment3D poseRef={poseRef} />
        </Suspense>
      </Canvas>

      {/* Live Tracking Status Pill */}
      <div className="pointer-events-none absolute top-20 left-1/2 z-20 -translate-x-1/2">
        <div className="luxury-glass flex items-center gap-2.5 rounded-full px-4 py-1.5 text-[11px] tracking-wide text-[#eae3d7]">
          <span
            className={`h-2 w-2 rounded-full ${
              trackerStatus === 'tracking'
                ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]'
                : trackerStatus === 'camera-denied'
                  ? 'bg-rose-400'
                  : 'bg-[#c9a96e] animate-pulse'
            }`}
          />
          <span>{statusMessage}</span>
        </div>
      </div>
    </div>
  );
}
