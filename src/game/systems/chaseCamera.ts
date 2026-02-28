import type { CameraState, Vec3Tuple } from '../types';
import { clamp, damp } from '../utils/math';

export interface PointerLookDelta {
  x: number;
  y: number;
  zoom: number;
  orbiting: boolean;
}

export interface ChaseCameraTarget {
  position: Vec3Tuple;
  heading: number;
}

const dampTuple = (
  current: Vec3Tuple,
  target: Vec3Tuple,
  lambda: number,
  dt: number,
): Vec3Tuple => [
  damp(current[0], target[0], lambda, dt),
  damp(current[1], target[1], lambda, dt),
  damp(current[2], target[2], lambda, dt),
];

export const updateChaseCamera = (
  dt: number,
  target: ChaseCameraTarget,
  previous: CameraState,
  lookDelta: PointerLookDelta,
): CameraState => {
  const yawInputScale = 0.004;
  const pitchInputScale = 0.003;
  const zoomScale = 0.07;

  const desiredYawOffset = previous.yaw - lookDelta.x * yawInputScale;
  const desiredPitch = clamp(
    previous.pitch - lookDelta.y * pitchInputScale,
    previous.minPitch,
    previous.maxPitch,
  );
  const desiredDistance = clamp(
    previous.distance + lookDelta.zoom * zoomScale,
    previous.minDistance,
    previous.maxDistance,
  );

  const yaw = lookDelta.orbiting ? desiredYawOffset : damp(desiredYawOffset, 0, 1.5, dt);
  const pitch = lookDelta.orbiting ? desiredPitch : damp(desiredPitch, 0.1, 0.85, dt);
  const distance = damp(previous.distance, desiredDistance, 8, dt);

  const worldYaw = target.heading + Math.PI + yaw;
  const cosPitch = Math.cos(pitch);

  const desiredPosition: Vec3Tuple = [
    target.position[0] + Math.sin(worldYaw) * distance * cosPitch,
    target.position[1] + Math.sin(pitch) * distance + 4,
    target.position[2] + Math.cos(worldYaw) * distance * cosPitch,
  ];

  const desiredTarget: Vec3Tuple = [
    target.position[0],
    target.position[1] + 1.8,
    target.position[2],
  ];

  return {
    ...previous,
    yaw,
    pitch,
    distance,
    position: dampTuple(previous.position, desiredPosition, previous.smoothFactor, dt),
    target: dampTuple(previous.target, desiredTarget, previous.smoothFactor + 2, dt),
  };
};
