import { Physics } from '@react-three/rapier';
import { Boat } from './Boat';
import { ChaseCamera } from './ChaseCamera';
import { Lighting } from './Lighting';
import { Ocean } from './Ocean';
import { PostEffects } from './PostEffects';
import { Weather } from './Weather';
import { WorldBounds } from './WorldBounds';
import { WorldDecor } from './WorldDecor';
import { useGameStore } from '../state/useGameStore';

export const GameScene = () => {
  const showPhysics = useGameStore((state) => state.debug.showPhysics);

  return (
    <>
      <color attach="background" args={['#82abc8']} />
      <fog attach="fog" args={['#5a82a1', 240, 1800]} />

      <Lighting />
      <Ocean />
      <Weather />
      <WorldDecor />

      <Physics gravity={[0, -9.81, 0]} timeStep="vary" debug={showPhysics}>
        <WorldBounds />
        <Boat />
      </Physics>

      <ChaseCamera />
      <PostEffects />
    </>
  );
};
