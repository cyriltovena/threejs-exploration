import type { BoatState, GameConfig, InputState } from '../types';

export const DEFAULT_INPUT_STATE: InputState = {
  throttleForward: false,
  throttleReverse: false,
  steerLeft: false,
  steerRight: false,
  brake: false,
  boost: false,
  reset: false,
  orbiting: false,
  pointerDeltaX: 0,
  pointerDeltaY: 0,
  zoomDelta: 0,
};

export const DEFAULT_BOAT_STATE: BoatState = {
  position: [0, 1.8, 0],
  velocity: [0, 0, 0],
  speed: 0,
  forwardSpeed: 0,
  heading: 0,
  waveHeight: 0,
  wavePitch: 0,
  waveRoll: 0,
};

// Main configuration object — tweak values here to adjust gameplay feel.
export const GAME_CONFIG: GameConfig = {
  worldBounds: {
    minX: -220,
    maxX: 220,
    minZ: -220,
    maxZ: 220,
    wallHeight: 16,
  },
  boatSpawn: [0, 2.2, 0],
  boatTuning: {
    // Slightly increased top speed for a snappier feel (was 24).
    maxSpeed: 26,
    forwardThrust: 220,
    reverseThrust: 120,
    steerTorque: 95,
    lateralDrag: 38,
    longitudinalDrag: 7,
    angularDrag: 12,
    buoyancyStiffness: 70,
    buoyancyDamping: 66,
    maxBuoyancyForce: 140,
    maxSinkForce: 65,
    waveAlignmentTorque: 50,
    floatHeight: 1.35,
  },
  camera: {
    yaw: 0,
    pitch: 0.1,
    distance: 17,
    minDistance: 7,
    maxDistance: 28,
    minPitch: 0.1,
    maxPitch: 0.95,
    smoothFactor: 7,
    position: [0, 8, 18],
    target: [0, 2, 0],
  },
  ocean: {
    baseHeight: 0,
    choppiness: 0.62,
    colorDeep: '#041b2d',
    colorShallow: '#1d5f82',
    foamColor: '#9ec5d8',
    horizonColor: '#4f7fa4',
    fresnelPower: 5.15,
    glintStrength: 0.62,
    sunDirection: [0.28, 1, 0.18],
    waves: [
      { amplitude: 0.26, wavelength: 58, speed: 0.44, steepness: 0.1, direction: [1, 0.22] },
      { amplitude: 0.21, wavelength: 44, speed: 0.58, steepness: 0.13, direction: [-0.82, 0.57] },
      { amplitude: 0.16, wavelength: 33, speed: 0.74, steepness: 0.15, direction: [0.28, 0.96] },
      { amplitude: 0.12, wavelength: 24, speed: 0.96, steepness: 0.19, direction: [-0.94, -0.26] },
      { amplitude: 0.09, wavelength: 17, speed: 1.26, steepness: 0.22, direction: [0.79, -0.61] },
      { amplitude: 0.07, wavelength: 12, speed: 1.58, steepness: 0.26, direction: [-0.24, -0.97] },
      { amplitude: 0.05, wavelength: 8, speed: 1.95, steepness: 0.31, direction: [0.6, 0.8] },
      { amplitude: 0.03, wavelength: 5.2, speed: 2.45, steepness: 0.36, direction: [-0.86, 0.5] },
    ],
  },
  debug: {
    showPhysics: false,
    showHud: true,
    wireframeWater: false,
    paused: false,
  },
};
