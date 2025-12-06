import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { TreeState, NeedleData, LightData, OrnamentData } from '../types';
import { COLORS } from '../constants';
import Needles from './Needles';
import FairyLights from './FairyLights';
import IndividualOrnament from './IndividualOrnament';

interface SceneProps {
  treeState: TreeState;
  needles: NeedleData[];
  lights: LightData[];
  ornaments: OrnamentData[];
}

const Scene: React.FC<SceneProps> = ({ treeState, needles, lights, ornaments }) => {
  return (
    <div className="w-full h-screen bg-black">
      <Canvas
        shadows
        camera={{ position: [0, 2, 14], fov: 45 }}
        gl={{ toneMappingExposure: 1.2 }}
      >
        {/* --- Lighting & Environment --- */}
        <color attach="background" args={[COLORS.BACKGROUND]} />
        <fog attach="fog" args={[COLORS.BACKGROUND, 10, 30]} />
        
        <ambientLight intensity={0.2} />
        {/* Main Key Light */}
        <spotLight 
          position={[10, 20, 10]} 
          angle={0.3} 
          penumbra={0.5} 
          intensity={2} 
          castShadow 
          shadow-bias={-0.0001}
          color={COLORS.WARM_WHITE}
        />
        {/* Fill Light (Reddish for warmth) */}
        <pointLight position={[-10, 5, -10]} intensity={1} color="#ffaaaa" />
        
        {/* Luxury Reflection Map */}
        <Environment preset="city" />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        {/* --- Content --- */}
        <group position={[0, -4, 0]}>
          <Needles data={needles} treeState={treeState} />
          <FairyLights lights={lights} treeState={treeState} />
          
          <Suspense fallback={null}>
            {ornaments.map((orn) => (
              <IndividualOrnament key={orn.id} data={orn} treeState={treeState} />
            ))}
          </Suspense>

          <ContactShadows opacity={0.5} scale={20} blur={2} far={4} resolution={256} color="#000000" />
        </group>

        {/* --- Controls --- */}
        <OrbitControls 
            enablePan={false} 
            minPolarAngle={Math.PI / 4} 
            maxPolarAngle={Math.PI / 1.8}
            minDistance={8}
            maxDistance={25}
            autoRotate={treeState === TreeState.TREE_SHAPE}
            autoRotateSpeed={0.5}
        />

        {/* --- Post Processing --- */}
        <EffectComposer disableNormalPass>
          <Bloom 
            luminanceThreshold={1.1} // Only very bright things glow
            mipmapBlur 
            intensity={1.5} 
            radius={0.6}
          />
          <Vignette eskil={false} offset={0.1} darkness={0.6} />
          <Noise opacity={0.05} /> 
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default Scene;
