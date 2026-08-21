import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneConfig } from '../../config/sceneConfig';

export function EnergyPulse() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    const scale = 1 + Math.sin(t * 2) * 0.2;
    meshRef.current.scale.set(scale, scale, scale);
    meshRef.current.rotation.z = t * 0.5;

    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    material.emissiveIntensity = 2 + Math.sin(t * 4);
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -2]}>
      <torusGeometry args={[3, 0.05, 16, 100]} />
      <meshStandardMaterial
        color={sceneConfig.lighting.spotLightColor}
        emissive={sceneConfig.lighting.spotLightColor}
        emissiveIntensity={2}
        transparent
        opacity={0.8}
      />
    </mesh>
  );
}
