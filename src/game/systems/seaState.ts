import type { OceanParams, SeaState } from '../types';
import { clamp } from '../utils/math';

interface SeaStateProfile {
  label: string;
  amplitudeScale: number;
  choppinessScale: number;
  speedScale: number;
  boatMinWavelength: number;
  boatFollowLambda: number;
  boatVerticalSnapLambda: number;
  maxYawRate: number;
  visualWaveCount: number;
  visualSpread: number;
  clarity: number;
}

export interface SeaTuning {
  amplitude: number;
  speed: number;
  choppiness: number;
  spread: number;
  chaos: number;
}

export const DEFAULT_SEA_TUNING: SeaTuning = {
  amplitude: 1,
  speed: 1,
  choppiness: 1,
  spread: 1,
  chaos: 1,
};

export const SEA_STATE_PROFILES: Record<SeaState, SeaStateProfile> = {
  calm: {
    label: 'Calm',
    amplitudeScale: 0.28,
    choppinessScale: 0.32,
    speedScale: 0.42,
    boatMinWavelength: 18,
    boatFollowLambda: 1.45,
    boatVerticalSnapLambda: 4.1,
    maxYawRate: 2.15,
    visualWaveCount: 8,
    visualSpread: 0.14,
    clarity: 0.9,
  },
  normal: {
    label: 'Normal',
    amplitudeScale: 1.12,
    choppinessScale: 0.92,
    speedScale: 0.98,
    boatMinWavelength: 14,
    boatFollowLambda: 2.1,
    boatVerticalSnapLambda: 5.4,
    maxYawRate: 2.9,
    visualWaveCount: 11,
    visualSpread: 0.74,
    clarity: 0.68,
  },
  storm: {
    label: 'Storm',
    amplitudeScale: 4.3,
    choppinessScale: 1.9,
    speedScale: 1.42,
    boatMinWavelength: 16,
    boatFollowLambda: 2.25,
    boatVerticalSnapLambda: 5.7,
    maxYawRate: 3.1,
    visualWaveCount: 12,
    visualSpread: 0.92,
    clarity: 0.36,
  },
};

interface OceanScaleOverride {
  amplitudeMultiplier?: number;
  choppinessMultiplier?: number;
  speedMultiplier?: number;
}

const MIN_MOTION_SCALE = 0.6;
const LEGACY_MAX_MOTION_SCALE = 2.8;
const MAX_MOTION_SCALE = 10;
const MIN_TUNE_SCALE = 0.1;
const MAX_TUNE_SCALE = 10;
const MAX_SPREAD_TUNE = 200;
const TWO_PI = Math.PI * 2;

const SEA_STATE_SEED: Record<SeaState, number> = {
  calm: 11.13,
  normal: 23.71,
  storm: 37.41,
};

const normalizeMotionScale = (motionScale: number): number =>
  clamp((motionScale - MIN_MOTION_SCALE) / (LEGACY_MAX_MOTION_SCALE - MIN_MOTION_SCALE), 0, 1);
const normalizeMotionOverdrive = (motionScale: number): number =>
  clamp(
    (motionScale - LEGACY_MAX_MOTION_SCALE) / (MAX_MOTION_SCALE - LEGACY_MAX_MOTION_SCALE),
    0,
    1,
  );

const normalizeSeaTuning = (tuning: SeaTuning): SeaTuning => ({
  amplitude: clamp(tuning.amplitude, MIN_TUNE_SCALE, MAX_TUNE_SCALE),
  speed: clamp(tuning.speed, MIN_TUNE_SCALE, MAX_TUNE_SCALE),
  choppiness: clamp(tuning.choppiness, MIN_TUNE_SCALE, MAX_TUNE_SCALE),
  spread: clamp(tuning.spread, MIN_TUNE_SCALE, MAX_SPREAD_TUNE),
  chaos: clamp(tuning.chaos, MIN_TUNE_SCALE, MAX_TUNE_SCALE),
});

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const fract = (value: number): number => value - Math.floor(value);

const hash = (seed: number): number => fract(Math.sin(seed * 12.9898 + 78.233) * 43758.5453);

const rotateDirection = (direction: [number, number], angle: number): [number, number] => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const x = direction[0] * cos - direction[1] * sin;
  const z = direction[0] * sin + direction[1] * cos;
  const length = Math.hypot(x, z);
  if (length < 1e-6) {
    return [1, 0];
  }
  return [x / length, z / length];
};

const scaleOcean = (
  ocean: OceanParams,
  seaState: SeaState,
  motionScale: number,
  seaTuning: SeaTuning,
  override: OceanScaleOverride = {},
  waveFilter?: (wavelength: number) => boolean,
): OceanParams => {
  const profile = SEA_STATE_PROFILES[seaState];
  const tuning = normalizeSeaTuning(seaTuning);
  const motionT = normalizeMotionScale(motionScale);
  const motionOverdrive = normalizeMotionOverdrive(motionScale);
  const amplitudeMotion = lerp(0.72, 2.8, motionT);
  const choppinessMotion = lerp(0.65, 1.45, motionT);
  const speedMotion = lerp(0.72, 1.95, motionT);
  const amplitudeOverdrive = lerp(1, 2.6, motionOverdrive);
  const choppinessOverdrive = lerp(1, 2.2, motionOverdrive);
  const speedOverdrive = lerp(1, 2.4, motionOverdrive);
  const amplitudeScale =
    profile.amplitudeScale *
    amplitudeMotion *
    amplitudeOverdrive *
    tuning.amplitude *
    (override.amplitudeMultiplier ?? 1);
  const choppinessScale =
    profile.choppinessScale *
    choppinessMotion *
    choppinessOverdrive *
    tuning.choppiness *
    (override.choppinessMultiplier ?? 1);
  const speedScale =
    profile.speedScale *
    speedMotion *
    speedOverdrive *
    tuning.speed *
    (override.speedMultiplier ?? 1);
  const filtered = ocean.waves.filter((wave) => (waveFilter ? waveFilter(wave.wavelength) : true));
  const waves = (filtered.length > 0 ? filtered : ocean.waves.slice(0, 3)).map((wave) => ({
    ...wave,
    amplitude: wave.amplitude * amplitudeScale,
    speed: wave.speed * speedScale,
  }));

  return {
    ...ocean,
    choppiness: ocean.choppiness * choppinessScale,
    waves,
  };
};

