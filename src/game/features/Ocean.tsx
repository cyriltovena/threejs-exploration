import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Color, FrontSide, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three';
import { GAME_CONFIG } from '../config/gameConfig';
import { OCEAN_FRAGMENT_SHADER, OCEAN_VERTEX_SHADER } from '../shaders/oceanShader';
import { useGameStore } from '../state/useGameStore';
import { getOceanForVisuals, SEA_STATE_PROFILES } from '../systems/seaState';
import { packWaveUniforms } from '../systems/waves';

const OCEAN_SIZE = 1600;
const OCEAN_SEGMENTS = 420;
const SHADER_WAVE_COUNT = 16;

export const Ocean = () => {
  const scene = useThree((state) => state.scene);
  const materialRef = useRef<ShaderMaterial>(null);
  const localTimeRef = useRef(0);
  const wireframeWater = useGameStore((state) => state.debug.wireframeWater);
  const seaState = useGameStore((state) => state.seaState);
  const waterMotionScale = useGameStore((state) => state.waterMotionScale);
  const seaAmplitudeScale = useGameStore((state) => state.seaAmplitudeScale);
  const seaSpeedScale = useGameStore((state) => state.seaSpeedScale);
  const seaChoppinessScale = useGameStore((state) => state.seaChoppinessScale);
  const seaSpreadScale = useGameStore((state) => state.seaSpreadScale);
  const seaChaosScale = useGameStore((state) => state.seaChaosScale);
  const waterClarityScale = useGameStore((state) => state.waterClarityScale);
  const waterOpacityScale = useGameStore((state) => state.waterOpacityScale);
  const waterFoamScale = useGameStore((state) => state.waterFoamScale);
  const waterColorDarkness = useGameStore((state) => state.waterColorDarkness);
  const rainIntensity = useGameStore((state) => state.rainIntensity);
  const cloudCoverage = useGameStore((state) => state.cloudCoverage);
  const cloudDarkness = useGameStore((state) => state.cloudDarkness);
  const seaTuning = useMemo(
    () => ({
      amplitude: seaAmplitudeScale,
      speed: seaSpeedScale,
      choppiness: seaChoppinessScale,
      spread: seaSpreadScale,
      chaos: seaChaosScale,
    }),
    [seaAmplitudeScale, seaChaosScale, seaChoppinessScale, seaSpeedScale, seaSpreadScale],
  );
  const ocean = useMemo(
    () => getOceanForVisuals(GAME_CONFIG.ocean, seaState, waterMotionScale, seaTuning),
    [seaState, seaTuning, waterMotionScale],
  );
  const chaos = useMemo(() => {
    const profile = SEA_STATE_PROFILES[seaState];
    const seaIntensity = profile.amplitudeScale * 0.36 + profile.choppinessScale * 0.16;
    return Math.min(
      18,
      Math.max(0.2, seaIntensity * seaTuning.chaos * (0.75 + waterMotionScale * 0.32)),
    );
  }, [seaState, seaTuning.chaos, waterMotionScale]);
  const waterClarity = useMemo(() => {
    const profile = SEA_STATE_PROFILES[seaState];
    const clarityDrop = (seaTuning.choppiness - 1) * 0.08 + (seaTuning.chaos - 1) * 0.07;
    return Math.min(
      0.92,
      Math.max(0.14, profile.clarity - clarityDrop - (waterMotionScale - 1) * 0.08),
    );
  }, [seaState, seaTuning.chaos, seaTuning.choppiness, waterMotionScale]);
  const timeScale = useMemo(() => {
    const profile = SEA_STATE_PROFILES[seaState];
    const baseSpeed = seaTuning.speed * waterMotionScale * profile.speedScale;
    return Math.min(30, Math.max(0.18, 0.78 + baseSpeed * 0.9));
  }, [seaState, seaTuning.speed, waterMotionScale]);
  const glintStrength = useMemo(() => {
    const rainLevel = Math.min(1, rainIntensity / 10);
    const cloudLevel = Math.min(1, cloudCoverage / 2.5);
    const suppression = cloudLevel * 0.5 + cloudDarkness * 0.55 + rainLevel * 0.5;
    return Math.max(0.03, ocean.glintStrength * (0.14 - suppression * 0.08));
  }, [cloudCoverage, cloudDarkness, ocean.glintStrength, rainIntensity]);

  const packed = useMemo(() => packWaveUniforms(ocean), [ocean]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uChoppiness: { value: 1 },
      uChaos: { value: 1 },
      uTimeScale: { value: 1 },
      uWaveA: {
        value: Array.from({ length: SHADER_WAVE_COUNT }, () => new Vector4(0, 1, 0, 0)),
      },
      uWaveDir: {
        value: Array.from({ length: SHADER_WAVE_COUNT }, () => new Vector2(1, 0)),
      },
      uDeepColor: { value: new Color('#0a3550') },
      uShallowColor: { value: new Color('#2f8ab3') },
      uFoamColor: { value: new Color('#bfeeff') },
      uHorizonColor: { value: new Color('#73a8cb') },
      uSunDirection: { value: new Vector3(0, 1, 0) },
      uFresnelPower: { value: 5 },
      uGlintStrength: { value: 0.7 },
      uWaterClarity: { value: 0.7 },
      uRainIntensity: { value: 0 },
      uFoamStrength: { value: 1 },
      uOpacityScale: { value: 1 },
    }),
    [],
  );

  useFrame((_state, dt) => {
    const material = materialRef.current;
    if (!material) {
      return;
    }

    localTimeRef.current += dt;
    const activeUniforms = material.uniforms;
    activeUniforms.uTime.value = localTimeRef.current;
    activeUniforms.uTimeScale.value = timeScale;
    activeUniforms.uChoppiness.value = ocean.choppiness;
    activeUniforms.uChaos.value = chaos;
    const tunedClarity = Math.min(1.2, Math.max(0.05, waterClarity * waterClarityScale));
    activeUniforms.uWaterClarity.value = tunedClarity;
    activeUniforms.uDeepColor.value.set(ocean.colorDeep).multiplyScalar(waterColorDarkness);
    activeUniforms.uShallowColor.value.set(ocean.colorShallow).multiplyScalar(waterColorDarkness);
    activeUniforms.uFoamColor.value.set(ocean.foamColor);
    activeUniforms.uHorizonColor.value.set(ocean.horizonColor).multiplyScalar(waterColorDarkness);
    const dynamicSunDirection = scene.userData.sunDirection;
    if (dynamicSunDirection instanceof Vector3) {
      activeUniforms.uSunDirection.value.copy(dynamicSunDirection).normalize();
    } else {
      activeUniforms.uSunDirection.value
        .set(ocean.sunDirection[0], ocean.sunDirection[1], ocean.sunDirection[2])
        .normalize();
    }
    activeUniforms.uFresnelPower.value = ocean.fresnelPower + 0.45;
    activeUniforms.uGlintStrength.value = glintStrength;
    activeUniforms.uRainIntensity.value = rainIntensity;
    activeUniforms.uFoamStrength.value = waterFoamScale;
    activeUniforms.uOpacityScale.value = waterOpacityScale;

    for (let index = 0; index < SHADER_WAVE_COUNT; index += 1) {
      const waveA = packed.waveA[index] ?? [0, 1, 0, 0];
      const waveDir = packed.waveDir[index] ?? [1, 0];
      activeUniforms.uWaveA.value[index].set(waveA[0], waveA[1], waveA[2], waveA[3]);
      activeUniforms.uWaveDir.value[index].set(waveDir[0], waveDir[1]);
    }

    material.wireframe = wireframeWater;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow frustumCulled={false}>
      <planeGeometry args={[OCEAN_SIZE, OCEAN_SIZE, OCEAN_SEGMENTS, OCEAN_SEGMENTS]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={OCEAN_VERTEX_SHADER}
        fragmentShader={OCEAN_FRAGMENT_SHADER}
        transparent
        depthWrite
        side={FrontSide}
      />
    </mesh>
  );
};
