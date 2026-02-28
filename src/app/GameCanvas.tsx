import { Canvas } from '@react-three/fiber';
import { ACESFilmicToneMapping } from 'three';
import { GameScene } from '../game/features/GameScene';

export const GameCanvas = () => (
  <Canvas
    shadows
    dpr={[1, 2]}
    camera={{ fov: 58, near: 0.1, far: 1200, position: [0, 8, 18] }}
    gl={{ antialias: true, powerPreference: 'high-performance' }}
    onCreated={({ gl }) => {
      gl.toneMapping = ACESFilmicToneMapping;
      gl.toneMappingExposure = 0.62;
    }}
  >
    <GameScene />
  </Canvas>
);
