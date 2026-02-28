import { useFrame, useThree } from '@react-three/fiber';
import { useGameStore } from '../state/useGameStore';
import { updateChaseCamera } from '../systems/chaseCamera';

export const ChaseCamera = () => {
  const camera = useThree((state) => state.camera);

  useFrame((_, dt) => {
    const store = useGameStore.getState();

    const nextCamera = updateChaseCamera(
      dt,
      {
        position: store.boat.position,
        heading: store.boat.heading,
      },
      store.camera,
      store.drainPointerLook(),
    );

    camera.position.set(nextCamera.position[0], nextCamera.position[1], nextCamera.position[2]);
    camera.lookAt(nextCamera.target[0], nextCamera.target[1], nextCamera.target[2]);

    store.setCameraState(nextCamera);
  });

  return null;
};
