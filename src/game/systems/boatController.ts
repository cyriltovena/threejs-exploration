import { Quaternion, Vector3 } from 'three';
import type { RapierRigidBody } from '@react-three/rapier';
import type { BoatState, BoatTuning, InputState, OceanParams, SeaState } from '../types';
import { clamp, damp, toHeadingRadians } from '../utils/math';
import { getOceanForBoat, SEA_STATE_PROFILES, type SeaTuning } from './seaState';
import { sampleWaveHeightAndNormalAtPoints } from './waves';

export const computeThrottleAxis = (
  input: Pick<InputState, 'throttleForward' | 'throttleReverse'>,
): number => {
  const forward = input.throttleForward ? 1 : 0;
  const reverse = input.throttleReverse ? 1 : 0;
  return forward - reverse;
};

export const computeSteeringAxis = (
  input: Pick<InputState, 'steerLeft' | 'steerRight'>,
): number => {
  const left = input.steerLeft ? 1 : 0;
  const right = input.steerRight ? 1 : 0;
  return right - left;
};

export const computeLongitudinalForce = (
  throttleAxis: number,
  forwardSpeed: number,
  tuning: BoatTuning,
): number => {
  if (Math.abs(throttleAxis) < 1e-4) {
    return 0;
  }

  const thrust =
    throttleAxis >= 0 ? tuning.forwardThrust * throttleAxis : tuning.reverseThrust * throttleAxis;
  const speedLimit = throttleAxis >= 0 ? tuning.maxSpeed : tuning.maxSpeed * 0.5;
  const speedRatio = clamp(Math.abs(forwardSpeed) / speedLimit, 0, 2);
  const saturation = speedRatio <= 1 ? 1 : clamp(1 - (speedRatio - 1), 0.1, 1);
  return thrust * saturation;
};

export const computeSteeringTorque = (
  steeringAxis: number,
  forwardSpeed: number,
  tuning: BoatTuning,
): number => {
  if (Math.abs(steeringAxis) < 1e-4) {
    return 0;
  }

  const speedRatio = clamp(Math.abs(forwardSpeed) / tuning.maxSpeed, 0, 1.35);
  const authority = 0.3 + speedRatio * 0.8;
  return steeringAxis * tuning.steerTorque * authority;
};

export const computeLateralDragForce = (lateralSpeed: number, tuning: BoatTuning): number =>
  -lateralSpeed * tuning.lateralDrag;

export const computeBuoyancyForce = (
  heightError: number,
  targetVerticalVelocity: number,
  currentVerticalVelocity: number,
  tuning: BoatTuning,
): number => {
  const springForce = heightError * tuning.buoyancyStiffness;
  const dampingForce = (targetVerticalVelocity - currentVerticalVelocity) * tuning.buoyancyDamping;
  let totalForce = springForce + dampingForce;

  if (heightError < 0 && totalForce < 0) {
    totalForce *= 0.35;
  }

  return clamp(totalForce, -tuning.maxSinkForce, tuning.maxBuoyancyForce);
};

export interface BoatControllerParams {
  body: RapierRigidBody;
  dt: number;
  elapsedTime: number;
  input: InputState;
  tuning: BoatTuning;
  ocean: OceanParams;
  seaState: SeaState;
  driveScale: number;
  waterMotionScale: number;
  seaTuning: SeaTuning;
}

const FORWARD = new Vector3();
const RIGHT = new Vector3();
const LINEAR_VELOCITY = new Vector3();
const QUATERNION = new Quaternion();
const SMOOTHED_WATER_HEIGHT = new WeakMap<RapierRigidBody, number>();
const FORWARD_SPEED_STATE = new WeakMap<RapierRigidBody, number>();
const LATERAL_SPEED_STATE = new WeakMap<RapierRigidBody, number>();
const YAW_RATE_STATE = new WeakMap<RapierRigidBody, number>();
const WAVE_VERTICAL_VELOCITY_STATE = new WeakMap<RapierRigidBody, number>();
const WAVE_PITCH_STATE = new WeakMap<RapierRigidBody, number>();
const WAVE_ROLL_STATE = new WeakMap<RapierRigidBody, number>();
const HULL_PROBE_FORWARD = 2.2;
const HULL_PROBE_SIDE = 0.9;

