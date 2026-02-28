import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from '../config/gameConfig';
import {
  computeBuoyancyForce,
  computeLateralDragForce,
  computeLongitudinalForce,
  computeSteeringAxis,
  computeSteeringTorque,
  computeThrottleAxis,
} from './boatController';

const tuning = GAME_CONFIG.boatTuning;

describe('boat controller helpers', () => {
  it('produces acceleration force that saturates near max speed', () => {
    const lowSpeedForce = computeLongitudinalForce(1, 6, tuning);
    const highSpeedForce = computeLongitudinalForce(1, tuning.maxSpeed * 1.35, tuning);

    expect(lowSpeedForce).toBeGreaterThan(0);
    expect(highSpeedForce).toBeGreaterThan(0);
    expect(highSpeedForce).toBeLessThan(lowSpeedForce);
  });

  it('applies lateral drag opposite to lateral movement', () => {
    expect(computeLateralDragForce(4.2, tuning)).toBeLessThan(0);
    expect(computeLateralDragForce(-4.2, tuning)).toBeGreaterThan(0);
  });

  it('steering torque follows steering direction and grows with speed', () => {
    const rightSlow = computeSteeringTorque(1, 2, tuning);
    const rightFast = computeSteeringTorque(1, tuning.maxSpeed, tuning);
    const leftFast = computeSteeringTorque(-1, tuning.maxSpeed, tuning);

    expect(rightSlow).toBeGreaterThan(0);
    expect(rightFast).toBeGreaterThan(rightSlow);
    expect(leftFast).toBeLessThan(0);
  });

  it('maps digital input to throttle and steering axes', () => {
    expect(computeThrottleAxis({ throttleForward: true, throttleReverse: false })).toBe(1);
    expect(computeThrottleAxis({ throttleForward: false, throttleReverse: true })).toBe(-1);
    expect(computeSteeringAxis({ steerLeft: true, steerRight: false })).toBe(-1);
    expect(computeSteeringAxis({ steerLeft: false, steerRight: true })).toBe(1);
  });

  it('computes buoyancy with stable clamping', () => {
    const lift = computeBuoyancyForce(1.2, 1.1, -2.4, tuning);
    const sink = computeBuoyancyForce(-1.1, -0.5, 3.4, tuning);

    expect(lift).toBeGreaterThan(0);
    expect(lift).toBeLessThanOrEqual(tuning.maxBuoyancyForce);
    expect(sink).toBeLessThan(0);
    expect(sink).toBeGreaterThanOrEqual(-tuning.maxSinkForce);
  });
});
