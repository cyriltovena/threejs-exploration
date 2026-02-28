import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from '../config/gameConfig';
import { sampleWaveHeightAndNormal } from './waves';

describe('sampleWaveHeightAndNormal', () => {
  it('is deterministic for identical input', () => {
    const sampleA = sampleWaveHeightAndNormal(14.7, -29.2, 3.4, GAME_CONFIG.ocean);
    const sampleB = sampleWaveHeightAndNormal(14.7, -29.2, 3.4, GAME_CONFIG.ocean);

    expect(sampleA.height).toBeCloseTo(sampleB.height, 8);
    expect(sampleA.normal[0]).toBeCloseTo(sampleB.normal[0], 8);
    expect(sampleA.normal[1]).toBeCloseTo(sampleB.normal[1], 8);
    expect(sampleA.normal[2]).toBeCloseTo(sampleB.normal[2], 8);
  });

  it('returns a normalized normal vector', () => {
    const sample = sampleWaveHeightAndNormal(-84.2, 52.8, 7.1, GAME_CONFIG.ocean);
    const normalLength = Math.hypot(sample.normal[0], sample.normal[1], sample.normal[2]);

    expect(normalLength).toBeCloseTo(1, 6);
  });
});
