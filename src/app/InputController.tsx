import { useEffect } from 'react';
import { useGameStore } from '../game/state/useGameStore';
import { createInputSystem } from '../game/systems/input';

export const InputController = () => {
  useEffect(() => {
    const inputSystem = createInputSystem(window, {
      onDigitalInput: (patch) => {
        useGameStore.getState().setDigitalInput(patch);
      },
      onPointerDelta: (deltaX, deltaY) => {
        useGameStore.getState().accumulatePointerDelta(deltaX, deltaY);
      },
      onZoom: (delta) => {
        useGameStore.getState().accumulateZoom(delta);
      },
      onOrbitingChange: (orbiting) => {
        useGameStore.getState().setOrbiting(orbiting);
      },
      onReset: () => {
        useGameStore.getState().requestReset();
      },
      onBlur: () => {
        useGameStore.getState().clearActiveInput();
      },
    });

    const onToggleKey = (event: KeyboardEvent): void => {
      const state = useGameStore.getState();

      if (event.code === 'KeyP') {
        state.setPaused(!state.debug.paused);
      }
      if (event.code === 'Backquote') {
        state.toggleDebugFlag('showPhysics');
      }
      if (event.code === 'KeyH') {
        state.toggleDebugFlag('showHud');
      }
      if (event.code === 'KeyF') {
        state.toggleDebugFlag('wireframeWater');
      }
      if (event.code === 'Digit1') {
        state.setSeaState('calm');
      }
      if (event.code === 'Digit2') {
        state.setSeaState('normal');
      }
      if (event.code === 'Digit3') {
        state.setSeaState('storm');
      }
      if (event.code === 'Digit4') {
        state.toggleDayCycleAuto();
        event.preventDefault();
      }
      if (event.code === 'Digit5') {
        state.adjustDayCycleSpeed(-0.1);
        event.preventDefault();
      }
      if (event.code === 'Digit6') {
        state.adjustDayCycleSpeed(0.1);
        event.preventDefault();
      }
      if (event.code === 'BracketLeft') {
        state.adjustDriveScale(-0.1);
        event.preventDefault();
      }
      if (event.code === 'BracketRight') {
        state.adjustDriveScale(0.1);
        event.preventDefault();
      }
      if (event.code === 'Minus' || event.code === 'NumpadSubtract') {
        state.adjustWaterMotionScale(-0.1);
        event.preventDefault();
      }
      if (event.code === 'Equal' || event.code === 'NumpadAdd') {
        state.adjustWaterMotionScale(0.1);
        event.preventDefault();
      }
      if (event.code === 'Digit0') {
        state.resetTunables();
      }
      if (event.code === 'KeyQ') {
        state.adjustSeaAmplitudeScale(-0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyE') {
        state.adjustSeaAmplitudeScale(0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyZ') {
        state.adjustSeaSpeedScale(-0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyC') {
        state.adjustSeaSpeedScale(0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyV') {
        state.adjustSeaChoppinessScale(-0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyB') {
        state.adjustSeaChoppinessScale(0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyN') {
        state.adjustSeaSpreadScale(-0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyM') {
        state.adjustSeaSpreadScale(0.1);
        event.preventDefault();
      }
      if (event.code === 'Comma') {
        state.adjustSeaChaosScale(-0.1);
        event.preventDefault();
      }
      if (event.code === 'Period') {
        state.adjustSeaChaosScale(0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyG') {
        state.adjustRainIntensity(-0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyT') {
        state.adjustRainIntensity(0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyY') {
        state.adjustRainSpeedScale(-0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyU') {
        state.adjustRainSpeedScale(0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyJ') {
        state.adjustCloudCoverage(-0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyK') {
        state.adjustCloudCoverage(0.1);
        event.preventDefault();
      }
      if (event.code === 'Digit8') {
        state.adjustCloudSizeScale(-0.1);
        event.preventDefault();
      }
      if (event.code === 'Digit9') {
        state.adjustCloudSizeScale(0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyO') {
        state.adjustCloudDarkness(-0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyL') {
        state.adjustCloudDarkness(0.1);
        event.preventDefault();
      }
      if (event.code === 'KeyX') {
        state.resetTunables();
      }
    };

    window.addEventListener('keydown', onToggleKey);

    return () => {
      inputSystem.dispose();
      window.removeEventListener('keydown', onToggleKey);
    };
  }, []);

  return null;
};
