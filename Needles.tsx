import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState, NeedleData } from '../types';
import { ANIMATION_CONFIG, COLORS } from '../constants';

interface NeedlesProps {
  data: NeedleData[];
  treeState: TreeState;
}

const Needles: React.FC<NeedlesProps> = ({ data, treeState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const tempObject = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    const isTree = treeState === TreeState.TREE_SHAPE;

    data.forEach((needle, i) => {
      meshRef.current!.getMatrixAt(i, tempObject.matrix);
      tempObject.matrix.decompose(tempObject.position, tempObject.quaternion, tempObject.scale);

      // Position Lerp
      const targetPos = isTree ? needle.treePosition : needle.scatterPosition;
      tempObject.position.lerp(targetPos, ANIMATION_CONFIG.LERP_FACTOR);

      // Rotation Lerp
      // Create target quaternion
      const targetQuat = new THREE.Quaternion().setFromEuler(needle.rotation);
      // If scattered, maybe rotate randomly or slowly spin? Let's just keep them oriented or lookAt center.
      // For now, lerp to the fixed tree rotation or a random scatter rotation.
      
      if (!isTree) {
         // Slow tumble in space
         tempObject.rotation.x += 0.01;
         tempObject.rotation.z += 0.005;
         tempObject.updateMatrix(); // update quat from euler change
      } else {
         tempObject.quaternion.slerp(targetQuat, 0.05);
      }

      // Add slight noise movement in scattered state
      if (!isTree) {
          tempObject.position.y += Math.sin(time + i) * 0.002;
      }

      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObject.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, data.length]}>
      {/* A simple cone or tetrahedron represents a needle cluster efficiently */}
      <coneGeometry args={[0.05, 0.4, 4]} />
      <meshStandardMaterial 
        color={COLORS.EMERALD} 
        roughness={0.6}
        metalness={0.1}
      />
    </instancedMesh>
  );
};

export default Needles;