export const stepBoatController = ({
  body,
  dt,
  elapsedTime,
  input,
  tuning,
  ocean,
  seaState,
  driveScale,
  waterMotionScale,
  seaTuning,
}: BoatControllerParams): BoatState => {
  const translation = body.translation();
  const rotation = body.rotation();
  const linearVelocity = body.linvel();
  const angularVelocity = body.angvel();

  QUATERNION.set(rotation.x, rotation.y, rotation.z, rotation.w);

  FORWARD.set(0, 0, -1).applyQuaternion(QUATERNION);
  FORWARD.y = 0;
  if (FORWARD.lengthSq() < 1e-6) {
    FORWARD.set(0, 0, -1);
  }
  FORWARD.normalize();

  RIGHT.set(1, 0, 0).applyQuaternion(QUATERNION);
  RIGHT.y = 0;
  if (RIGHT.lengthSq() < 1e-6) {
    RIGHT.set(1, 0, 0);
  }
  RIGHT.normalize();

  LINEAR_VELOCITY.set(linearVelocity.x, linearVelocity.y, linearVelocity.z);

  const profile = SEA_STATE_PROFILES[seaState];
  const drive = clamp(driveScale, 0.1, 10);
  const waterMotion = clamp(waterMotionScale, 0.1, 10);
  const boatOcean = getOceanForBoat(ocean, seaState, waterMotion, seaTuning);
  const safeDt = Math.min(dt, 1 / 24);

  const throttleAxis = computeThrottleAxis(input);
  const steeringAxis = computeSteeringAxis(input);
  const currentForwardSpeed = LINEAR_VELOCITY.dot(FORWARD);
  const currentLateralSpeed = LINEAR_VELOCITY.dot(RIGHT);

  const waveSample = sampleWaveHeightAndNormalAtPoints(
    [
      { x: translation.x, z: translation.z, weight: 0.34 },
      {
        x: translation.x + FORWARD.x * HULL_PROBE_FORWARD,
        z: translation.z + FORWARD.z * HULL_PROBE_FORWARD,
        weight: 0.2,
      },
      {
        x: translation.x - FORWARD.x * HULL_PROBE_FORWARD,
        z: translation.z - FORWARD.z * HULL_PROBE_FORWARD,
        weight: 0.2,
      },
      {
        x: translation.x + RIGHT.x * HULL_PROBE_SIDE,
        z: translation.z + RIGHT.z * HULL_PROBE_SIDE,
        weight: 0.13,
      },
      {
        x: translation.x - RIGHT.x * HULL_PROBE_SIDE,
        z: translation.z - RIGHT.z * HULL_PROBE_SIDE,
        weight: 0.13,
      },
    ],
    elapsedTime,
    boatOcean,
  );

  const rawTargetHeight = waveSample.height + tuning.floatHeight;
  const previousTargetHeight = SMOOTHED_WATER_HEIGHT.get(body) ?? rawTargetHeight;
  const smoothedTargetHeight = damp(
    previousTargetHeight,
    rawTargetHeight,
    profile.boatFollowLambda * (0.95 + waterMotion * 0.2),
    safeDt,
  );
  SMOOTHED_WATER_HEIGHT.set(body, smoothedTargetHeight);
  const previousWaveVelocity =
    WAVE_VERTICAL_VELOCITY_STATE.get(body) ?? waveSample.verticalVelocity;
  const smoothedWaveVelocity = damp(previousWaveVelocity, waveSample.verticalVelocity, 3.4, safeDt);
  WAVE_VERTICAL_VELOCITY_STATE.set(body, smoothedWaveVelocity);

  const normalDotForward =
    waveSample.normal[0] * FORWARD.x +
    waveSample.normal[1] * FORWARD.y +
    waveSample.normal[2] * FORWARD.z;
  const normalDotRight =
    waveSample.normal[0] * RIGHT.x +
    waveSample.normal[1] * RIGHT.y +
    waveSample.normal[2] * RIGHT.z;
  const targetWavePitch = clamp(Math.asin(clamp(normalDotForward, -1, 1)) * 0.72, -0.36, 0.36);
  const targetWaveRoll = clamp(-Math.asin(clamp(normalDotRight, -1, 1)) * 0.85, -0.42, 0.42);
  const smoothedWavePitch = damp(
    WAVE_PITCH_STATE.get(body) ?? targetWavePitch,
    targetWavePitch,
    4.8,
    safeDt,
  );
  const smoothedWaveRoll = damp(
    WAVE_ROLL_STATE.get(body) ?? targetWaveRoll,
    targetWaveRoll,
    4.8,
    safeDt,
  );
  WAVE_PITCH_STATE.set(body, smoothedWavePitch);
  WAVE_ROLL_STATE.set(body, smoothedWaveRoll);

  let forwardSpeed = FORWARD_SPEED_STATE.get(body) ?? currentForwardSpeed;
  let lateralSpeed = LATERAL_SPEED_STATE.get(body) ?? currentLateralSpeed;
  let yawRate = YAW_RATE_STATE.get(body) ?? angularVelocity.y;

  const forwardAcceleration = tuning.forwardThrust * 0.028 * drive * (input.boost ? 1.32 : 1);
  const reverseAcceleration = tuning.reverseThrust * 0.022 * drive;
  const maxForwardSpeed = tuning.maxSpeed * (0.78 + drive * 0.56);
  const maxReverseSpeed = maxForwardSpeed * 0.5;

  if (throttleAxis > 0) {
    forwardSpeed += forwardAcceleration * safeDt;
  } else if (throttleAxis < 0) {
    forwardSpeed -= reverseAcceleration * safeDt;
  }

  const coastDamping = input.brake ? 8.2 : Math.abs(throttleAxis) > 1e-3 ? 0.26 : 0.62;
  forwardSpeed = damp(forwardSpeed, 0, coastDamping, safeDt);
  forwardSpeed = clamp(forwardSpeed, -maxReverseSpeed, maxForwardSpeed);

  const steerReferenceSpeed = Math.max(tuning.maxSpeed * 0.72, maxForwardSpeed * 0.62);
  const steerAuthority = clamp(Math.abs(forwardSpeed) / steerReferenceSpeed, 0, 1);
  const targetYawRate = steeringAxis * steerAuthority * profile.maxYawRate * (0.72 + drive * 0.18);
  const yawResponse = Math.abs(steeringAxis) > 1e-3 ? 8.8 : 5.4;
  yawRate = damp(yawRate, targetYawRate, yawResponse, safeDt);
  const maxYawRate = profile.maxYawRate * (0.82 + drive * 0.12);
  yawRate = clamp(yawRate, -maxYawRate, maxYawRate);

  const targetLateralSpeed = -yawRate * clamp(Math.abs(forwardSpeed) / 11.5, 0, 1) * 0.42;
  const lateralResponse = input.brake ? 12.5 : 9.4;
  lateralSpeed = damp(lateralSpeed, targetLateralSpeed, lateralResponse, safeDt);
  lateralSpeed = clamp(lateralSpeed, -1.8, 1.8);

  const nextLinearX = FORWARD.x * forwardSpeed + RIGHT.x * lateralSpeed;
  const nextLinearZ = FORWARD.z * forwardSpeed + RIGHT.z * lateralSpeed;

  body.setAngvel({ x: 0, y: yawRate, z: 0 }, true);
  body.setLinvel({ x: nextLinearX, y: 0, z: nextLinearZ }, true);

  const predictiveTargetHeight =
    smoothedTargetHeight + smoothedWaveVelocity * (0.028 + waterMotion * 0.012);
  const nextY = damp(
    translation.y,
    predictiveTargetHeight,
    profile.boatVerticalSnapLambda * (0.88 + waterMotion * 0.16),
    safeDt,
  );
  body.setTranslation({ x: translation.x, y: nextY, z: translation.z }, true);

  FORWARD_SPEED_STATE.set(body, forwardSpeed);
  LATERAL_SPEED_STATE.set(body, lateralSpeed);
  YAW_RATE_STATE.set(body, yawRate);

  const speed = Math.hypot(nextLinearX, nextLinearZ);
  return {
    position: [translation.x, nextY, translation.z],
    velocity: [nextLinearX, 0, nextLinearZ],
    speed,
    forwardSpeed,
    heading: toHeadingRadians(FORWARD.x, FORWARD.z),
    waveHeight: waveSample.height,
    wavePitch: smoothedWavePitch,
    waveRoll: smoothedWaveRoll,
  };
};
