import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text3D, Center, Float } from '@react-three/drei';
import * as THREE from 'three';
import { sceneConfig } from '../../config/sceneConfig';

export function ChromeLogo() {
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (!materialRef.current) return;
    const t = state.clock.getElapsedTime();
    materialRef.current.roughness = 0.1 + Math.sin(t * 2) * 0.05;
  });

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5} floatingRange={[-0.1, 0.1]}>
      <Center position={[0, 2, -1]}>
        <Text3D
          font="https://cdn.jsdelivr.net/npm/three/examples/fonts/helvetiker_bold.typeface.json"
          size={1.5}
          height={0.4}
          curveSegments={12}
          bevelEnabled
          bevelThickness={0.02}
          bevelSize={0.02}
          bevelOffset={0}
          bevelSegments={5}
        >
          SEMO
          <meshStandardMaterial
            ref={materialRef}
            color="#ffffff"
            metalness={1}
            roughness={0.1}
            envMapIntensity={2}
          />
        </Text3D>
      </Center>
      <mesh position={[0, 2.2, -1.5]}>
        <planeGeometry args={[8, 3]} />
        <meshBasicMaterial color={sceneConfig.lighting.spotLightColor} transparent opacity={0.15} />
      </mesh>
    </Float>
  );
}
