const BUOY_POSITIONS: [number, number, number][] = [
  [-170, 0.5, -140],
  [-120, 0.6, 140],
  [-30, 0.4, -185],
  [70, 0.65, 165],
  [145, 0.6, -125],
  [180, 0.55, 20],
  [-185, 0.6, 45],
  [30, 0.5, 185],
];

const ISLANDS: Array<{ position: [number, number, number]; scale: [number, number, number] }> = [
  { position: [-340, -3.5, -270], scale: [75, 42, 68] },
  { position: [290, -3.7, -325], scale: [68, 38, 63] },
  { position: [410, -3.8, 35], scale: [84, 48, 72] },
  { position: [-395, -3.6, 110], scale: [70, 44, 66] },
  { position: [120, -3.9, 420], scale: [96, 50, 74] },
  { position: [-210, -3.8, 390], scale: [72, 40, 62] },
];

export const WorldDecor = () => (
  <group>
    {ISLANDS.map((island) => (
      <group key={island.position.join(':')} position={island.position} scale={island.scale}>
        <mesh receiveShadow>
          <coneGeometry args={[1, 1, 8]} />
          <meshStandardMaterial color="#2f5466" roughness={0.93} metalness={0.02} />
        </mesh>
        <mesh position={[0, 0.12, 0]} scale={[1.2, 0.35, 1.2]} receiveShadow>
          <cylinderGeometry args={[1, 1, 0.4, 9]} />
          <meshStandardMaterial color="#4d6d57" roughness={0.88} metalness={0.03} />
        </mesh>
      </group>
    ))}

    {BUOY_POSITIONS.map((position) => (
      <group key={position.join(':')} position={position}>
        <mesh castShadow>
          <cylinderGeometry args={[0.4, 0.55, 1.8, 12]} />
          <meshStandardMaterial color="#ff9f43" roughness={0.42} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.15, 0]} castShadow>
          <sphereGeometry args={[0.45, 14, 14]} />
          <meshStandardMaterial color="#ffe2bf" emissive="#ff9d2f" emissiveIntensity={0.15} />
        </mesh>
      </group>
    ))}
  </group>
);
