import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from '../config/gameConfig';
import { getOceanForBoat, getOceanForVisuals, SEA_STATE_PROFILES } from './seaState';

const totalAmplitude = (amplitudes: number[]): number =>
  amplitudes.reduce((sum, amplitude) => sum + amplitude, 0);

describe('seaState wave shaping', () => {
  it('builds a richer visual wave spectrum for storms', () => {
    const calmVisual = getOceanForVisuals(GAME_CONFIG.ocean, 'calm', 0.8);
    const stormVisual = getOceanForVisuals(GAME_CONFIG.ocean, 'storm', 2.2);

    expect(stormVisual.waves.length).toBeGreaterThan(calmVisual.waves.length);
    expect(stormVisual.waves.length).toBeGreaterThanOrEqual(12);
  });

  it('keeps boat wave field calmer than visual field at same setting', () => {
    const visual = getOceanForVisuals(GAME_CONFIG.ocean, 'storm', 2.0);
    const boat = getOceanForBoat(GAME_CONFIG.ocean, 'storm', 2.0);

    expect(boat.waves.length).toBeLessThanOrEqual(visual.waves.length);
    expect(boat.choppiness).toBeLessThan(visual.choppiness);

    const boatAmplitude = totalAmplitude(boat.waves.map((wave) => wave.amplitude));
    const visualAmplitude = totalAmplitude(visual.waves.map((wave) => wave.amplitude));
    expect(boatAmplitude).toBeLessThan(visualAmplitude);
  });

  it('respects minimum wavelength filtering for boat motion', () => {
    const boatOcean = getOceanForBoat(GAME_CONFIG.ocean, 'normal', 1.6);
    const minimum = SEA_STATE_PROFILES.normal.boatMinWavelength;

    expect(boatOcean.waves.every((wave) => wave.wavelength >= minimum)).toBe(true);
  });
});
