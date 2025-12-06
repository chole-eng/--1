import * as THREE from 'three';
import { TREE_DIMENSIONS } from '../constants';

// Helper to get a random point in a sphere
export const getRandomSpherePoint = (radius: number): THREE.Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
};

// Helper to get a point on a cone surface (Christmas tree shape)
export const getConePoint = (height: number, radiusBottom: number, yNormalized: number): THREE.Vector3 => {
  // yNormalized is 0 (bottom) to 1 (top)
  const y = (yNormalized - 0.5) * height; // Center vertically
  const currentRadius = radiusBottom * (1 - yNormalized);
  const angle = Math.random() * Math.PI * 2;
  const x = Math.cos(angle) * currentRadius;
  const z = Math.sin(angle) * currentRadius;
  return new THREE.Vector3(x, y, z);
};

// Spiral distribution for better aesthetics
export const getSpiralConePoint = (height: number, radiusBottom: number, index: number, total: number): THREE.Vector3 => {
  const yNormalized = index / total;
  const y = (yNormalized * height) - (height / 2);
  const currentRadius = radiusBottom * (1 - yNormalized);
  const angle = index * 137.5 * (Math.PI / 180); // Golden angle
  const x = Math.cos(angle) * currentRadius;
  const z = Math.sin(angle) * currentRadius;
  
  // Add slight noise
  return new THREE.Vector3(
    x + (Math.random() - 0.5) * 0.5,
    y + (Math.random() - 0.5) * 0.5,
    z + (Math.random() - 0.5) * 0.5
  );
};
