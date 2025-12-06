import React, { useLayoutEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState, LightData } from '../types';
import { ANIMATION_CONFIG } from '../constants';

interface FairyLightsProps {
  lights: LightData[];
  treeState: TreeState;
}

const FairyLights: React.FC<FairyLightsProps> = ({ lights, treeState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const tempObject = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  // Update logic
  useFrame((state) => {
    if (!meshRef.current) return;

    const time = state.clock.getElapsedTime();
    const isTree = treeState === TreeState.TREE_SHAPE;

    lights.forEach((light, i) => {
      // 1. Calculate Position
      const targetPos = isTree ? light.treePosition : light.scatterPosition;
      
      // We assume the data holds current interpolated position in a real physics engine,
      // but here we cheat slightly by re-calculating the lerp in the loop for visual simplicity
      // In a pure robust system, we'd store 'currentPos' in a ref array.
      // For this visual effect, we utilize the fact that we render often.
      
      // Note: To properly animate InstancedMesh positions smoothly without React state updates per frame,
      // we need to read the current matrix, extract position, lerp, and set back.
      
      meshRef.current!.getMatrixAt(i, tempObject.matrix);
      tempObject.matrix.decompose(tempObject.position, tempObject.quaternion, tempObject.scale);

      // Lerp position
      tempObject.position.lerp(targetPos, ANIMATION_CONFIG.LERP_FACTOR);

      // Add "Hover" noise if scattered
      if (!isTree) {
        tempObject.position.y += Math.sin(time * light.speed + light.phase) * 0.005;
        tempObject.position.x += Math.cos(time * 0.5 + light.phase) * 0.005;
      }

      // 2. Calculate Color/Intensity (Blinking)
      const blink = Math.sin(time * light.speed * 3 + light.phase) * 0.5 + 0.5;
      const intensity = 0.5 + blink * 1.5; // Base glow + flash
      
      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObject.matrix);
      
      // Update color instance
      tempColor.set(light.color).multiplyScalar(intensity); // Brightness boost for bloom
      meshRef.current!.setColorAt(i, tempColor);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, lights.length]}>
      <sphereGeometry args={[0.04, 8, 8]} />
      <meshBasicMaterial toneMapped={false} /> {/* Basic material is better for glowing points */}
    </instancedMesh>
  );
};

export default FairyLights;
