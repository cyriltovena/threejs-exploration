export const clamp = (value: number, min: number, max: number): number => {
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
};

export const damp = (current: number, target: number, lambda: number, dt: number): number => {
  const t = 1 - Math.exp(-lambda * dt);
  return current + (target - current) * t;
};

export const normalize2 = (x: number, y: number): [number, number] => {
  const length = Math.hypot(x, y);
  if (length < 1e-6) {
    return [1, 0];
  }
  return [x / length, y / length];
};

export const toHeadingRadians = (x: number, z: number): number => Math.atan2(x, z);
