import { Sky } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  AmbientLight,
  Color,
  DirectionalLight,
  HemisphereLight,
  Object3D,
  OrthographicCamera,
  Vector3,
} from 'three';
import { useGameStore } from '../state/useGameStore';

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, value: number): number => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export const Lighting = () => {
  const scene = useThree((state) => state.scene);
  const gl = useThree((state) => state.gl);
  const rainIntensity = useGameStore((state) => state.rainIntensity);
  const cloudCoverage = useGameStore((state) => state.cloudCoverage);
  const cloudDarkness = useGameStore((state) => state.cloudDarkness);
  const skyTurbidityScale = useGameStore((state) => state.skyTurbidityScale);
  const skyRayleighScale = useGameStore((state) => state.skyRayleighScale);
  const skyMieScale = useGameStore((state) => state.skyMieScale);
  const skyExposureDay = useGameStore((state) => state.skyExposureDay);
  const skyExposureNight = useGameStore((state) => state.skyExposureNight);
  const sunIntensityScale = useGameStore((state) => state.sunIntensityScale);
  const sunWarmthShift = useGameStore((state) => state.sunWarmthShift);
  const fillLightScale = useGameStore((state) => state.fillLightScale);
  const ambientLightScale = useGameStore((state) => state.ambientLightScale);
  const shadowBias = useGameStore((state) => state.shadowBias);
  const shadowNormalBias = useGameStore((state) => state.shadowNormalBias);
  const shadowSoftness = useGameStore((state) => state.shadowSoftness);
  const shadowStrength = useGameStore((state) => state.shadowStrength);
  const shadowMapSize = useGameStore((state) => state.shadowMapSize);
  const shadowCameraNear = useGameStore((state) => state.shadowCameraNear);
  const shadowCameraFar = useGameStore((state) => state.shadowCameraFar);
  const shadowCameraExtent = useGameStore((state) => state.shadowCameraExtent);
  const dayCycleSpeed = useGameStore((state) => state.dayCycleSpeed);
  const dayCycleTime = useGameStore((state) => state.dayCycleTime);
  const dayCycleAuto = useGameStore((state) => state.dayCycleAuto);
  const sunRef = useRef<DirectionalLight>(null);
  const fillRef = useRef<DirectionalLight>(null);
  const hemiRef = useRef<HemisphereLight>(null);
  const ambientRef = useRef<AmbientLight>(null);
  const skyRef = useRef<any>(null);
  const sunTargetRef = useRef<Object3D>(null);
  const cycleRef = useRef(dayCycleTime);
  const sunPosition = useMemo(() => new Vector3(95, 130, 20), []);
  const sunDirectionForWater = useMemo(() => new Vector3(0.28, 1, 0.18), []);
  const backgroundColor = useMemo(() => new Color('#82abc8'), []);
  const fogColor = useMemo(() => new Color('#6f9aba'), []);
  const dayBackground = useMemo(() => new Color('#6b90ad'), []);
  const sunsetBackground = useMemo(() => new Color('#a06f4f'), []);
  const nightBackground = useMemo(() => new Color('#06121c'), []);
  const dayFog = useMemo(() => new Color('#527797'), []);
  const nightFog = useMemo(() => new Color('#081826'), []);

  const rainLevel = Math.min(1, rainIntensity / 10);
  const coverageLevel = Math.min(1, cloudCoverage / 2.5);
  const weatherWeight = Math.min(1, rainLevel * 0.6 + coverageLevel * 0.75 + cloudDarkness * 0.9);
  const skyTurbidity = lerp(1.6, 5.5, weatherWeight) * skyTurbidityScale;
  const skyRayleigh = lerp(1.8, 0.8, weatherWeight) * skyRayleighScale;
  const skyMieCoefficient = lerp(0.0008, 0.004, weatherWeight) * skyMieScale;
  const skyMieDirectionalG = lerp(0.72, 0.84, weatherWeight);

  useFrame((_, dt) => {
    if (dayCycleAuto) {
      cycleRef.current = (cycleRef.current + dt * dayCycleSpeed * 0.01) % 1;
    } else {
      cycleRef.current = dayCycleTime;
    }
    const theta = cycleRef.current * Math.PI * 2 - Math.PI / 2;
    const eastWest = Math.sin(theta);
    const altitude = Math.cos(theta);
    const lateralDrift = Math.sin(theta * 0.45 + 0.3);

    // World-space sun path from west -> east.
    sunPosition.set(lateralDrift * 70, altitude * 90 + 28, eastWest * 230);
    sunDirectionForWater.copy(sunPosition).normalize();
    scene.userData.sunDirection = sunDirectionForWater;
    const daylight = clamp01((altitude + 0.08) / 1.08);
    const twilight = Math.max(0, 1 - Math.abs(altitude) * 2.3);
    const dayExposure = lerp(skyExposureDay, skyExposureDay + 0.06, weatherWeight);
    const nightExposure = lerp(skyExposureNight, skyExposureNight + 0.06, weatherWeight);
    const daylightExposureBlend = smoothstep(0.03, 0.42, daylight);
    const targetExposure = lerp(nightExposure, dayExposure, daylightExposureBlend);
    const exposureLerp = Math.min(1, dt * 2.5);
    gl.toneMappingExposure = lerp(gl.toneMappingExposure, targetExposure, exposureLerp);

    const sun = sunRef.current;
    const sunTarget = sunTargetRef.current;
    if (sun && sunTarget) {
      if (sun.target !== sunTarget) {
        sun.target = sunTarget;
      }
      sun.position.copy(sunPosition);
      sunTarget.position.set(0, 0, 0);
      sunTarget.updateMatrixWorld();
      sun.shadow.bias = shadowBias;
      sun.shadow.normalBias = shadowNormalBias;
      sun.shadow.radius = shadowSoftness;
      sun.shadow.intensity = shadowStrength;
      const targetShadowMapSize = Math.round(shadowMapSize);
      if (
        sun.shadow.mapSize.width !== targetShadowMapSize ||
        sun.shadow.mapSize.height !== targetShadowMapSize
      ) {
        sun.shadow.mapSize.set(targetShadowMapSize, targetShadowMapSize);
        sun.shadow.dispose();
        sun.shadow.needsUpdate = true;
      }
      const nextShadowCameraFar = Math.max(shadowCameraNear + 1, shadowCameraFar);
      const shadowCamera = sun.shadow.camera as OrthographicCamera;
      if (
        shadowCamera.near !== shadowCameraNear ||
        shadowCamera.far !== nextShadowCameraFar ||
        shadowCamera.left !== -shadowCameraExtent ||
        shadowCamera.right !== shadowCameraExtent ||
        shadowCamera.top !== shadowCameraExtent ||
        shadowCamera.bottom !== -shadowCameraExtent
      ) {
        shadowCamera.near = shadowCameraNear;
        shadowCamera.far = nextShadowCameraFar;
        shadowCamera.left = -shadowCameraExtent;
        shadowCamera.right = shadowCameraExtent;
        shadowCamera.top = shadowCameraExtent;
        shadowCamera.bottom = -shadowCameraExtent;
        shadowCamera.updateProjectionMatrix();
        sun.shadow.needsUpdate = true;
      }

      sun.intensity = lerp(0.03, 1.15, daylight) * (1 - weatherWeight * 0.5) * sunIntensityScale;
      const sunHue = clamp01(lerp(0.075, 0.11, daylight) + sunWarmthShift);
      sun.color.setHSL(sunHue, lerp(0.8, 0.45, daylight), lerp(0.42, 0.62, daylight));
    }

    const fill = fillRef.current;
    if (fill) {
      fill.position.set(
        -sunPosition.x * 0.55,
        Math.max(22, sunPosition.y * 0.36),
        -sunPosition.z * 0.6,
      );
      fill.intensity = lerp(0.015, 0.1, daylight) * (1 - weatherWeight * 0.25) * fillLightScale;
      fill.color.setHSL(0.57, 0.12, lerp(0.16, 0.34, daylight));
    }

    const hemi = hemiRef.current;
    if (hemi) {
      hemi.intensity = lerp(0.04, 0.17, daylight) * (1 - weatherWeight * 0.3) * ambientLightScale;
      hemi.color.setHSL(0.56, 0.14, lerp(0.18, 0.42, daylight));
      hemi.groundColor.setHSL(0.09, 0.1, lerp(0.03, 0.12, daylight));
    }

    const ambient = ambientRef.current;
    if (ambient) {
      ambient.intensity =
        lerp(0.005, 0.05, daylight) * (1 - weatherWeight * 0.22) * ambientLightScale;
      ambient.color.setHSL(0.56, 0.1, lerp(0.1, 0.29, daylight));
    }

    const dayMix = daylight * (1 - weatherWeight * 0.35);
    backgroundColor.copy(nightBackground).lerp(dayBackground, dayMix);
    backgroundColor.lerp(sunsetBackground, twilight * 0.25 * (1 - weatherWeight * 0.4));
    const sceneBackground = scene.background;
    if (sceneBackground instanceof Color) {
      sceneBackground.copy(backgroundColor);
    }

    if (scene.fog && 'color' in scene.fog) {
      fogColor.copy(nightFog).lerp(dayFog, dayMix);
      scene.fog.color.copy(fogColor);
    }

    const sky = skyRef.current;
    if (sky) {
      const skyDaylightBlend = smoothstep(0.05, 0.5, daylight);
      const skyRayleighValue = lerp(0.7, skyRayleigh, skyDaylightBlend);
      const skyMieCoefficientValue = lerp(
        skyMieCoefficient + 0.0008,
        skyMieCoefficient,
        skyDaylightBlend,
      );
      const skyMieDirectionalGValue = lerp(
        Math.min(0.96, skyMieDirectionalG + 0.02),
        skyMieDirectionalG,
        skyDaylightBlend,
      );

      sky.material.uniforms.sunPosition.value.copy(sunPosition);
      sky.material.uniforms.turbidity.value = skyTurbidity;
      sky.material.uniforms.rayleigh.value = skyRayleighValue;
      sky.material.uniforms.mieCoefficient.value = skyMieCoefficientValue;
      sky.material.uniforms.mieDirectionalG.value = skyMieDirectionalGValue;
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.1} color="#b8d4e8" />
      <hemisphereLight ref={hemiRef} args={['#9ec4de', '#17344b', 0.34]} />

      <directionalLight
        ref={sunRef}
        castShadow
        intensity={1.25}
        color="#ffd7a8"
        position={[95, 130, 20]}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={shadowCameraNear}
        shadow-camera-far={Math.max(shadowCameraNear + 1, shadowCameraFar)}
        shadow-camera-left={-shadowCameraExtent}
        shadow-camera-right={shadowCameraExtent}
        shadow-camera-top={shadowCameraExtent}
        shadow-camera-bottom={-shadowCameraExtent}
        shadow-bias={-0.00008}
        shadow-normalBias={0.012}
        shadow-intensity={shadowStrength}
      />
      <object3D ref={sunTargetRef} position={[0, 0, 0]} />

      <directionalLight ref={fillRef} intensity={0.24} color="#72add8" position={[-80, 40, -90]} />

      <Sky
        ref={skyRef}
        sunPosition={sunPosition}
        distance={1000}
        turbidity={skyTurbidity}
        rayleigh={skyRayleigh}
        mieCoefficient={skyMieCoefficient}
        mieDirectionalG={skyMieDirectionalG}
      />
    </>
  );
};
