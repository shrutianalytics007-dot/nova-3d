import { useMemo } from 'react';
import * as THREE from 'three';
import type { FabricPreset } from '../../../data/collection';
import { useGarmentMaterialProps } from './useGarmentMaterialProps';

interface Props {
  fabric: FabricPreset;
}

export function NocturneTuxedo({ fabric }: Props) {
  const matProps = useGarmentMaterialProps(fabric);

  const { torsoGeo, lapelLeftGeo, lapelRightGeo, sleeveLeftGeo, sleeveRightGeo } = useMemo(() => {
    // Contoured double-breasted evening jacket body
    const pts = [
      new THREE.Vector2(0.245, -0.34), // lower hem
      new THREE.Vector2(0.23, -0.15),
      new THREE.Vector2(0.175, 0.13), // nipped tailored waist
      new THREE.Vector2(0.21, 0.38),
      new THREE.Vector2(0.235, 0.56), // structured chest
      new THREE.Vector2(0.23, 0.69), // shoulder line
      new THREE.Vector2(0.095, 0.74), // collar opening
    ];
    const torso = new THREE.LatheGeometry(pts, 48, Math.PI * 0.11, Math.PI * 1.78);
    torso.scale(1.09, 1.0, 0.79);
    torso.computeVertexNormals();

    // Peaked satin lapel shape (extruded delicately)
    const lapelShape = new THREE.Shape();
    lapelShape.moveTo(0, 0);
    lapelShape.lineTo(0.075, 0.24);
    lapelShape.lineTo(0.14, 0.42);
    lapelShape.lineTo(0.105, 0.465);
    lapelShape.lineTo(0.045, 0.415);
    lapelShape.lineTo(0.072, 0.495);
    lapelShape.lineTo(0.015, 0.53);
    lapelShape.lineTo(-0.025, 0.27);
    lapelShape.closePath();

    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 3,
    };

    const lapelR = new THREE.ExtrudeGeometry(lapelShape, extrudeOpts);
    const lapelL = lapelR.clone();
    lapelL.scale(-1, 1, 1);

    // Sculpted sleeves following slight natural elbow bend
    const makeSleeve = (sign: number) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 0.22, 0.66, -0.01),
        new THREE.Vector3(sign * 0.30, 0.46, 0.01),
        new THREE.Vector3(sign * 0.33, 0.23, 0.05),
        new THREE.Vector3(sign * 0.35, 0.01, 0.09),
      ]);
      const geo = new THREE.TubeGeometry(curve, 32, 0.072, 24, false);
      // Taper gently toward wrist
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const t = THREE.MathUtils.clamp((0.66 - y) / 0.65, 0, 1);
        const cx = sign * (0.22 + t * 0.13);
        const cz = -0.01 + t * 0.10;
        const taper = 1 - t * 0.26;
        pos.setX(i, cx + (pos.getX(i) - cx) * taper);
        pos.setZ(i, cz + (pos.getZ(i) - cz) * taper);
      }
      geo.computeVertexNormals();
      return geo;
    };

    return {
      torsoGeo: torso,
      lapelLeftGeo: lapelL,
      lapelRightGeo: lapelR,
      sleeveLeftGeo: makeSleeve(-1),
      sleeveRightGeo: makeSleeve(1),
    };
  }, []);

  return (
    <group>
      {/* Main tailored jacket body */}
      <mesh geometry={torsoGeo} castShadow receiveShadow>
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Left & Right Sleeves */}
      <mesh geometry={sleeveLeftGeo} castShadow receiveShadow>
        <meshPhysicalMaterial {...matProps} />
      </mesh>
      <mesh geometry={sleeveRightGeo} castShadow receiveShadow>
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Roped shoulder pads */}
      {[-1, 1].map((sign) => (
        <mesh
          key={sign}
          position={[sign * 0.235, 0.675, -0.005]}
          rotation={[0, 0, sign * -0.22]}
          scale={[1.15, 0.65, 1.05]}
          castShadow
        >
          <sphereGeometry args={[0.072, 24, 24]} />
          <meshPhysicalMaterial {...matProps} />
        </mesh>
      ))}

      {/* Satin-faced peaked lapels */}
      <mesh
        geometry={lapelRightGeo}
        position={[0.018, 0.19, 0.165]}
        rotation={[-0.14, 0.22, 0.05]}
        castShadow
      >
        <meshPhysicalMaterial
          color={fabric.accentColor}
          roughness={0.22}
          metalness={0.14}
          clearcoat={0.55}
          sheen={0.9}
          sheenColor={fabric.sheenColor}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh
        geometry={lapelLeftGeo}
        position={[-0.018, 0.19, 0.165]}
        rotation={[-0.14, -0.22, -0.05]}
        castShadow
      >
        <meshPhysicalMaterial
          color={fabric.accentColor}
          roughness={0.22}
          metalness={0.14}
          clearcoat={0.55}
          sheen={0.9}
          sheenColor={fabric.sheenColor}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Double-breasted brushed gold buttons */}
      {[
        [-0.062, 0.21, 0.168],
        [0.062, 0.21, 0.168],
        [-0.068, 0.05, 0.175],
        [0.068, 0.05, 0.175],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.008, 24]} />
          <meshStandardMaterial color="#d4b475" roughness={0.22} metalness={0.92} />
        </mesh>
      ))}

      {/* Satin pocket welts */}
      {[-1, 1].map((sign) => (
        <mesh
          key={sign}
          position={[sign * 0.145, -0.04, 0.178]}
          rotation={[0.05, sign * 0.35, 0]}
          castShadow
        >
          <boxGeometry args={[0.088, 0.014, 0.01]} />
          <meshPhysicalMaterial
            color={fabric.accentColor}
            roughness={0.22}
            clearcoat={0.5}
            metalness={0.12}
          />
        </mesh>
      ))}
    </group>
  );
}
