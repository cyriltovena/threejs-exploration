import { beforeEach, describe, expect, it } from 'vitest';
import { useGameStore } from './useGameStore';

const resetStore = (): void => {
  useGameStore.setState(useGameStore.getInitialState(), true);
};

describe('useGameStore', () => {
  beforeEach(() => {
    resetStore();
  });

  it('accumulates and drains pointer deltas', () => {
    const store = useGameStore.getState();

    store.accumulatePointerDelta(12, -5);
    store.accumulateZoom(20);

    const sample = useGameStore.getState().drainPointerLook();
    expect(sample).toEqual({ x: 12, y: -5, zoom: 20, orbiting: false });

    const secondSample = useGameStore.getState().drainPointerLook();
    expect(secondSample).toEqual({ x: 0, y: 0, zoom: 0, orbiting: false });
  });

  it('consumes reset requests exactly once', () => {
    const store = useGameStore.getState();

    store.setCameraState({
      ...store.camera,
      yaw: 0.9,
      pitch: 0.7,
      distance: 23,
      position: [18, 12, -4],
      target: [5, 1, -3],
    });
    store.accumulatePointerDelta(8, -3);
    store.accumulateZoom(12);
    store.requestReset();

    expect(useGameStore.getState().camera.yaw).toBe(0.9);
    expect(useGameStore.getState().camera.pitch).toBe(0.7);
    expect(useGameStore.getState().camera.distance).toBe(23);
    expect(useGameStore.getState().input.pointerDeltaX).toBe(0);
    expect(useGameStore.getState().input.pointerDeltaY).toBe(0);
    expect(useGameStore.getState().input.zoomDelta).toBe(0);
    expect(useGameStore.getState().input.orbiting).toBe(false);
    expect(useGameStore.getState().consumeReset()).toBe(true);
    expect(useGameStore.getState().consumeReset()).toBe(false);
  });

  it('toggles debug flags', () => {
    const store = useGameStore.getState();
    const initial = store.debug.showPhysics;

    store.toggleDebugFlag('showPhysics');

    expect(useGameStore.getState().debug.showPhysics).toBe(!initial);
  });

  it('updates sea state', () => {
    const store = useGameStore.getState();
    store.setSeaState('storm');
    expect(useGameStore.getState().seaState).toBe('storm');
  });

  it('applies tunable scaling with clamp bounds', () => {
    const store = useGameStore.getState();

    store.setDriveScale(12.5);
    store.setWaterMotionScale(0.01);
    store.setSeaAmplitudeScale(14);
    store.setSeaSpeedScale(0.01);
    store.setSeaChoppinessScale(13.7);
    store.setSeaSpreadScale(250);
    store.setSeaChaosScale(14.8);
    store.setRainIntensity(14.8);
    store.setRainSpeedScale(0.01);
    store.setDayCycleSpeed(28);
    store.setDayCycleTime(2.4);
    store.setDayCycleAuto(false);
    store.setCloudCoverage(8.2);
    store.setCloudSizeScale(8.4);
    store.setCloudDarkness(-1.1);

    expect(useGameStore.getState().driveScale).toBe(10);
    expect(useGameStore.getState().waterMotionScale).toBe(0.1);
    expect(useGameStore.getState().seaAmplitudeScale).toBe(10);
    expect(useGameStore.getState().seaSpeedScale).toBe(0.1);
    expect(useGameStore.getState().seaChoppinessScale).toBe(10);
    expect(useGameStore.getState().seaSpreadScale).toBe(200);
    expect(useGameStore.getState().seaChaosScale).toBe(10);
    expect(useGameStore.getState().rainIntensity).toBe(10);
    expect(useGameStore.getState().rainSpeedScale).toBe(0.1);
    expect(useGameStore.getState().dayCycleSpeed).toBe(20);
    expect(useGameStore.getState().dayCycleTime).toBe(1);
    expect(useGameStore.getState().dayCycleAuto).toBe(false);
    expect(useGameStore.getState().cloudCoverage).toBe(5);
    expect(useGameStore.getState().cloudSizeScale).toBe(6);
    expect(useGameStore.getState().cloudDarkness).toBe(0);

    store.adjustDriveScale(-12);
    store.adjustWaterMotionScale(12);
    store.adjustSeaAmplitudeScale(-12);
    store.adjustSeaSpeedScale(12);
    store.adjustSeaChoppinessScale(-12);
    store.adjustSeaSpreadScale(12);
    store.adjustSeaChaosScale(-12);
    store.adjustRainIntensity(-12);
    store.adjustRainSpeedScale(12);
    store.adjustDayCycleSpeed(-30);
    store.adjustDayCycleTime(-2.5);
    store.adjustCloudCoverage(-8);
    store.adjustCloudSizeScale(-8);
    store.adjustCloudDarkness(4);

    expect(useGameStore.getState().driveScale).toBe(0.1);
    expect(useGameStore.getState().waterMotionScale).toBe(10);
    expect(useGameStore.getState().seaAmplitudeScale).toBeCloseTo(0.1);
    expect(useGameStore.getState().seaSpeedScale).toBe(10);
    expect(useGameStore.getState().seaChoppinessScale).toBe(0.1);
    expect(useGameStore.getState().seaSpreadScale).toBe(200);
    expect(useGameStore.getState().seaChaosScale).toBe(0.1);
    expect(useGameStore.getState().rainIntensity).toBe(0);
    expect(useGameStore.getState().rainSpeedScale).toBe(10);
    expect(useGameStore.getState().dayCycleSpeed).toBe(0.05);
    expect(useGameStore.getState().dayCycleTime).toBe(0);
    expect(useGameStore.getState().dayCycleAuto).toBe(false);
    expect(useGameStore.getState().cloudCoverage).toBe(0);
    expect(useGameStore.getState().cloudSizeScale).toBe(0.4);
    expect(useGameStore.getState().cloudDarkness).toBe(1);
  });

  it('resets tunables to defaults', () => {
    const store = useGameStore.getState();

    store.setDriveScale(2.2);
    store.setWaterMotionScale(2.3);
    store.setSeaAmplitudeScale(2.4);
    store.setSeaSpeedScale(2.2);
    store.setSeaChoppinessScale(2.1);
    store.setSeaSpreadScale(1.9);
    store.setSeaChaosScale(2.3);
    store.setRainIntensity(1.2);
    store.setRainSpeedScale(2.1);
    store.setDayCycleSpeed(5.5);
    store.setDayCycleTime(0.65);
    store.setDayCycleAuto(false);
    store.setCloudCoverage(0.9);
    store.setCloudSizeScale(2.3);
    store.setCloudDarkness(0.85);
    store.setShadowBias(-0.001);
    store.setShadowNormalBias(0.08);
    store.setShadowSoftness(8);
    store.setShadowStrength(1.8);
    store.setShadowMapSize(3072);
    store.setShadowCameraNear(2.5);
    store.setShadowCameraFar(1400);
    store.setShadowCameraExtent(360);
    store.resetTunables();

    expect(useGameStore.getState().driveScale).toBeCloseTo(1.7);
    expect(useGameStore.getState().waterMotionScale).toBeCloseTo(1.6);
    expect(useGameStore.getState().seaAmplitudeScale).toBeCloseTo(1);
    expect(useGameStore.getState().seaSpeedScale).toBeCloseTo(1);
    expect(useGameStore.getState().seaChoppinessScale).toBeCloseTo(1);
    expect(useGameStore.getState().seaSpreadScale).toBeCloseTo(1);
    expect(useGameStore.getState().seaChaosScale).toBeCloseTo(1);
    expect(useGameStore.getState().rainIntensity).toBeCloseTo(0.15);
    expect(useGameStore.getState().rainSpeedScale).toBeCloseTo(1);
    expect(useGameStore.getState().dayCycleSpeed).toBeCloseTo(1);
    expect(useGameStore.getState().dayCycleTime).toBeCloseTo(0.5);
    expect(useGameStore.getState().dayCycleAuto).toBe(true);
    expect(useGameStore.getState().cloudCoverage).toBeCloseTo(0.2);
    expect(useGameStore.getState().cloudSizeScale).toBeCloseTo(1.15);
    expect(useGameStore.getState().cloudDarkness).toBeCloseTo(0.28);
    expect(useGameStore.getState().shadowBias).toBeCloseTo(-0.00008);
    expect(useGameStore.getState().shadowNormalBias).toBeCloseTo(0.012);
    expect(useGameStore.getState().shadowSoftness).toBeCloseTo(2);
    expect(useGameStore.getState().shadowStrength).toBeCloseTo(1);
    expect(useGameStore.getState().shadowMapSize).toBe(2048);
    expect(useGameStore.getState().shadowCameraNear).toBeCloseTo(0.5);
    expect(useGameStore.getState().shadowCameraFar).toBeCloseTo(520);
    expect(useGameStore.getState().shadowCameraExtent).toBeCloseTo(170);
  });
});
