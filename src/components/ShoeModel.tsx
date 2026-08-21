import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

export default function ShoeModel() {
  const meshRef = useRef<THREE.Mesh>(null);

  // Rotate the model slowly
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2;
      meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      {/* 
        This is a placeholder abstract shape simulating a futuristic shoe.
        In a real scenario, we would use useGLTF('/shoe.glb') to load the model.
      */}
      <mesh ref={meshRef} scale={1.5}>
        <capsuleGeometry args={[1, 3, 4, 16]} />
        <MeshDistortMaterial
          color="#AB55F7"
          emissive="#6b21a8"
          emissiveIntensity={0.5}
          distort={0.4}
          speed={2}
          roughness={0.2}
          metalness={0.8}
        />
        
        {/* Glowing rings */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.5, 0.05, 16, 100]} />
          <meshStandardMaterial color="#D8B4FE" emissive="#D8B4FE" emissiveIntensity={2} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1, 0]}>
          <torusGeometry args={[1.2, 0.02, 16, 100]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={3} />
        </mesh>
      </mesh>
      
      {/* Particles around the shoe */}
      <Sparkles count={100} scale={10} size={4} speed={0.4} color="#D8B4FE" />
    </Float>
  );
}
