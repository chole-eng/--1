import React, { useState, useMemo, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import * as THREE from 'three';
import Scene from './components/Scene';
import UIOverlay from './components/UIOverlay';
import { TreeState, NeedleData, LightData, OrnamentData, OrnamentType } from './types';
import { COUNTS, TREE_DIMENSIONS, COLORS } from './constants';
import { getRandomSpherePoint, getConePoint, getSpiralConePoint } from './services/mathUtils';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.TREE_SHAPE);
  const [ornaments, setOrnaments] = useState<OrnamentData[]>([]);

  // 1. Generate Static Geometry Data (Needles & Lights) once
  const { needles, lights } = useMemo(() => {
    // Generate Needles
    const needleArray: NeedleData[] = [];
    for (let i = 0; i < COUNTS.NEEDLES; i++) {
      const treePos = getConePoint(TREE_DIMENSIONS.HEIGHT, TREE_DIMENSIONS.RADIUS_BOTTOM, Math.random());
      const scatterPos = getRandomSpherePoint(TREE_DIMENSIONS.SCATTER_RADIUS);
      
      // Calculate rotation to face outward for tree shape
      const lookAtPos = new THREE.Vector3(treePos.x * 2, treePos.y, treePos.z * 2);
      const m = new THREE.Matrix4().lookAt(lookAtPos, treePos, new THREE.Vector3(0, 1, 0));
      const rotation = new THREE.Euler().setFromRotationMatrix(m);

      needleArray.push({
        id: i,
        treePosition: treePos,
        scatterPosition: scatterPos,
        scale: 0.5 + Math.random() * 0.5,
        rotation,
      });
    }

    // Generate Fairy Lights
    const lightArray: LightData[] = [];
    for (let i = 0; i < COUNTS.LIGHTS; i++) {
      const treePos = getConePoint(TREE_DIMENSIONS.HEIGHT, TREE_DIMENSIONS.RADIUS_BOTTOM + 0.2, Math.random());
      const scatterPos = getRandomSpherePoint(TREE_DIMENSIONS.SCATTER_RADIUS);
      
      lightArray.push({
        id: i,
        treePosition: treePos,
        scatterPosition: scatterPos,
        color: Math.random() > 0.3 ? COLORS.WARM_WHITE : COLORS.GOLD, // Mostly warm white
        speed: 0.5 + Math.random(),
        phase: Math.random() * Math.PI * 2,
      });
    }

    return { needles: needleArray, lights: lightArray };
  }, []);

  // 2. Generate Initial Ornaments
  useEffect(() => {
    const initialOrnaments: OrnamentData[] = [];
    for (let i = 0; i < COUNTS.ORNAMENTS_INITIAL; i++) {
      const isGold = Math.random() > 0.4;
      const type: OrnamentType = isGold ? 'gold' : 'red_velvet';
      const treePos = getSpiralConePoint(TREE_DIMENSIONS.HEIGHT, TREE_DIMENSIONS.RADIUS_BOTTOM + 0.1, i, COUNTS.ORNAMENTS_INITIAL);
      const scatterPos = getRandomSpherePoint(TREE_DIMENSIONS.SCATTER_RADIUS);
      
      initialOrnaments.push({
        id: uuidv4(),
        type,
        scale: 0.25 + Math.random() * 0.2, // Random sizes
        treePosition: treePos,
        scatterPosition: scatterPos,
        rotationOffset: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0),
      });
    }
    setOrnaments(initialOrnaments);
  }, []);

  // 3. Handle User Image Upload
  const handleImageUpload = (base64: string) => {
    const newOrnament: OrnamentData = {
      id: uuidv4(),
      type: 'photo',
      scale: 1, // Photos are larger
      // Place near top-middle or random spiral location
      treePosition: getConePoint(TREE_DIMENSIONS.HEIGHT, TREE_DIMENSIONS.RADIUS_BOTTOM + 0.5, 0.3 + Math.random() * 0.4),
      scatterPosition: getRandomSpherePoint(TREE_DIMENSIONS.SCATTER_RADIUS),
      textureUrl: base64,
      rotationOffset: new THREE.Euler(0, Math.random() * Math.PI * 2, 0), // Face random direction initially
    };

    setOrnaments((prev) => [...prev, newOrnament]);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <Scene 
        treeState={treeState} 
        needles={needles} 
        lights={lights} 
        ornaments={ornaments} 
      />
      <UIOverlay 
        treeState={treeState} 
        setTreeState={setTreeState} 
        onImageUpload={handleImageUpload} 
      />
    </div>
  );
};

export default App;
