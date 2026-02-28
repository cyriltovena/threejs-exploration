import { Billboard, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BufferGeometry,
  ClampToEdgeWrapping,
  Color,
  DoubleSide,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  LinearFilter,
  Mesh,
  Object3D,
  SRGBColorSpace,
  Texture,
  Vector3,
  type PointLight,
} from 'three';
import { useGameStore } from '../state/useGameStore';

interface RainDrop {
  x: number;
  y: number;
  z: number;
  speed: number;
  drift: number;
}

interface CloudPuff {
  offset: [number, number, number];
  size: number;
  opacity: number;
  rotation: number;
  textureIndex: number;
}

interface CloudCluster {
  position: [number, number, number];
  scale: number;
  puffs: CloudPuff[];
  drift: [number, number];
  swayAmplitude: number;
  swaySpeed: number;
  seed: number;
}

interface LightningState {
  cooldown: number;
  flashTime: number;
  flashDuration: number;
  strength: number;
  x: number;
  z: number;
  yTop: number;
  yBottom: number;
  yaw: number;
  tilt: number;
  endX: number;
  endZ: number;
  branchYawA: number;
  branchYawB: number;
  branchScaleA: number;
  branchScaleB: number;
  branchOffsetA: number;
  branchOffsetB: number;
  seed: number;
}

const MAX_RAIN_DROPS = 2400;
const RAIN_RADIUS = 125;
const RAIN_MIN_Y = 14;
const RAIN_MAX_Y = 76;
const CLOUD_CLUSTER_COUNT = 72;
const CLOUD_MIN_RADIUS = 180;
const CLOUD_MAX_RADIUS = 760;
const CLOUD_MIN_HEIGHT = 66;
const CLOUD_MAX_HEIGHT = 196;

const CLOUD_TEXTURE_PATHS: string[] = [
  '/assets/textures/clouds/FX_CloudAlpha01.png',
  '/assets/textures/clouds/FX_CloudAlpha02.png',
  '/assets/textures/clouds/FX_CloudAlpha03.png',
  '/assets/textures/clouds/FX_CloudAlpha04.png',
  '/assets/textures/clouds/FX_CloudAlpha05.png',
  '/assets/textures/clouds/FX_CloudAlpha06.png',
  '/assets/textures/clouds/FX_CloudAlpha07.png',
  '/assets/textures/clouds/FX_CloudAlpha08.png',
  '/assets/textures/clouds/FX_CloudAlpha09.png',
  '/assets/textures/clouds/FX_CloudAlpha10.png',
] as const;

const randomRange = (min: number, max: number): number => min + Math.random() * (max - min);
const randomInt = (min: number, max: number): number => Math.floor(randomRange(min, max + 1));

const configureCloudTexture = (texture: Texture): Texture => {
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
};

const createRainDrop = (): RainDrop => ({
  x: randomRange(-RAIN_RADIUS, RAIN_RADIUS),
  y: randomRange(RAIN_MIN_Y, RAIN_MAX_Y),
  z: randomRange(-RAIN_RADIUS, RAIN_RADIUS),
  speed: randomRange(26, 56),
  drift: randomRange(-1, 1),
});

