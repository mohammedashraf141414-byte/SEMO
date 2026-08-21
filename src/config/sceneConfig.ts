// 3D Scene Configuration
// Centralized settings to easily swap models, lighting, and animations.
// To use your own shoe model: place it in public/ and change url to '/your-model.glb'

export const sceneConfig = {
  model: {
    url: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/shoe/model.gltf',
    scale: 2,
    position: [0, 0, 0] as [number, number, number],
    rotation: [0, -Math.PI / 4, 0] as [number, number, number],
    floating: {
      speed: 1.5,
      rotationIntensity: 0.5,
      floatIntensity: 2,
    }
  },
  lighting: {
    ambientIntensity: 1,
    spotLightColor: '#AB55F7',
    spotLightIntensity: 500,
  },
  particles: {
    count: 100,
    color: '#D8B4FE',
    scale: 2,
    speed: 0.2,
  }
};
