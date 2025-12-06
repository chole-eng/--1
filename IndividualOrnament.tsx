import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { OrnamentData, TreeState } from '../types';
import { ANIMATION_CONFIG, COLORS } from '../constants';

interface Props {
  data: OrnamentData;
  treeState: TreeState;
}

const IndividualOrnament: React.FC<Props> = ({ data, treeState }) => {
  const meshRef = useRef<THREE.Group>(null);
  
  // Load texture if it's a photo (only conditional if url exists)
  // Note: In a real app with many uploads, we might handle texture loading differently to avoid suspense waterfalls.
  const texture = data.textureUrl ? useLoader(THREE.TextureLoader, data.textureUrl) : null;

  useFrame((state) => {
    if (!meshRef.current) return;
    
    const isTree = treeState === TreeState.TREE_SHAPE;
    const time = state.clock.getElapsedTime();

    // Smooth movement
    const target = isTree ? data.treePosition : data.scatterPosition;
    meshRef.current.position.lerp(target, ANIMATION_CONFIG.LERP_FACTOR);

    // Rotation
    if (isTree) {
      // Face outward or fixed rotation
      const targetEuler = data.rotationOffset;
      const q = new THREE.Quaternion().setFromEuler(targetEuler);
      meshRef.current.quaternion.slerp(q, 0.05);
    } else {
      // Float rotation
      meshRef.current.rotation.x += 0.005;
      meshRef.current.rotation.y += 0.01;
    }
    
    // Floating effect
    if (!isTree) {
         meshRef.current.position.y += Math.sin(time + parseFloat(data.id)) * 0.005;
    }
  });

  // Material Logic
  const getMaterial = () => {
    if (data.type === 'gold') {
      return (
        <meshStandardMaterial 
          color={COLORS.GOLD} 
          metalness={1} 
          roughness={0.15} 
          envMapIntensity={1.5}
        />
      );
    }
    if (data.type === 'red_velvet') {
      return (
        <meshStandardMaterial 
          color={COLORS.RED_VELVET} 
          roughness={0.7} // Rough for fabric/velvet
          metalness={0.1}
          sheen={1}
          sheenColor={new THREE.Color('#ffcccc')} // Velvet sheen
        />
      );
    }
    return <meshStandardMaterial color="white" />;
  };

  if (data.type === 'photo' && texture) {
    return (
      <group ref={meshRef} scale={data.scale * 1.5}>
         {/* Polaroid Mesh */}
         <mesh>
            <boxGeometry args={[1, 1.2, 0.05]} />
            <meshStandardMaterial color="#fff" roughness={0.9} />
         </mesh>
         {/* Photo Mesh (slightly extruded) */}
         <mesh position={[0, 0.1, 0.03]}>
            <planeGeometry args={[0.9, 0.9]} />
            <meshBasicMaterial map={texture} />
         </mesh>
      </group>
    );
  }

  return (
    <group ref={meshRef} scale={data.scale}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 32]} />
        {getMaterial()}
      </mesh>
    </group>
  );
};

export default IndividualOrnament;
