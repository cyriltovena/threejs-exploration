import type { InputState } from '../types';

const KEY_BINDINGS: Record<
  string,
  keyof Pick<
    InputState,
    'throttleForward' | 'throttleReverse' | 'steerLeft' | 'steerRight' | 'brake' | 'boost'
  >
> = {
  KeyW: 'throttleForward',
  ArrowUp: 'throttleForward',
  KeyS: 'throttleReverse',
  ArrowDown: 'throttleReverse',
  KeyA: 'steerLeft',
  ArrowLeft: 'steerLeft',
  KeyD: 'steerRight',
  ArrowRight: 'steerRight',
  Space: 'brake',
  ShiftLeft: 'boost',
};

export interface InputSystemCallbacks {
  onDigitalInput: (patch: Partial<InputState>) => void;
  onPointerDelta: (deltaX: number, deltaY: number) => void;
  onZoom: (delta: number) => void;
  onOrbitingChange: (orbiting: boolean) => void;
  onReset: () => void;
  onBlur: () => void;
}

export interface InputSystem {
  dispose: () => void;
}

export const createInputSystem = (target: Window, callbacks: InputSystemCallbacks): InputSystem => {
  let orbiting = false;

  const onKeyDown = (event: KeyboardEvent): void => {
    const binding = KEY_BINDINGS[event.code];
    if (binding) {
      callbacks.onDigitalInput({ [binding]: true });
      event.preventDefault();
      return;
    }

    if (event.code === 'KeyR') {
      callbacks.onReset();
      event.preventDefault();
    }
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    const binding = KEY_BINDINGS[event.code];
    if (!binding) {
      return;
    }

    callbacks.onDigitalInput({ [binding]: false });
    event.preventDefault();
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 2) {
      return;
    }

    orbiting = true;
    callbacks.onOrbitingChange(true);
    event.preventDefault();
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!orbiting) {
      return;
    }

    callbacks.onPointerDelta(event.movementX, event.movementY);
    event.preventDefault();
  };

  const onPointerUp = (event: PointerEvent): void => {
    if (event.button !== 2) {
      return;
    }

    orbiting = false;
    callbacks.onOrbitingChange(false);
    event.preventDefault();
  };

  const onWheel = (event: WheelEvent): void => {
    callbacks.onZoom(event.deltaY);
    event.preventDefault();
  };

  const onContextMenu = (event: MouseEvent): void => {
    event.preventDefault();
  };

  const onBlur = (): void => {
    orbiting = false;
    callbacks.onOrbitingChange(false);
    callbacks.onBlur();
  };

  target.addEventListener('keydown', onKeyDown, { passive: false });
  target.addEventListener('keyup', onKeyUp, { passive: false });
  target.addEventListener('pointerdown', onPointerDown, { passive: false });
  target.addEventListener('pointermove', onPointerMove, { passive: false });
  target.addEventListener('pointerup', onPointerUp, { passive: false });
  target.addEventListener('wheel', onWheel, { passive: false });
  target.addEventListener('contextmenu', onContextMenu);
  target.addEventListener('blur', onBlur);

  return {
    dispose: () => {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('pointerdown', onPointerDown);
      target.removeEventListener('pointermove', onPointerMove);
      target.removeEventListener('pointerup', onPointerUp);
      target.removeEventListener('wheel', onWheel);
      target.removeEventListener('contextmenu', onContextMenu);
      target.removeEventListener('blur', onBlur);
    },
  };
};