const createCloudCluster = (): CloudCluster => {
  const angle = randomRange(0, Math.PI * 2);
  const distance = randomRange(CLOUD_MIN_RADIUS, CLOUD_MAX_RADIUS);
  const puffCount = randomInt(12, 22);
  const textureOffset = randomInt(0, CLOUD_TEXTURE_PATHS.length - 1);
  const puffs: CloudPuff[] = Array.from({ length: puffCount }, (_, puffIndex) => {
    const ring = Math.pow(Math.random(), 0.5) * randomRange(28, 132);
    const ringAngle = randomRange(0, Math.PI * 2);
    const ringWeight = Math.max(0, 1 - ring / 132);
    const lift = randomRange(-16, 26) + ringWeight * ringWeight * randomRange(8, 34);
    return {
      offset: [
        Math.cos(ringAngle) * ring * randomRange(0.84, 1.18),
        lift,
        Math.sin(ringAngle) * ring * randomRange(0.84, 1.18),
      ],
      size: randomRange(42, 138) * (puffIndex === 0 ? 1.55 : 1) * (0.82 + ringWeight * 0.5),
      opacity: randomRange(0.38, 0.98),
      rotation: randomRange(0, Math.PI * 2),
      textureIndex:
        (textureOffset + puffIndex + randomInt(0, 2)) % CLOUD_TEXTURE_PATHS.length,
    };
  });

  return {
    position: [
      Math.cos(angle) * distance,
      randomRange(CLOUD_MIN_HEIGHT, CLOUD_MAX_HEIGHT),
      Math.sin(angle) * distance,
    ],
    scale: randomRange(0.92, 1.95),
    puffs,
    drift: [randomRange(-3.4, 3.4), randomRange(-3.4, 3.4)],
    swayAmplitude: randomRange(2.2, 11.5),
    swaySpeed: randomRange(0.07, 0.24),
    seed: randomRange(0, 1000),
  };
};

const createBoltPoints = (
  start: Vector3,
  end: Vector3,
  segmentCount: number,
  jitter: number,
  time: number,
  seed: number,
): Vector3[] => {
  const direction = new Vector3().subVectors(end, start);
  const length = direction.length();
  if (length < 0.0001) {
    return [start.clone(), end.clone()];
  }

  direction.divideScalar(length);
  const basisA = new Vector3(direction.z, 0, -direction.x);
  if (basisA.lengthSq() < 0.0001) {
    basisA.set(1, 0, 0);
  }
  basisA.normalize();
  const basisB = new Vector3().crossVectors(direction, basisA).normalize();

  const points: Vector3[] = [];
  for (let index = 0; index <= segmentCount; index += 1) {
    const t = index / segmentCount;
    const point = new Vector3().lerpVectors(start, end, t);
    const envelope = Math.sin(Math.PI * t) * (1 - t * 0.25);
    const offsetA = Math.sin(t * 14 + time * 58 + seed * 11.3) * jitter * envelope;
    const offsetB = Math.cos(t * 17 - time * 52 + seed * 7.1) * jitter * envelope;
    point.addScaledVector(basisA, offsetA);
    point.addScaledVector(basisB, offsetB);
    points.push(point);
  }

  return points;
};

const createSegmentPoints = (points: Vector3[]): Vector3[] => {
  if (points.length < 2) {
    return points;
  }

  const segmentPoints: Vector3[] = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    segmentPoints.push(points[index], points[index + 1]);
  }
  return segmentPoints;
};

