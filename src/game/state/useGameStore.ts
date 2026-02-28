import { create } from 'zustand';
import { DEFAULT_BOAT_STATE, DEFAULT_INPUT_STATE, GAME_CONFIG } from '../config/gameConfig';
import type { BoatState, CameraState, DebugFlags, InputState, SeaState } from '../types';

export interface PointerLookSample {
  x: number;
  y: number;
  zoom: number;
  orbiting: boolean;
}

interface GameStore {
  input: InputState;
  boat: BoatState;
  camera: CameraState;
  debug: DebugFlags;
  seaState: SeaState;
  driveScale: number;
  waterMotionScale: number;
  seaAmplitudeScale: number;
  seaSpeedScale: number;
  seaChoppinessScale: number;
  seaSpreadScale: number;
  seaChaosScale: number;
  waterClarityScale: number;
  waterOpacityScale: number;
  waterFoamScale: number;
  waterColorDarkness: number;
  rainIntensity: number;
  rainSpeedScale: number;
  dayCycleSpeed: number;
  dayCycleTime: number;
  dayCycleAuto: boolean;
  cloudCoverage: number;
  cloudSizeScale: number;
  cloudDarkness: number;
  skyTurbidityScale: number;
  skyRayleighScale: number;
  skyMieScale: number;
  skyExposureDay: number;
  skyExposureNight: number;
  sunIntensityScale: number;
  sunWarmthShift: number;
  fillLightScale: number;
  ambientLightScale: number;
  shadowBias: number;
  shadowNormalBias: number;
  shadowSoftness: number;
  shadowStrength: number;
  shadowMapSize: number;
  shadowCameraNear: number;
  shadowCameraFar: number;
  shadowCameraExtent: number;
  cloudOpacityScale: number;
  cloudBrightness: number;
  pendingReset: boolean;
  setDigitalInput: (patch: Partial<InputState>) => void;
  accumulatePointerDelta: (deltaX: number, deltaY: number) => void;
  accumulateZoom: (delta: number) => void;
  setOrbiting: (orbiting: boolean) => void;
  clearActiveInput: () => void;
  drainPointerLook: () => PointerLookSample;
  requestReset: () => void;
  consumeReset: () => boolean;
  setBoatState: (boat: BoatState) => void;
  setCameraState: (camera: CameraState) => void;
  toggleDebugFlag: (flag: keyof DebugFlags) => void;
  setPaused: (paused: boolean) => void;
  setSeaState: (seaState: SeaState) => void;
  setDriveScale: (value: number) => void;
  adjustDriveScale: (delta: number) => void;
  setWaterMotionScale: (value: number) => void;
  adjustWaterMotionScale: (delta: number) => void;
  setSeaAmplitudeScale: (value: number) => void;
  adjustSeaAmplitudeScale: (delta: number) => void;
  setSeaSpeedScale: (value: number) => void;
  adjustSeaSpeedScale: (delta: number) => void;
  setSeaChoppinessScale: (value: number) => void;
  adjustSeaChoppinessScale: (delta: number) => void;
  setSeaSpreadScale: (value: number) => void;
  adjustSeaSpreadScale: (delta: number) => void;
  setSeaChaosScale: (value: number) => void;
  adjustSeaChaosScale: (delta: number) => void;
  setWaterClarityScale: (value: number) => void;
  setWaterOpacityScale: (value: number) => void;
  setWaterFoamScale: (value: number) => void;
  setWaterColorDarkness: (value: number) => void;
  setRainIntensity: (value: number) => void;
  adjustRainIntensity: (delta: number) => void;
  setRainSpeedScale: (value: number) => void;
  adjustRainSpeedScale: (delta: number) => void;
  setDayCycleSpeed: (value: number) => void;
  adjustDayCycleSpeed: (delta: number) => void;
  setDayCycleTime: (value: number) => void;
  adjustDayCycleTime: (delta: number) => void;
  setDayCycleAuto: (auto: boolean) => void;
  toggleDayCycleAuto: () => void;
  setCloudCoverage: (value: number) => void;
  adjustCloudCoverage: (delta: number) => void;
  setCloudSizeScale: (value: number) => void;
  adjustCloudSizeScale: (delta: number) => void;
  setCloudDarkness: (value: number) => void;
  adjustCloudDarkness: (delta: number) => void;
  setSkyTurbidityScale: (value: number) => void;
  setSkyRayleighScale: (value: number) => void;
  setSkyMieScale: (value: number) => void;
  setSkyExposureDay: (value: number) => void;
  setSkyExposureNight: (value: number) => void;
  setSunIntensityScale: (value: number) => void;
  setSunWarmthShift: (value: number) => void;
  setFillLightScale: (value: number) => void;
  setAmbientLightScale: (value: number) => void;
  setShadowBias: (value: number) => void;
  setShadowNormalBias: (value: number) => void;
  setShadowSoftness: (value: number) => void;
  setShadowStrength: (value: number) => void;
  setShadowMapSize: (value: number) => void;
  setShadowCameraNear: (value: number) => void;
  setShadowCameraFar: (value: number) => void;
  setShadowCameraExtent: (value: number) => void;
  setCloudOpacityScale: (value: number) => void;
  setCloudBrightness: (value: number) => void;
  resetTunables: () => void;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const clampScaleTune = (value: number): number => clamp(value, 0.1, 10);
const clampSpreadTune = (value: number): number => clamp(value, 0.1, 200);
const clampRainIntensity = (value: number): number => clamp(value, 0, 10);
const clampDayCycleSpeed = (value: number): number => clamp(value, 0.05, 20);
const clampDayCycleTime = (value: number): number => clamp(value, 0, 1);
const clampCloudCoverage = (value: number): number => clamp(value, 0, 5);
const clampCloudSizeScale = (value: number): number => clamp(value, 0.4, 6);
const clampCloudDarkness = (value: number): number => clamp(value, 0, 1);
const clampSkyScale = (value: number): number => clamp(value, 0.05, 6);
const clampSkyExposureDay = (value: number): number => clamp(value, 0.05, 1);
const clampSkyExposureNight = (value: number): number => clamp(value, 0.05, 1.2);
const clampSunWarmthShift = (value: number): number => clamp(value, -0.2, 0.2);
const clampCloudOpacityScale = (value: number): number => clamp(value, 0, 4);
const clampCloudBrightness = (value: number): number => clamp(value, 0.2, 2.5);
const clampWaterClarityScale = (value: number): number => clamp(value, 0.05, 3);
const clampWaterOpacityScale = (value: number): number => clamp(value, 0.2, 2.5);
const clampWaterFoamScale = (value: number): number => clamp(value, 0, 4);
const clampWaterColorDarkness = (value: number): number => clamp(value, 0.2, 2.5);
const clampShadowBias = (value: number): number => clamp(value, -0.002, 0.002);
const clampShadowNormalBias = (value: number): number => clamp(value, 0, 0.1);
const clampShadowSoftness = (value: number): number => clamp(value, 0, 12);
const clampShadowStrength = (value: number): number => clamp(value, 0, 2);
const clampShadowMapSize = (value: number): number => Math.round(clamp(value, 256, 4096));
const clampShadowCameraNear = (value: number): number => clamp(value, 0.1, 50);
const clampShadowCameraFar = (value: number): number => clamp(value, 20, 2000);
const clampShadowCameraExtent = (value: number): number => clamp(value, 20, 600);

export const useGameStore = create<GameStore>((set, get) => ({
  input: { ...DEFAULT_INPUT_STATE },
  boat: { ...DEFAULT_BOAT_STATE },
  camera: { ...GAME_CONFIG.camera },
  debug: { ...GAME_CONFIG.debug },
  seaState: 'normal',
  driveScale: 1.7,
  waterMotionScale: 1.6,
  seaAmplitudeScale: 1,
  seaSpeedScale: 1,
  seaChoppinessScale: 1,
  seaSpreadScale: 1,
  seaChaosScale: 1,
  waterClarityScale: 0.82,
  waterOpacityScale: 0.88,
  waterFoamScale: 0.72,
  waterColorDarkness: 0.86,
  rainIntensity: 0.15,
  rainSpeedScale: 1,
  dayCycleSpeed: 1,
  dayCycleTime: 0.5,
  dayCycleAuto: true,
  cloudCoverage: 0.2,
  cloudSizeScale: 1.15,
  cloudDarkness: 0.28,
  skyTurbidityScale: 1,
  skyRayleighScale: 1.35,
  skyMieScale: 0.75,
  skyExposureDay: 0.3,
  skyExposureNight: 0.5,
  sunIntensityScale: 1,
  sunWarmthShift: -0.01,
  fillLightScale: 1,
  ambientLightScale: 1,
  shadowBias: -0.00008,
  shadowNormalBias: 0.012,
  shadowSoftness: 2,
  shadowStrength: 1,
  shadowMapSize: 2048,
  shadowCameraNear: 0.5,
  shadowCameraFar: 520,
  shadowCameraExtent: 170,
  cloudOpacityScale: 0.75,
  cloudBrightness: 0.86,
  pendingReset: false,

  setDigitalInput: (patch) => {
    set((state) => ({
      input: {
        ...state.input,
        ...patch,
      },
    }));
  },

  accumulatePointerDelta: (deltaX, deltaY) => {
    set((state) => ({
      input: {
        ...state.input,
        pointerDeltaX: state.input.pointerDeltaX + deltaX,
        pointerDeltaY: state.input.pointerDeltaY + deltaY,
      },
    }));
  },

  accumulateZoom: (delta) => {
    set((state) => ({
      input: {
        ...state.input,
        zoomDelta: state.input.zoomDelta + delta,
      },
    }));
  },

  setOrbiting: (orbiting) => {
    set((state) => ({
      input: {
        ...state.input,
        orbiting,
      },
    }));
  },

  clearActiveInput: () => {
    set((state) => ({
      input: {
        ...state.input,
        throttleForward: false,
        throttleReverse: false,
        steerLeft: false,
        steerRight: false,
        brake: false,
        boost: false,
        orbiting: false,
      },
    }));
  },

  drainPointerLook: () => {
    const { input } = get();
    const sample: PointerLookSample = {
      x: input.pointerDeltaX,
      y: input.pointerDeltaY,
      zoom: input.zoomDelta,
      orbiting: input.orbiting,
    };

    if (sample.x !== 0 || sample.y !== 0 || sample.zoom !== 0) {
      set({
        input: {
          ...input,
          pointerDeltaX: 0,
          pointerDeltaY: 0,
          zoomDelta: 0,
        },
      });
    }

    return sample;
  },

  requestReset: () => {
    set((state) => ({
      pendingReset: true,
      input: {
        ...state.input,
        pointerDeltaX: 0,
        pointerDeltaY: 0,
        zoomDelta: 0,
        orbiting: false,
      },
    }));
  },

  consumeReset: () => {
    if (!get().pendingReset) {
      return false;
    }
    set({ pendingReset: false });
    return true;
  },

  setBoatState: (boat) => {
    set({ boat });
  },

  setCameraState: (camera) => {
    set({ camera });
  },

  toggleDebugFlag: (flag) => {
    set((state) => ({
      debug: {
        ...state.debug,
        [flag]: !state.debug[flag],
      },
    }));
  },

  setPaused: (paused) => {
    set((state) => ({
      debug: {
        ...state.debug,
        paused,
      },
    }));
  },

  setSeaState: (seaState) => {
    set({ seaState });
  },

  setDriveScale: (value) => {
    set({ driveScale: clampScaleTune(value) });
  },

  adjustDriveScale: (delta) => {
    set((state) => ({ driveScale: clampScaleTune(state.driveScale + delta) }));
  },

  setWaterMotionScale: (value) => {
    set({ waterMotionScale: clampScaleTune(value) });
  },

  adjustWaterMotionScale: (delta) => {
    set((state) => ({
      waterMotionScale: clampScaleTune(state.waterMotionScale + delta),
    }));
  },

  setSeaAmplitudeScale: (value) => {
    set({ seaAmplitudeScale: clampScaleTune(value) });
  },

  adjustSeaAmplitudeScale: (delta) => {
    set((state) => ({
      seaAmplitudeScale: clampScaleTune(state.seaAmplitudeScale + delta),
    }));
  },

  setSeaSpeedScale: (value) => {
    set({ seaSpeedScale: clampScaleTune(value) });
  },

  adjustSeaSpeedScale: (delta) => {
    set((state) => ({ seaSpeedScale: clampScaleTune(state.seaSpeedScale + delta) }));
  },

  setSeaChoppinessScale: (value) => {
    set({ seaChoppinessScale: clampScaleTune(value) });
  },

  adjustSeaChoppinessScale: (delta) => {
    set((state) => ({ seaChoppinessScale: clampScaleTune(state.seaChoppinessScale + delta) }));
  },

  setSeaSpreadScale: (value) => {
    set({ seaSpreadScale: clampSpreadTune(value) });
  },

  adjustSeaSpreadScale: (delta) => {
    set((state) => ({ seaSpreadScale: clampSpreadTune(state.seaSpreadScale + delta) }));
  },

  setSeaChaosScale: (value) => {
    set({ seaChaosScale: clampScaleTune(value) });
  },

  adjustSeaChaosScale: (delta) => {
    set((state) => ({ seaChaosScale: clampScaleTune(state.seaChaosScale + delta) }));
  },

  setWaterClarityScale: (value) => {
    set({ waterClarityScale: clampWaterClarityScale(value) });
  },

  setWaterOpacityScale: (value) => {
    set({ waterOpacityScale: clampWaterOpacityScale(value) });
  },

  setWaterFoamScale: (value) => {
    set({ waterFoamScale: clampWaterFoamScale(value) });
  },

  setWaterColorDarkness: (value) => {
    set({ waterColorDarkness: clampWaterColorDarkness(value) });
  },

  setRainIntensity: (value) => {
    set({ rainIntensity: clampRainIntensity(value) });
  },

  adjustRainIntensity: (delta) => {
    set((state) => ({ rainIntensity: clampRainIntensity(state.rainIntensity + delta) }));
  },

  setRainSpeedScale: (value) => {
    set({ rainSpeedScale: clampScaleTune(value) });
  },

  adjustRainSpeedScale: (delta) => {
    set((state) => ({ rainSpeedScale: clampScaleTune(state.rainSpeedScale + delta) }));
  },

  setDayCycleSpeed: (value) => {
    set({ dayCycleSpeed: clampDayCycleSpeed(value) });
  },

  adjustDayCycleSpeed: (delta) => {
    set((state) => ({ dayCycleSpeed: clampDayCycleSpeed(state.dayCycleSpeed + delta) }));
  },

  setDayCycleTime: (value) => {
    set({ dayCycleTime: clampDayCycleTime(value), dayCycleAuto: false });
  },

  adjustDayCycleTime: (delta) => {
    set((state) => ({
      dayCycleTime: clampDayCycleTime(state.dayCycleTime + delta),
      dayCycleAuto: false,
    }));
  },

  setDayCycleAuto: (auto) => {
    set({ dayCycleAuto: auto });
  },

  toggleDayCycleAuto: () => {
    set((state) => ({ dayCycleAuto: !state.dayCycleAuto }));
  },

  setCloudCoverage: (value) => {
    set({ cloudCoverage: clampCloudCoverage(value) });
  },

  adjustCloudCoverage: (delta) => {
    set((state) => ({ cloudCoverage: clampCloudCoverage(state.cloudCoverage + delta) }));
  },

  setCloudSizeScale: (value) => {
    set({ cloudSizeScale: clampCloudSizeScale(value) });
  },

  adjustCloudSizeScale: (delta) => {
    set((state) => ({ cloudSizeScale: clampCloudSizeScale(state.cloudSizeScale + delta) }));
  },

  setCloudDarkness: (value) => {
    set({ cloudDarkness: clampCloudDarkness(value) });
  },

  adjustCloudDarkness: (delta) => {
    set((state) => ({ cloudDarkness: clampCloudDarkness(state.cloudDarkness + delta) }));
  },

  setSkyTurbidityScale: (value) => {
    set({ skyTurbidityScale: clampSkyScale(value) });
  },

  setSkyRayleighScale: (value) => {
    set({ skyRayleighScale: clampSkyScale(value) });
  },

  setSkyMieScale: (value) => {
    set({ skyMieScale: clampSkyScale(value) });
  },

  setSkyExposureDay: (value) => {
    set({ skyExposureDay: clampSkyExposureDay(value) });
  },

  setSkyExposureNight: (value) => {
    set({ skyExposureNight: clampSkyExposureNight(value) });
  },

  setSunIntensityScale: (value) => {
    set({ sunIntensityScale: clampSkyScale(value) });
  },

  setSunWarmthShift: (value) => {
    set({ sunWarmthShift: clampSunWarmthShift(value) });
  },

  setFillLightScale: (value) => {
    set({ fillLightScale: clampSkyScale(value) });
  },

  setAmbientLightScale: (value) => {
    set({ ambientLightScale: clampSkyScale(value) });
  },

  setShadowBias: (value) => {
    set({ shadowBias: clampShadowBias(value) });
  },

  setShadowNormalBias: (value) => {
    set({ shadowNormalBias: clampShadowNormalBias(value) });
  },

  setShadowSoftness: (value) => {
    set({ shadowSoftness: clampShadowSoftness(value) });
  },

  setShadowStrength: (value) => {
    set({ shadowStrength: clampShadowStrength(value) });
  },

  setShadowMapSize: (value) => {
    set({ shadowMapSize: clampShadowMapSize(value) });
  },

  setShadowCameraNear: (value) => {
    set({ shadowCameraNear: clampShadowCameraNear(value) });
  },

  setShadowCameraFar: (value) => {
    set({ shadowCameraFar: clampShadowCameraFar(value) });
  },

  setShadowCameraExtent: (value) => {
    set({ shadowCameraExtent: clampShadowCameraExtent(value) });
  },

  setCloudOpacityScale: (value) => {
    set({ cloudOpacityScale: clampCloudOpacityScale(value) });
  },

  setCloudBrightness: (value) => {
    set({ cloudBrightness: clampCloudBrightness(value) });
  },

  resetTunables: () => {
    set({
      driveScale: 1.7,
      waterMotionScale: 1.6,
      seaAmplitudeScale: 1,
      seaSpeedScale: 1,
      seaChoppinessScale: 1,
      seaSpreadScale: 1,
      seaChaosScale: 1,
      waterClarityScale: 0.82,
      waterOpacityScale: 0.88,
      waterFoamScale: 0.72,
      waterColorDarkness: 0.86,
      rainIntensity: 0.15,
      rainSpeedScale: 1,
      dayCycleSpeed: 1,
      dayCycleTime: 0.5,
      dayCycleAuto: true,
      cloudCoverage: 0.2,
      cloudSizeScale: 1.15,
      cloudDarkness: 0.28,
      skyTurbidityScale: 1,
      skyRayleighScale: 1.35,
      skyMieScale: 0.75,
      skyExposureDay: 0.3,
      skyExposureNight: 0.5,
      sunIntensityScale: 1,
      sunWarmthShift: -0.01,
      fillLightScale: 1,
      ambientLightScale: 1,
      shadowBias: -0.00008,
      shadowNormalBias: 0.012,
      shadowSoftness: 2,
      shadowStrength: 1,
      shadowMapSize: 2048,
      shadowCameraNear: 0.5,
      shadowCameraFar: 520,
      shadowCameraExtent: 170,
      cloudOpacityScale: 0.75,
      cloudBrightness: 0.86,
    });
  },
}));
