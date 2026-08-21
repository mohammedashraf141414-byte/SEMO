import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { sceneConfig } from '../../config/sceneConfig';

export function ShoeModel() {
  const group = useRef<THREE.Group>(null);
  const { scene } = useGLTF(sceneConfig.model.url);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.getElapsedTime();

    // Smooth floating
    group.current.position.y = Math.sin(t * sceneConfig.model.floating.speed) * 0.1 * sceneConfig.model.floating.floatIntensity;

    // Mouse parallax rotation
    const targetRotationY = (state.pointer.x * Math.PI) / 4;
    const targetRotationX = (state.pointer.y * Math.PI) / 8;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, targetRotationY + (t * 0.2), 0.1);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -targetRotationX, 0.1);

    // Breathing scale
    const scaleFactor = 1 + Math.sin(t * 2) * 0.01;
    group.current.scale.setScalar(sceneConfig.model.scale * scaleFactor);
  });

  return (
    <group ref={group} position={sceneConfig.model.position} rotation={sceneConfig.model.rotation}>
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload(sceneConfig.model.url);