export const Weather = () => {
  const rainMeshRef = useRef<InstancedMesh>(null);
  const cloudGroupRef = useRef<Object3D>(null);
  const cloudClusterRefs = useRef<Array<Object3D | null>>([]);
  const lightningLightRef = useRef<PointLight>(null);
  const lightningGlowRef = useRef<Mesh>(null);
  const lightningMainRef = useRef<LineSegments>(null);
  const lightningBranchARef = useRef<LineSegments>(null);
  const lightningBranchBRef = useRef<LineSegments>(null);
  const lightningMainMaterialRef = useRef<LineBasicMaterial>(null);
  const lightningBranchAMaterialRef = useRef<LineBasicMaterial>(null);
  const lightningBranchBMaterialRef = useRef<LineBasicMaterial>(null);
  const boatPosition = useGameStore((state) => state.boat.position);
  const rainIntensity = useGameStore((state) => state.rainIntensity);
  const rainSpeedScale = useGameStore((state) => state.rainSpeedScale);
  const cloudCoverage = useGameStore((state) => state.cloudCoverage);
  const cloudSizeScale = useGameStore((state) => state.cloudSizeScale);
  const cloudDarkness = useGameStore((state) => state.cloudDarkness);
  const cloudOpacityScale = useGameStore((state) => state.cloudOpacityScale);
  const cloudBrightness = useGameStore((state) => state.cloudBrightness);
  const rawCloudTextures = useTexture(CLOUD_TEXTURE_PATHS) as Texture[];
  const rainDropsRef = useRef<RainDrop[]>(
    Array.from({ length: MAX_RAIN_DROPS }, () => createRainDrop()),
  );
  const cloudTimeRef = useRef(0);
  const cloudClusters = useMemo(
    () => Array.from({ length: CLOUD_CLUSTER_COUNT }, () => createCloudCluster()),
    [],
  );
  const cloudTextures = useMemo(
    () => rawCloudTextures.map((texture) => configureCloudTexture(texture)),
    [rawCloudTextures],
  );
  const dummy = useMemo(() => new Object3D(), []);
  const lightningState = useRef<LightningState>({
    cooldown: randomRange(1.2, 3.6),
    flashTime: 0,
    flashDuration: 0,
    strength: 0,
    x: 0,
    z: 0,
    yTop: 100,
    yBottom: 14,
    yaw: 0,
    tilt: 0,
    endX: 0,
    endZ: 0,
    branchYawA: 0,
    branchYawB: 0,
    branchScaleA: 0.46,
    branchScaleB: 0.5,
    branchOffsetA: 0.36,
    branchOffsetB: 0.55,
    seed: randomRange(0, 1000),
  });
  const coverageLevel = Math.min(1, cloudCoverage / 2.5);
  const coverageOverdrive = Math.max(0, cloudCoverage - 1);
  const rainLevel = Math.min(1, rainIntensity / 10);
  const cloudColor = useMemo(() => {
    const color = new Color();
    const lightness =
      (0.68 - cloudDarkness * 0.5 - rainLevel * 0.14 - coverageLevel * 0.08) * cloudBrightness;
    color.setHSL(0.57, 0.1, Math.min(0.72, Math.max(0.2, lightness)));
    return color;
  }, [cloudBrightness, cloudDarkness, coverageLevel, rainLevel]);
  const cloudEmissive = useMemo(() => {
    const color = new Color();
    color.setHSL(0.61, 0.2, 0.08 + rainLevel * 0.02 + coverageLevel * 0.06);
    return color;
  }, [coverageLevel, rainLevel]);
  const cloudOpacity = Math.min(
    0.88,
    (0.03 + coverageLevel * 0.38 + coverageOverdrive * 0.07) * cloudOpacityScale,
  );
  const activeCloudCount = Math.max(
    3,
    Math.min(
      CLOUD_CLUSTER_COUNT,
      Math.round(
        3 +
          coverageLevel * CLOUD_CLUSTER_COUNT * 0.42 +
          coverageOverdrive * CLOUD_CLUSTER_COUNT * 0.16,
      ),
    ),
  );

  useFrame((_, dt) => {
    const rainMesh = rainMeshRef.current;
    const centerX = boatPosition[0];
    const centerZ = boatPosition[2];
    cloudTimeRef.current += dt;

    if (rainMesh) {
      const rainPresence = Math.min(1, rainIntensity / 0.4);
      const activeDropRatio =
        rainPresence *
        Math.min(1, 0.12 + rainLevel * 0.68 + coverageLevel * 0.18 + coverageOverdrive * 0.12);
      const activeDrops = Math.round(MAX_RAIN_DROPS * activeDropRatio);
      const rainSpeedFactor = 0.62 + Math.pow(rainSpeedScale, 0.76) * 0.58;
      const windX =
        (3.8 + coverageLevel * 6.8 + coverageOverdrive * 2.6) * (0.52 + rainSpeedFactor * 0.42);
      const windZ =
        (-1.8 - cloudDarkness * 2.5 - coverageLevel * 2.1) * (0.5 + rainSpeedFactor * 0.4);
      const rainDrops = rainDropsRef.current;

      rainMesh.count = activeDrops;
      for (let index = 0; index < activeDrops; index += 1) {
        const drop = rainDrops[index];
        drop.y -= drop.speed * (0.44 + rainSpeedFactor * 0.52) * dt;
        drop.x += (windX + drop.drift * 2.6) * dt;
        drop.z += (windZ + drop.drift * 1.3) * dt;

        if (
          drop.y < -2 ||
          drop.x < -RAIN_RADIUS ||
          drop.x > RAIN_RADIUS ||
          drop.z < -RAIN_RADIUS ||
          drop.z > RAIN_RADIUS
        ) {
          drop.x = randomRange(-RAIN_RADIUS, RAIN_RADIUS);
          drop.z = randomRange(-RAIN_RADIUS, RAIN_RADIUS);
          drop.y = randomRange(RAIN_MIN_Y, RAIN_MAX_Y);
        }

        dummy.position.set(centerX + drop.x, drop.y, centerZ + drop.z);
        dummy.rotation.set(-0.24 - coverageLevel * 0.26 - coverageOverdrive * 0.06, 0, 0.04);
        dummy.scale.set(1, 0.9 + rainLevel * 0.86 + coverageOverdrive * 0.18, 1);
        dummy.updateMatrix();
        rainMesh.setMatrixAt(index, dummy.matrix);
      }
      rainMesh.instanceMatrix.needsUpdate = true;
    }

    if (cloudGroupRef.current) {
      const driftTime = cloudTimeRef.current * (0.54 + Math.pow(rainSpeedScale, 0.65) * 0.24);
      cloudGroupRef.current.position.set(boatPosition[0] * 0.22, 0, boatPosition[2] * 0.2);
      cloudGroupRef.current.rotation.y += dt * (0.0032 + Math.pow(rainSpeedScale, 0.65) * 0.0015);
      for (let clusterIndex = 0; clusterIndex < activeCloudCount; clusterIndex += 1) {
        const cluster = cloudClusters[clusterIndex];
        const clusterRef = cloudClusterRefs.current[clusterIndex];
        if (!clusterRef) {
          continue;
        }
        const swayX =
          Math.sin(driftTime * cluster.swaySpeed + cluster.seed * 0.01) * cluster.swayAmplitude;
        const swayZ =
          Math.cos(driftTime * cluster.swaySpeed * 0.88 + cluster.seed * 0.013) *
          cluster.swayAmplitude *
          0.72;
        clusterRef.position.set(
          cluster.position[0] + cluster.drift[0] * driftTime + swayX,
          cluster.position[1],
          cluster.position[2] + cluster.drift[1] * driftTime + swayZ,
        );
      }
    }

    const lightning = lightningState.current;
    const canFlash = rainIntensity > 0.25 && coverageLevel > 0.2;
    if (canFlash) {
      lightning.cooldown -=
        dt *
        (0.72 +
          rainLevel * 1.3 +
          coverageLevel * 0.42 +
          coverageOverdrive * 0.24 +
          cloudDarkness * 0.35);
      if (lightning.cooldown <= 0) {
        lightning.flashDuration = randomRange(0.1, 0.28);
        lightning.flashTime = lightning.flashDuration;
        lightning.strength = randomRange(20, 42) * (0.66 + rainLevel * 1.2 + coverageLevel * 0.32);
        lightning.x = centerX + randomRange(-190, 190);
        lightning.z = centerZ + randomRange(-190, 190);
        lightning.yTop = randomRange(104, 168);
        lightning.yBottom = randomRange(8, 24);
        lightning.yaw = randomRange(0, Math.PI * 2);
        lightning.tilt = randomRange(-0.24, 0.24);
        lightning.endX = lightning.x + randomRange(-22, 22);
        lightning.endZ = lightning.z + randomRange(-22, 22);
        lightning.branchYawA = randomRange(-1.5, -0.2);
        lightning.branchYawB = randomRange(0.2, 1.5);
        lightning.branchScaleA = randomRange(0.2, 0.48);
        lightning.branchScaleB = randomRange(0.24, 0.54);
        lightning.branchOffsetA = randomRange(0.26, 0.52);
        lightning.branchOffsetB = randomRange(0.4, 0.76);
        lightning.seed = randomRange(0, 9999);
        lightning.cooldown = randomRange(0.42, 2.5) * (1.08 - rainLevel * 0.26);
      }
    }

    const lightningLight = lightningLightRef.current;
    const lightningGlow = lightningGlowRef.current;
    const lightningMain = lightningMainRef.current;
    const lightningBranchA = lightningBranchARef.current;
    const lightningBranchB = lightningBranchBRef.current;
    if (
      lightning.flashTime > 0 &&
      lightningLight &&
      lightningGlow &&
      lightningMain &&
      lightningBranchA &&
      lightningBranchB
    ) {
      lightning.flashTime -= dt;
      const normalizedLife = Math.max(
        0,
        lightning.flashTime / Math.max(0.0001, lightning.flashDuration),
      );
      const flicker = 0.68 + Math.random() * 0.45;
      const flashEnvelope = Math.pow(normalizedLife, 0.33);
      lightningLight.intensity = lightning.strength * flashEnvelope * flicker;
      lightningLight.position.set(lightning.x, lightning.yTop, lightning.z);

      lightningGlow.visible = true;
      lightningGlow.position.set(lightning.x, lightning.yTop - 4, lightning.z);
      lightningGlow.scale.setScalar(8 + flashEnvelope * 12);
      const glowMaterial = lightningGlow.material;
      if ('opacity' in glowMaterial && typeof glowMaterial.opacity === 'number') {
        glowMaterial.opacity = 0.2 + flashEnvelope * 0.45;
      }

      const lightningStart = new Vector3(lightning.x, lightning.yTop, lightning.z);
      const lightningEnd = new Vector3(lightning.endX, lightning.yBottom, lightning.endZ);

      const jitter = (1.2 + rainLevel * 3 + coverageOverdrive * 0.8) * (0.4 + flashEnvelope * 0.9);
      const mainPoints = createBoltPoints(
        lightningStart,
        lightningEnd,
        11,
        jitter,
        cloudTimeRef.current,
        lightning.seed,
      );
      const mainGeometry = lightningMain.geometry as BufferGeometry;
      mainGeometry.setFromPoints(createSegmentPoints(mainPoints));
      mainGeometry.computeBoundingSphere();
      lightningMain.visible = true;

      const branchMagnitude = lightningStart.distanceTo(lightningEnd);
      const branchStart = new Vector3().lerpVectors(
        lightningStart,
        lightningEnd,
        lightning.branchOffsetA,
      );
      const branchEnd = new Vector3()
        .set(
          Math.cos(lightning.yaw + lightning.branchYawA),
          -1,
          Math.sin(lightning.yaw + lightning.branchYawA),
        )
        .multiplyScalar(branchMagnitude * lightning.branchScaleA)
        .add(branchStart);
      const branchAY = Math.max(lightning.yBottom + 4, branchEnd.y);
      branchEnd.set(branchEnd.x, branchAY, branchEnd.z);
      const branchAPoints = createBoltPoints(
        branchStart,
        branchEnd,
        7,
        jitter * 0.7,
        cloudTimeRef.current * 1.1,
        lightning.seed + 37,
      );
      const branchAGeometry = lightningBranchA.geometry as BufferGeometry;
      branchAGeometry.setFromPoints(createSegmentPoints(branchAPoints));
      branchAGeometry.computeBoundingSphere();
      lightningBranchA.visible = normalizedLife > 0.12;

      const branchStartB = new Vector3().lerpVectors(
        lightningStart,
        lightningEnd,
        lightning.branchOffsetB,
      );
      const branchEndB = new Vector3()
        .set(
          Math.cos(lightning.yaw + lightning.branchYawB),
          -1,
          Math.sin(lightning.yaw + lightning.branchYawB),
        )
        .multiplyScalar(branchMagnitude * lightning.branchScaleB)
        .add(branchStartB);
      const branchBY = Math.max(lightning.yBottom + 4, branchEndB.y);
      branchEndB.set(branchEndB.x, branchBY, branchEndB.z);
      const branchBPoints = createBoltPoints(
        branchStartB,
        branchEndB,
        8,
        jitter * 0.72,
        cloudTimeRef.current * 1.16,
        lightning.seed + 73,
      );
      const branchBGeometry = lightningBranchB.geometry as BufferGeometry;
      branchBGeometry.setFromPoints(createSegmentPoints(branchBPoints));
      branchBGeometry.computeBoundingSphere();
      lightningBranchB.visible = normalizedLife > 0.08;

      if (lightningMainMaterialRef.current) {
        lightningMainMaterialRef.current.opacity = 0.45 + flashEnvelope * 0.5;
      }
      if (lightningBranchAMaterialRef.current) {
        lightningBranchAMaterialRef.current.opacity = 0.22 + flashEnvelope * 0.34;
      }
      if (lightningBranchBMaterialRef.current) {
        lightningBranchBMaterialRef.current.opacity = 0.24 + flashEnvelope * 0.36;
      }
    } else if (
      lightningLight &&
      lightningGlow &&
      lightningMain &&
      lightningBranchA &&
      lightningBranchB
    ) {
      lightningLight.intensity = 0;
      lightningGlow.visible = false;
      lightningMain.visible = false;
      lightningBranchA.visible = false;
      lightningBranchB.visible = false;
    }
  });

  return (
    <group>
      <instancedMesh ref={rainMeshRef} args={[undefined, undefined, MAX_RAIN_DROPS]}>
        <cylinderGeometry args={[0.008, 0.008, 0.64, 4]} />
        <meshBasicMaterial
          color="#cbe6ff"
          transparent
          opacity={Math.min(0.72, 0.06 + rainLevel * 0.54 + coverageOverdrive * 0.08)}
          depthWrite={false}
        />
      </instancedMesh>

      <pointLight ref={lightningLightRef} color="#e8f8ff" intensity={0} distance={480} decay={2} />
      <mesh ref={lightningGlowRef} visible={false}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshBasicMaterial
          color="#eaf6ff"
          transparent
          opacity={0.35}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <lineSegments ref={lightningMainRef} visible={false}>
        <bufferGeometry />
        <lineBasicMaterial
          ref={lightningMainMaterialRef}
          color="#f5fbff"
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </lineSegments>
      <lineSegments ref={lightningBranchARef} visible={false}>
        <bufferGeometry />
        <lineBasicMaterial
          ref={lightningBranchAMaterialRef}
          color="#dcefff"
          transparent
          opacity={0.56}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </lineSegments>
      <lineSegments ref={lightningBranchBRef} visible={false}>
        <bufferGeometry />
        <lineBasicMaterial
          ref={lightningBranchBMaterialRef}
          color="#dff3ff"
          transparent
          opacity={0.56}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </lineSegments>

      <group ref={cloudGroupRef}>
        {cloudClusters.slice(0, activeCloudCount).map((cluster, clusterIndex) => (
          <group
            key={`cloud-cluster-${clusterIndex}`}
            ref={(node) => {
              cloudClusterRefs.current[clusterIndex] = node;
            }}
            position={cluster.position}
            scale={cluster.scale * cloudSizeScale}
          >
            {cluster.puffs.map((puff, puffIndex) => {
              const texture = cloudTextures[puff.textureIndex] ?? cloudTextures[0];
              return (
                <Billboard
                  key={`cloud-puff-${clusterIndex}-${puffIndex}`}
                  position={puff.offset}
                  lockX={false}
                  lockY={false}
                  lockZ={false}
                >
                  <mesh scale={[puff.size, puff.size * 0.66, 1]} rotation={[0, 0, puff.rotation]}>
                    <planeGeometry args={[1, 1]} />
                    <meshStandardMaterial
                      map={texture}
                      alphaMap={texture}
                      color={cloudColor}
                      emissive={cloudEmissive}
                      emissiveIntensity={0.07 + rainLevel * 0.14 + coverageOverdrive * 0.04}
                      transparent
                      opacity={cloudOpacity * puff.opacity}
                      alphaTest={0.05}
                      depthWrite={false}
                      depthTest
                      roughness={1}
                      metalness={0}
                      side={DoubleSide}
                    />
                  </mesh>
                </Billboard>
              );
            })}
          </group>
        ))}
      </group>
    </group>
  );
};
