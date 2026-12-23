import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { APP_CONFIG } from '@/src/config/app.config';
import type { TrainModelType } from '@/src/types/railway';
import {
  buildProceduralExpressTrain,
  buildProceduralVandeBharatTrain,
} from './proceduralModels';

export interface LoadedTrainModel {
  group: THREE.Group;
  source: 'glb' | 'procedural';
  modelPath: string;
}

/**
 * Modular 3D train model loader.
 *
 * By default in Phase 1 (zero external 404 requests), loads the procedural
 * Indian Express or Vande Bharat placeholder model.
 *
 * When licensed GLB models are placed at:
 *   - public/models/express-train.glb
 *   - public/models/vande-bharat.glb
 * set `useExternalGlb = true` to load them automatically via GLTFLoader with
 * automatic fallback to the procedural model if loading fails.
 */
export async function loadTrainModel(
  type: TrainModelType,
  options: { useExternalGlb?: boolean; maxAnisotropy?: number } = {}
): Promise<LoadedTrainModel> {
  const modelPath =
    type === 'vande-bharat' ? APP_CONFIG.models3d.vandeBharat : APP_CONFIG.models3d.express;
  const maxAnisotropy = options.maxAnisotropy ?? 4;

  if (options.useExternalGlb) {
    try {
      const loader = new GLTFLoader();
      const gltf = await new Promise<THREE.Group>((resolve, reject) => {
        loader.load(
          modelPath,
          (loaded) => resolve(loaded.scene),
          undefined,
          (error) => reject(error)
        );
      });

      gltf.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
      });

      // Normalize height/grounding at y = 0
      const box = new THREE.Box3().setFromObject(gltf);
      const min = box.min;
      gltf.position.y -= min.y;

      return { group: gltf, source: 'glb', modelPath };
    } catch {
      // Fallback cleanly to procedural placeholder model
    }
  }

  const proceduralGroup =
    type === 'vande-bharat'
      ? buildProceduralVandeBharatTrain(maxAnisotropy)
      : buildProceduralExpressTrain(maxAnisotropy);

  return {
    group: proceduralGroup,
    source: 'procedural',
    modelPath,
  };
}
