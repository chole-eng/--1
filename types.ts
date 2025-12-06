import * as THREE from 'three';

export enum TreeState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE',
}

export type OrnamentType = 'gold' | 'red_velvet' | 'photo';

export interface OrnamentData {
  id: string;
  type: OrnamentType;
  scale: number;
  scatterPosition: THREE.Vector3;
  treePosition: THREE.Vector3;
  textureUrl?: string; // Only for photo type
  rotationOffset: THREE.Euler;
}

export interface NeedleData {
  id: number;
  scatterPosition: THREE.Vector3;
  treePosition: THREE.Vector3;
  scale: number;
  rotation: THREE.Euler;
}

export interface LightData {
  id: number;
  scatterPosition: THREE.Vector3;
  treePosition: THREE.Vector3;
  color: string;
  speed: number; // For blinking/breathing
  phase: number;
}
