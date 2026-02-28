import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { GAME_CONFIG } from '../config/gameConfig';

export const WorldBounds = () => {
  const { minX, maxX, minZ, maxZ, wallHeight } = GAME_CONFIG.worldBounds;
  const halfX = (maxX - minX) / 2;
  const halfZ = (maxZ - minZ) / 2;
  const centerX = (maxX + minX) / 2;
  const centerZ = (maxZ + minZ) / 2;
  const wallThickness = 2;

  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider
        args={[halfX, wallHeight, wallThickness]}
        position={[centerX, wallHeight - 1.5, maxZ + wallThickness]}
      />
      <CuboidCollider
        args={[halfX, wallHeight, wallThickness]}
        position={[centerX, wallHeight - 1.5, minZ - wallThickness]}
      />
      <CuboidCollider
        args={[wallThickness, wallHeight, halfZ]}
        position={[maxX + wallThickness, wallHeight - 1.5, centerZ]}
      />
      <CuboidCollider
        args={[wallThickness, wallHeight, halfZ]}
        position={[minX - wallThickness, wallHeight - 1.5, centerZ]}
      />
      <CuboidCollider args={[halfX, 0.5, halfZ]} position={[centerX, -10, centerZ]} />
    </RigidBody>
  );
};
