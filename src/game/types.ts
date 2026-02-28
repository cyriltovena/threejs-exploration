export type Vec3Tuple = [number, number, number];
export type SeaState = 'calm' | 'normal' | 'storm';

export interface InputState {
  throttleForward: boolean;
  throttleReverse: boolean;
  steerLeft: boolean;
  steerRight: boolean;
  brake: boolean;
  boost: boolean;
  reset: boolean;
  orbiting: boolean;
  pointerDeltaX: number;
  pointerDeltaY: number;
  zoomDelta: number;
}

export interface BoatTuning {
  maxSpeed: number;
  forwardThrust: number;
  reverseThrust: number;
  steerTorque: number;
  lateralDrag: number;
  longitudinalDrag: number;
  angularDrag: number;
  buoyancyStiffness: number;
  buoyancyDamping: number;
  maxBuoyancyForce: number;
  maxSinkForce: number;
  waveAlignmentTorque: number;
  floatHeight: number;
}

export interface BoatState {
  position: Vec3Tuple;
  velocity: Vec3Tuple;
  speed: number;
  forwardSpeed: number;
  heading: number;
  waveHeight: number;
  wavePitch: number;
  waveRoll: number;
}

export interface CameraState {
  yaw: number;
  pitch: number;
  distance: number;
  minDistance: number;
  maxDistance: number;
  minPitch: number;
  maxPitch: number;
  smoothFactor: number;
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface OceanWaveParams {
  amplitude: number;
  wavelength: number;
  speed: number;
  steepness: number;
  direction: [number, number];
}

export interface OceanParams {
  baseHeight: number;
  choppiness: number;
  colorDeep: string;
  colorShallow: string;
  foamColor: string;
  horizonColor: string;
  fresnelPower: number;
  glintStrength: number;
  sunDirection: Vec3Tuple;
  waves: OceanWaveParams[];
}

export interface WorldBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  wallHeight: number;
}

export interface DebugFlags {
  showPhysics: boolean;
  showHud: boolean;
  wireframeWater: boolean;
  paused: boolean;
}

export interface GameConfig {
  worldBounds: WorldBounds;
  boatSpawn: Vec3Tuple;
  boatTuning: BoatTuning;
  camera: CameraState;
  ocean: OceanParams;
  debug: DebugFlags;
}
