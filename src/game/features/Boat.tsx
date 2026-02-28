import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import { Suspense, useCallback, useMemo, useRef } from 'react';
import { Box3, Vector3, type Group, type Mesh } from 'three';
import { GAME_CONFIG } from '../config/gameConfig';
import { useGameStore } from '../state/useGameStore';
import { stepBoatController } from '../systems/boatController';

const FISHING_BOAT_MODEL_PATH = '/assets/models/fishing-boat.glb';
const TARGET_BOAT_LENGTH = 5.8;
const VISUAL_BASE_Y_OFFSET = -1.08;

const resetBoatBody = (body: RapierRigidBody): void => {
  body.setTranslation(
    {
      x: GAME_CONFIG.boatSpawn[0],
      y: GAME_CONFIG.boatSpawn[1],
      z: GAME_CONFIG.boatSpawn[2],
    },
    true,
  );
  body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
  body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  body.setAngvel({ x: 0, y: 0, z: 0 }, true);
};

interface FishingBoatVisualProps {
  wavePitch: number;
  waveRoll: number;
}

const FishingBoatVisual = ({ wavePitch, waveRoll }: FishingBoatVisualProps) => {
  const { scene } = useGLTF(FISHING_BOAT_MODEL_PATH);
  const boatScene = useMemo((): Group => {
    const clone = scene.clone(true);
    const box = new Box3();
    const size = new Vector3();
    const center = new Vector3();

    clone.traverse((child) => {
      const mesh = child as Mesh;
      if (!mesh.isMesh) {
        return;
      }
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    });

    // Normalize vendor model transforms so the boat always fits our physics body.
    box.setFromObject(clone);
    box.getSize(size);
    box.getCenter(center);
    const dominantLength = Math.max(size.x, size.z, 1e-3);
    const uniformScale = TARGET_BOAT_LENGTH / dominantLength;

    clone.position.sub(center);
    clone.scale.setScalar(uniformScale);
    clone.updateMatrixWorld(true);

    box.setFromObject(clone);
    clone.position.y += -box.min.y;

    return clone;
  }, [scene]);

  return (
    <group position={[0, VISUAL_BASE_Y_OFFSET, 0.06]} rotation-x={wavePitch} rotation-z={waveRoll}>
      <group rotation={[0, Math.PI / 2, 0]}>
        <primitive object={boatScene} />
        <group position={[-0.85, 0.46, 0]}>
          <mesh castShadow receiveShadow position={[0, 0.04, 0.48]}>
            <boxGeometry args={[0.6, 0.34, 0.52]} />
            <meshStandardMaterial color="#815a3c" roughness={0.74} metalness={0.04} />
          </mesh>
          <mesh castShadow receiveShadow position={[0.05, 0.2, -0.34]} rotation={[0, 0, 0.2]}>
            <cylinderGeometry args={[0.11, 0.16, 0.95, 16]} />
            <meshStandardMaterial color="#2f5d72" roughness={0.5} metalness={0.25} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const BoatFallbackVisual = () => (
  <group position={[0, 0.02, 0]}>
    <mesh castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]} scale={[1.12, 1, 0.66]}>
      <capsuleGeometry args={[0.78, 4.85, 16, 26]} />
      <meshPhysicalMaterial
        color="#e8edf3"
        metalness={0.16}
        roughness={0.35}
        clearcoat={0.82}
        clearcoatRoughness={0.22}
      />
    </mesh>
    <mesh castShadow receiveShadow position={[0, 0.58, 0.76]}>
      <boxGeometry args={[1.2, 0.75, 1.42]} />
      <meshPhysicalMaterial color="#f4f8fb" roughness={0.42} clearcoat={0.28} />
    </mesh>
  </group>
);

useGLTF.preload(FISHING_BOAT_MODEL_PATH);

export const Boat = () => {
  const bodyRef = useRef<RapierRigidBody>(null);
  const setBoatState = useGameStore((state) => state.setBoatState);
  const wavePitch = useGameStore((state) => state.boat.wavePitch);
  const waveRoll = useGameStore((state) => state.boat.waveRoll);

  const syncBoat = useCallback(
    (elapsedTime: number, dt: number) => {
      const body = bodyRef.current;
      if (!body) {
        return;
      }

      const store = useGameStore.getState();

      if (store.consumeReset()) {
        resetBoatBody(body);
      }

      if (store.debug.paused) {
        return;
      }

      const nextBoat = stepBoatController({
        body,
        dt,
        elapsedTime,
        input: store.input,
        tuning: GAME_CONFIG.boatTuning,
        ocean: GAME_CONFIG.ocean,
        seaState: store.seaState,
        driveScale: store.driveScale,
        waterMotionScale: store.waterMotionScale,
        seaTuning: {
          amplitude: store.seaAmplitudeScale,
          speed: store.seaSpeedScale,
          choppiness: store.seaChoppinessScale,
          spread: store.seaSpreadScale,
          chaos: store.seaChaosScale,
        },
      });

      setBoatState(nextBoat);
    },
    [setBoatState],
  );

  useFrame((state, dt) => {
    syncBoat(state.clock.elapsedTime, dt);
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      canSleep={false}
      mass={2.3}
      linearDamping={0}
      angularDamping={0}
      gravityScale={0}
      enabledRotations={[false, true, false]}
      additionalSolverIterations={4}
      position={GAME_CONFIG.boatSpawn}
    >
      <CuboidCollider args={[1.28, 0.56, 2.95]} />
      <Suspense fallback={<BoatFallbackVisual />}>
        <FishingBoatVisual wavePitch={wavePitch} waveRoll={waveRoll} />
      </Suspense>
    </RigidBody>
  );
};
