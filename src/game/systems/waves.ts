import type { OceanParams } from '../types';
import { normalize2 } from '../utils/math';

const TAU = Math.PI * 2;

export interface WaveSample {
  height: number;
  normal: [number, number, number];
  verticalVelocity: number;
}

export interface WaveProbePoint {
  x: number;
  z: number;
  weight?: number;
}

export const sampleWaveHeightAndNormal = (
  x: number,
  z: number,
  time: number,
  ocean: OceanParams,
): WaveSample => {
  let height = ocean.baseHeight;
  let verticalVelocity = 0;
  let dhdx = 0;
  let dhdz = 0;

  for (const wave of ocean.waves) {
    const [dirX, dirZ] = normalize2(wave.direction[0], wave.direction[1]);
    const k = TAU / wave.wavelength;
    const phase = k * (dirX * x + dirZ * z) + wave.speed * time;
    const sinPhase = Math.sin(phase);
    const cosPhase = Math.cos(phase);
    height += wave.amplitude * sinPhase;
    verticalVelocity += wave.amplitude * wave.speed * cosPhase;
    const slopeScale = wave.amplitude * k * ocean.choppiness;
    dhdx += slopeScale * dirX * cosPhase;
    dhdz += slopeScale * dirZ * cosPhase;
  }

  const nx = -dhdx;
  const ny = 1;
  const nz = -dhdz;
  const normalLength = Math.hypot(nx, ny, nz);

  return {
    height,
    normal: [nx / normalLength, ny / normalLength, nz / normalLength],
    verticalVelocity,
  };
};

export const sampleWaveHeightAndNormalAtPoints = (
  points: WaveProbePoint[],
  time: number,
  ocean: OceanParams,
): WaveSample => {
  if (points.length === 0) {
    return sampleWaveHeightAndNormal(0, 0, time, ocean);
  }

  let totalWeight = 0;
  let height = 0;
  let verticalVelocity = 0;
  let nx = 0;
  let ny = 0;
  let nz = 0;

  for (const point of points) {
    const weight = point.weight ?? 1;
    if (weight <= 0) {
      continue;
    }
    const sample = sampleWaveHeightAndNormal(point.x, point.z, time, ocean);
    totalWeight += weight;
    height += sample.height * weight;
    verticalVelocity += sample.verticalVelocity * weight;
    nx += sample.normal[0] * weight;
    ny += sample.normal[1] * weight;
    nz += sample.normal[2] * weight;
  }

  if (totalWeight <= 1e-6) {
    const fallback = points[0];
    return sampleWaveHeightAndNormal(fallback.x, fallback.z, time, ocean);
  }

  height /= totalWeight;
  verticalVelocity /= totalWeight;
  nx /= totalWeight;
  ny /= totalWeight;
  nz /= totalWeight;

  const normalLength = Math.hypot(nx, ny, nz);
  if (normalLength <= 1e-6) {
    return {
      height,
      normal: [0, 1, 0],
      verticalVelocity,
    };
  }

  return {
    height,
    normal: [nx / normalLength, ny / normalLength, nz / normalLength],
    verticalVelocity,
  };
};

export interface PackedWaveUniforms {
  waveA: [number, number, number, number][];
  waveDir: [number, number][];
}

export const packWaveUniforms = (ocean: OceanParams): PackedWaveUniforms => {
  const waveA: [number, number, number, number][] = [];
  const waveDir: [number, number][] = [];

  for (const wave of ocean.waves) {
    const [dirX, dirZ] = normalize2(wave.direction[0], wave.direction[1]);
    waveA.push([wave.amplitude, wave.wavelength, wave.speed, wave.steepness]);
    waveDir.push([dirX, dirZ]);
  }

  return { waveA, waveDir };
};
