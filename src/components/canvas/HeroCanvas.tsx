import { Canvas } from '@react-three/fiber';
import { Environment, PerspectiveCamera } from '@react-three/drei';
import { Suspense } from 'react';
import { ShoeModel } from './ShoeModel';
import { ChromeLogo } from './ChromeLogo';
import { Particles } from './Particles';
import { EnergyPulse } from './EnergyPulse';
import { sceneConfig } from '../../config/sceneConfig';

export default function HeroCanvas() {
  return (
    <div className="absolute inset-0 w-full h-full z-0">
      <Canvas dpr={[1, 2]} gl={{ antialias: true, alpha: false }}>
        <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={45} />
        <color attach="background" args={['#0a0a0a']} />

        {/* Lighting */}
        <ambientLight intensity={sceneConfig.lighting.ambientIntensity} />
        <spotLight
          position={[5, 5, 5]}
          angle={0.15}
          penumbra={1}
          intensity={sceneConfig.lighting.spotLightIntensity}
          color={sceneConfig.lighting.spotLightColor}
          castShadow
        />
        <pointLight position={[-5, -5, -5]} intensity={200} color="#D8B4FE" />
        <pointLight position={[0, 3, 3]} intensity={100} color="#AB55F7" />

        {/* 3D Scene */}
        <Suspense fallback={null}>
          <Environment preset="city" />
          <ShoeModel />
          <ChromeLogo />
          <Particles />
          <EnergyPulse />
        </Suspense>
      </Canvas>
    </div>
  );
}