const buildVisualWaveField = (
  ocean: OceanParams,
  seaState: SeaState,
  motionScale: number,
  seaTuning: SeaTuning,
): OceanParams => {
  if (ocean.waves.length === 0) {
    return ocean;
  }

  const profile = SEA_STATE_PROFILES[seaState];
  const tuning = normalizeSeaTuning(seaTuning);
  const motionT = normalizeMotionScale(motionScale);
  const motionOverdrive = normalizeMotionOverdrive(motionScale);
  const chaosT = clamp((tuning.chaos - MIN_TUNE_SCALE) / (MAX_TUNE_SCALE - MIN_TUNE_SCALE), 0, 1);
  const storm = seaState === 'storm';
  const targetCount = clamp(
    profile.visualWaveCount +
      Math.round(motionT * 2 + chaosT * (storm ? 6 : 8) + motionOverdrive * (storm ? 8 : 6)),
    8,
    28,
  );
  const spreadScale = Math.pow(tuning.spread, 0.76);
  const spread =
    profile.visualSpread * spreadScale * (0.56 + motionT * (storm ? 0.7 : 1.2) + chaosT);
  const sourceWaves = ocean.waves.slice();
  const waves = sourceWaves.map((wave) => ({ ...wave }));
  let index = 0;

  while (waves.length < targetCount) {
    const source = sourceWaves[index % sourceWaves.length];
    const seed = SEA_STATE_SEED[seaState] + waves.length * 13.27 + motionT * 29.19;
    const wavelength = clamp(
      source.wavelength * lerp(storm ? 0.9 : 0.38, storm ? 2.4 : 1.55, hash(seed + 0.13)),
      storm ? 9.5 : 3.2,
      storm ? 220 : 120,
    );
    const amplitudeJitter = lerp(
      storm ? 0.48 : 0.14,
      storm ? 1.34 + chaosT * 0.18 : 0.84 + chaosT * 0.28,
      hash(seed + 2.17),
    );
    const speedJitter = lerp(
      storm ? 0.78 : 0.7,
      storm ? 1.24 + chaosT * 0.12 : 1.85 + chaosT * 0.35,
      hash(seed + 4.11),
    );
    const steepnessJitter = lerp(
      storm ? 0.68 : 0.72,
      storm ? 1.08 + chaosT * 0.08 : 1.48 + chaosT * 0.22,
      hash(seed + 5.09),
    );
    const angle = (hash(seed + 7.31) - 0.5) * spread * (storm ? 0.55 : 1);

    waves.push({
      ...source,
      amplitude: source.amplitude * amplitudeJitter,
      wavelength,
      speed: source.speed * speedJitter,
      steepness: clamp(source.steepness * steepnessJitter, 0.04, 0.64),
      direction: rotateDirection(source.direction, angle),
    });
    index += 1;
  }

  const phaseOffset = SEA_STATE_SEED[seaState] * (0.5 + motionT * 0.9);
  const animatedWaves = waves.map((wave, waveIndex) => {
    const localSeed = phaseOffset + waveIndex * 1.71;
    const directionChaos = storm ? 0.06 + chaosT * 0.06 : 0.1 + chaosT * 0.14;
    const directionOffset =
      (Math.sin(localSeed * 0.87) * 0.55 + Math.cos(localSeed * 1.18) * 0.45) *
      (spread * directionChaos);
    return {
      ...wave,
      direction: rotateDirection(wave.direction, directionOffset),
      speed:
        wave.speed *
        lerp(
          storm ? 0.94 : 0.88,
          storm ? 1.1 + chaosT * 0.12 : 1.22 + chaosT * 0.2,
          hash(localSeed + TWO_PI),
        ),
    };
  });

  return {
    ...ocean,
    waves: animatedWaves,
  };
};

export const getOceanForVisuals = (
  ocean: OceanParams,
  seaState: SeaState,
  motionScale = 1,
  seaTuning: SeaTuning = DEFAULT_SEA_TUNING,
): OceanParams =>
  buildVisualWaveField(
    scaleOcean(ocean, seaState, motionScale, seaTuning),
    seaState,
    motionScale,
    seaTuning,
  );

export const getOceanForBoat = (
  ocean: OceanParams,
  seaState: SeaState,
  motionScale = 1,
  seaTuning: SeaTuning = DEFAULT_SEA_TUNING,
): OceanParams => {
  const profile = SEA_STATE_PROFILES[seaState];
  const motionT = normalizeMotionScale(motionScale);
  const scaled = scaleOcean(
    ocean,
    seaState,
    motionScale,
    seaTuning,
    {
      amplitudeMultiplier: lerp(0.55, 1.05, motionT),
      speedMultiplier: lerp(0.62, 1.02, motionT),
      choppinessMultiplier: lerp(0.35, 0.66, motionT),
    },
    (wavelength) => wavelength >= profile.boatMinWavelength,
  );

  return {
    ...scaled,
    choppiness: scaled.choppiness * 0.58,
  };
};
