import { type ReactNode, useMemo, useState } from 'react';
import { useGameStore } from '../game/state/useGameStore';
import { SEA_STATE_PROFILES } from '../game/systems/seaState';

const toDegrees = (radians: number): number => ((radians * 180) / Math.PI + 360) % 360;

// Maps a normalised day-cycle time [0, 1) to a human-readable period label.
const dayPeriodLabel = (time: number): string => {
  const t = ((time % 1) + 1) % 1;
  if (t < 0.2) return 'Morning';
  if (t < 0.35) return 'Noon';
  if (t < 0.55) return 'Afternoon';
  if (t < 0.72) return 'Sunset';
  return 'Night';
};

const HudStack = ({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) => (
  <details className="hud__stack" open={defaultOpen}>
    <summary className="hud__stack-summary">{title}</summary>
    <div className="hud__stack-content">{children}</div>
  </details>
);

export const Hud = () => {
  type HudTab = 'play' | 'ocean' | 'atmosphere' | 'weather' | 'debug';

  const boat = useGameStore((state) => state.boat);
  const cameraDistance = useGameStore((state) => state.camera.distance);
  const debug = useGameStore((state) => state.debug);
  const seaState = useGameStore((state) => state.seaState);
  const driveScale = useGameStore((state) => state.driveScale);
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
  const rainSpeedScale = useGameStore((state) => state.rainSpeedScale);
  const dayCycleSpeed = useGameStore((state) => state.dayCycleSpeed);
  const dayCycleTime = useGameStore((state) => state.dayCycleTime);
  const dayCycleAuto = useGameStore((state) => state.dayCycleAuto);
  const cloudCoverage = useGameStore((state) => state.cloudCoverage);
  const cloudSizeScale = useGameStore((state) => state.cloudSizeScale);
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
  const cloudOpacityScale = useGameStore((state) => state.cloudOpacityScale);
  const cloudBrightness = useGameStore((state) => state.cloudBrightness);
  const [activeTab, setActiveTab] = useState<HudTab>('ocean');

  const heading = useMemo(() => Math.round(toDegrees(boat.heading)), [boat.heading]);

  if (!debug.showHud) {
    return (
      <div className="hud hud--minimal">
        <button
          type="button"
          className="hud__action"
          onClick={() => useGameStore.getState().toggleDebugFlag('showHud')}
        >
          Show HUD (H)
        </button>
      </div>
    );
  }

  return (
    <div className="hud">
      <div className="hud__panel hud__panel--left">
        <h1 className="hud__title">Boat Drift</h1>
        <p className="hud__subtitle">Arcade ocean prototype powered by Three.js + Rapier</p>

        <div className="hud__stats">
          <div className="hud__stat">
            <span className="hud__label">Speed</span>
            <strong>{boat.speed.toFixed(1)} m/s</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Forward</span>
            <strong>{boat.forwardSpeed.toFixed(1)} m/s</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Heading</span>
            <strong>{heading} deg</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Wave Height</span>
            <strong>{boat.waveHeight.toFixed(2)} m</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Camera</span>
            <strong>{cameraDistance.toFixed(1)} m</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Sea State</span>
            <strong>{SEA_STATE_PROFILES[seaState].label}</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Drive Scale</span>
            <strong>{driveScale.toFixed(2)}x</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Water Motion</span>
            <strong>{waterMotionScale.toFixed(2)}x</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Daylight</span>
            <strong>{dayCycleSpeed.toFixed(2)}x</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Time Of Day</span>
            <strong>{dayPeriodLabel(dayCycleTime)}</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Rain</span>
            <strong>{rainIntensity.toFixed(2)}x</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Clouds</span>
            <strong>{cloudCoverage.toFixed(2)}x</strong>
          </div>
          <div className="hud__stat">
            <span className="hud__label">Cloud Size</span>
            <strong>{cloudSizeScale.toFixed(2)}x</strong>
          </div>
        </div>
      </div>

      <div className="hud__panel hud__panel--right">
        <div className="hud__tabs" role="tablist" aria-label="HUD sections">
          <button
            type="button"
            className={`hud__tab ${activeTab === 'play' ? 'hud__tab--active' : ''}`}
            onClick={() => setActiveTab('play')}
            role="tab"
            aria-selected={activeTab === 'play'}
          >
            <span className="hud__tab-icon">PL</span>
            <span className="hud__tab-label">Play</span>
          </button>
          <button
            type="button"
            className={`hud__tab ${activeTab === 'ocean' ? 'hud__tab--active' : ''}`}
            onClick={() => setActiveTab('ocean')}
            role="tab"
            aria-selected={activeTab === 'ocean'}
          >
            <span className="hud__tab-icon">OC</span>
            <span className="hud__tab-label">Ocean</span>
          </button>
          <button
            type="button"
            className={`hud__tab ${activeTab === 'atmosphere' ? 'hud__tab--active' : ''}`}
            onClick={() => setActiveTab('atmosphere')}
            role="tab"
            aria-selected={activeTab === 'atmosphere'}
          >
            <span className="hud__tab-icon">AT</span>
            <span className="hud__tab-label">Atmos</span>
          </button>
          <button
            type="button"
            className={`hud__tab ${activeTab === 'weather' ? 'hud__tab--active' : ''}`}
            onClick={() => setActiveTab('weather')}
            role="tab"
            aria-selected={activeTab === 'weather'}
          >
            <span className="hud__tab-icon">WX</span>
            <span className="hud__tab-label">Weather</span>
          </button>
          <button
            type="button"
            className={`hud__tab ${activeTab === 'debug' ? 'hud__tab--active' : ''}`}
            onClick={() => setActiveTab('debug')}
            role="tab"
            aria-selected={activeTab === 'debug'}
          >
            <span className="hud__tab-icon">DB</span>
            <span className="hud__tab-label">Debug</span>
          </button>
        </div>

        {activeTab === 'play' && (
          <HudStack title="Play & Controls" defaultOpen>
            <div className="hud__actions">
              <button
                type="button"
                className="hud__action"
                onClick={() => useGameStore.getState().setSeaState('calm')}
              >
                Calm (1)
              </button>
              <button
                type="button"
                className="hud__action"
                onClick={() => useGameStore.getState().setSeaState('normal')}
              >
                Normal (2)
              </button>
              <button
                type="button"
                className="hud__action"
                onClick={() => useGameStore.getState().setSeaState('storm')}
              >
                Storm (3)
              </button>
              <button
                type="button"
                className="hud__action"
                onClick={() => useGameStore.getState().toggleDayCycleAuto()}
              >
                {dayCycleAuto ? 'Daylight: Auto (4)' : 'Daylight: Manual (4)'}
              </button>
              <button
                type="button"
                className="hud__action"
                onClick={() => useGameStore.getState().resetTunables()}
              >
                Reset All Tuning (0 / X)
              </button>
            </div>

            <ul className="hud__list">
              <li>`W/S` throttle</li>
              <li>`A/D` steer</li>
              <li>`Space` brake</li>
              <li>`Shift` boost</li>
              <li>`Right mouse drag` orbit camera</li>
              <li>`Mouse wheel` zoom</li>
              <li>`R` reset boat</li>
              <li>`1/2/3` calm/normal/storm sea</li>
              <li>`4` toggle daylight auto/manual</li>
              <li>`5/6` daylight speed down/up</li>
              <li>`[/]` drive tuning down/up</li>
              <li>`-/=` water motion down/up</li>
              <li>`Q/E` wave amplitude down/up</li>
              <li>`Z/C` wave speed down/up</li>
              <li>`V/B` choppiness down/up</li>
              <li>`N/M` spread down/up</li>
              <li>`,`/`.` chaos down/up</li>
              <li>`G/T` rain amount down/up</li>
              <li>`Y/U` rain speed down/up</li>
              <li>`J/K` cloud cover down/up</li>
              <li>`8/9` cloud size down/up</li>
              <li>`O/L` cloud darkness down/up</li>
            </ul>
          </HudStack>
        )}

        {activeTab === 'ocean' && (
          <HudStack title="Ocean Dynamics & Look" defaultOpen>
            <div className="hud__sliders">
              <label className="hud__slider">
                <span className="hud__slider-label">Drive Scale {driveScale.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0.1}
                  max={10}
                  step={0.05}
                  value={driveScale}
                  onChange={(event) =>
                    useGameStore.getState().setDriveScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Water Motion {waterMotionScale.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.1}
                  max={10}
                  step={0.05}
                  value={waterMotionScale}
                  onChange={(event) =>
                    useGameStore.getState().setWaterMotionScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Amplitude {seaAmplitudeScale.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0.1}
                  max={10}
                  step={0.05}
                  value={seaAmplitudeScale}
                  onChange={(event) =>
                    useGameStore.getState().setSeaAmplitudeScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Speed {seaSpeedScale.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0.1}
                  max={10}
                  step={0.05}
                  value={seaSpeedScale}
                  onChange={(event) =>
                    useGameStore.getState().setSeaSpeedScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Choppiness {seaChoppinessScale.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.1}
                  max={10}
                  step={0.05}
                  value={seaChoppinessScale}
                  onChange={(event) =>
                    useGameStore.getState().setSeaChoppinessScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Spread {seaSpreadScale.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0.1}
                  max={200}
                  step={0.05}
                  value={seaSpreadScale}
                  onChange={(event) =>
                    useGameStore.getState().setSeaSpreadScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Chaos {seaChaosScale.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0.1}
                  max={10}
                  step={0.05}
                  value={seaChaosScale}
                  onChange={(event) =>
                    useGameStore.getState().setSeaChaosScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Water Clarity {waterClarityScale.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={3}
                  step={0.01}
                  value={waterClarityScale}
                  onChange={(event) =>
                    useGameStore.getState().setWaterClarityScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Water Opacity {waterOpacityScale.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.2}
                  max={2.5}
                  step={0.02}
                  value={waterOpacityScale}
                  onChange={(event) =>
                    useGameStore.getState().setWaterOpacityScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Foam Strength {waterFoamScale.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0}
                  max={4}
                  step={0.05}
                  value={waterFoamScale}
                  onChange={(event) =>
                    useGameStore.getState().setWaterFoamScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Water Darkness {waterColorDarkness.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.2}
                  max={2.5}
                  step={0.02}
                  value={waterColorDarkness}
                  onChange={(event) =>
                    useGameStore.getState().setWaterColorDarkness(Number(event.currentTarget.value))
                  }
                />
              </label>
            </div>
          </HudStack>
        )}

        {activeTab === 'atmosphere' && (
          <HudStack title="Atmosphere & Sun" defaultOpen>
            <div className="hud__sliders">
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Daylight Speed {dayCycleSpeed.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={20}
                  step={0.05}
                  value={dayCycleSpeed}
                  onChange={(event) =>
                    useGameStore.getState().setDayCycleSpeed(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Daylight Time {dayCycleTime.toFixed(2)} ({dayPeriodLabel(dayCycleTime)})
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={dayCycleTime}
                  onChange={(event) =>
                    useGameStore.getState().setDayCycleTime(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Sky Turbidity {skyTurbidityScale.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={6}
                  step={0.05}
                  value={skyTurbidityScale}
                  onChange={(event) =>
                    useGameStore.getState().setSkyTurbidityScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Sky Rayleigh {skyRayleighScale.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={6}
                  step={0.05}
                  value={skyRayleighScale}
                  onChange={(event) =>
                    useGameStore.getState().setSkyRayleighScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Sky Mie {skyMieScale.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0.05}
                  max={6}
                  step={0.05}
                  value={skyMieScale}
                  onChange={(event) =>
                    useGameStore.getState().setSkyMieScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Day Exposure {skyExposureDay.toFixed(2)}</span>
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.01}
                  value={skyExposureDay}
                  onChange={(event) =>
                    useGameStore.getState().setSkyExposureDay(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Night Exposure {skyExposureNight.toFixed(2)}
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={1.2}
                  step={0.01}
                  value={skyExposureNight}
                  onChange={(event) =>
                    useGameStore.getState().setSkyExposureNight(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Sun Intensity {sunIntensityScale.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={6}
                  step={0.05}
                  value={sunIntensityScale}
                  onChange={(event) =>
                    useGameStore.getState().setSunIntensityScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Sun Hue Shift {sunWarmthShift.toFixed(3)}</span>
                <input
                  type="range"
                  min={-0.2}
                  max={0.2}
                  step={0.005}
                  value={sunWarmthShift}
                  onChange={(event) =>
                    useGameStore.getState().setSunWarmthShift(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Fill Light {fillLightScale.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0.05}
                  max={6}
                  step={0.05}
                  value={fillLightScale}
                  onChange={(event) =>
                    useGameStore.getState().setFillLightScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Ambient Light {ambientLightScale.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={6}
                  step={0.05}
                  value={ambientLightScale}
                  onChange={(event) =>
                    useGameStore.getState().setAmbientLightScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Shadow Bias {shadowBias.toFixed(5)}</span>
                <input
                  type="range"
                  min={-0.002}
                  max={0.002}
                  step={0.00001}
                  value={shadowBias}
                  onChange={(event) =>
                    useGameStore.getState().setShadowBias(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Shadow Normal Bias {shadowNormalBias.toFixed(4)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={0.1}
                  step={0.0005}
                  value={shadowNormalBias}
                  onChange={(event) =>
                    useGameStore.getState().setShadowNormalBias(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Shadow Softness {shadowSoftness.toFixed(2)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={12}
                  step={0.1}
                  value={shadowSoftness}
                  onChange={(event) =>
                    useGameStore.getState().setShadowSoftness(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Shadow Strength {shadowStrength.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.01}
                  value={shadowStrength}
                  onChange={(event) =>
                    useGameStore.getState().setShadowStrength(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Shadow Map {Math.round(shadowMapSize)} px</span>
                <input
                  type="range"
                  min={256}
                  max={4096}
                  step={128}
                  value={shadowMapSize}
                  onChange={(event) =>
                    useGameStore.getState().setShadowMapSize(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Shadow Near {shadowCameraNear.toFixed(2)}</span>
                <input
                  type="range"
                  min={0.1}
                  max={50}
                  step={0.1}
                  value={shadowCameraNear}
                  onChange={(event) =>
                    useGameStore.getState().setShadowCameraNear(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Shadow Far {shadowCameraFar.toFixed(0)}</span>
                <input
                  type="range"
                  min={20}
                  max={2000}
                  step={1}
                  value={shadowCameraFar}
                  onChange={(event) =>
                    useGameStore.getState().setShadowCameraFar(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Shadow Coverage {shadowCameraExtent.toFixed(0)}
                </span>
                <input
                  type="range"
                  min={20}
                  max={600}
                  step={1}
                  value={shadowCameraExtent}
                  onChange={(event) =>
                    useGameStore.getState().setShadowCameraExtent(Number(event.currentTarget.value))
                  }
                />
              </label>
            </div>
          </HudStack>
        )}

        {activeTab === 'weather' && (
          <HudStack title="Weather & Clouds" defaultOpen>
            <div className="hud__sliders">
              <label className="hud__slider">
                <span className="hud__slider-label">Rain Amount {rainIntensity.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.05}
                  value={rainIntensity}
                  onChange={(event) =>
                    useGameStore.getState().setRainIntensity(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Rain Speed {rainSpeedScale.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0.1}
                  max={10}
                  step={0.05}
                  value={rainSpeedScale}
                  onChange={(event) =>
                    useGameStore.getState().setRainSpeedScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Cloud Cover {cloudCoverage.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0}
                  max={5}
                  step={0.05}
                  value={cloudCoverage}
                  onChange={(event) =>
                    useGameStore.getState().setCloudCoverage(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">Cloud Size {cloudSizeScale.toFixed(2)}x</span>
                <input
                  type="range"
                  min={0.4}
                  max={6}
                  step={0.05}
                  value={cloudSizeScale}
                  onChange={(event) =>
                    useGameStore.getState().setCloudSizeScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Cloud Darkness {(cloudDarkness * 100).toFixed(0)}%
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={cloudDarkness}
                  onChange={(event) =>
                    useGameStore.getState().setCloudDarkness(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Cloud Opacity {cloudOpacityScale.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0}
                  max={4}
                  step={0.05}
                  value={cloudOpacityScale}
                  onChange={(event) =>
                    useGameStore.getState().setCloudOpacityScale(Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="hud__slider">
                <span className="hud__slider-label">
                  Cloud Brightness {cloudBrightness.toFixed(2)}x
                </span>
                <input
                  type="range"
                  min={0.2}
                  max={2.5}
                  step={0.02}
                  value={cloudBrightness}
                  onChange={(event) =>
                    useGameStore.getState().setCloudBrightness(Number(event.currentTarget.value))
                  }
                />
              </label>
            </div>
          </HudStack>
        )}

        {activeTab === 'debug' && (
          <HudStack title="Debug" defaultOpen>
            <div className="hud__actions">
              <button
                type="button"
                className="hud__action"
                onClick={() => useGameStore.getState().setPaused(!debug.paused)}
              >
                {debug.paused ? 'Resume (P)' : 'Pause (P)'}
              </button>
              <button
                type="button"
                className="hud__action"
                onClick={() => useGameStore.getState().toggleDebugFlag('wireframeWater')}
              >
                Water Wireframe (F)
              </button>
              <button
                type="button"
                className="hud__action"
                onClick={() => useGameStore.getState().toggleDebugFlag('showPhysics')}
              >
                Physics Debug (`)
              </button>
              <button
                type="button"
                className="hud__action"
                onClick={() => useGameStore.getState().toggleDebugFlag('showHud')}
              >
                Hide HUD (H)
              </button>
            </div>
          </HudStack>
        )}
      </div>
    </div>
  );
};
