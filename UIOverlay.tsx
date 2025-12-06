import React, { useRef } from 'react';
import { TreeState } from '../types';
import { createPolaroidImage } from '../services/imageService';

interface UIOverlayProps {
  treeState: TreeState;
  setTreeState: (state: TreeState) => void;
  onImageUpload: (base64: string) => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ treeState, setTreeState, onImageUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleState = () => {
    setTreeState(
      treeState === TreeState.SCATTERED ? TreeState.TREE_SHAPE : TreeState.SCATTERED
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const polaroidBase64 = await createPolaroidImage(file);
        onImageUpload(polaroidBase64);
        // Switch to tree shape to see the photo land
        setTreeState(TreeState.TREE_SHAPE);
      } catch (err) {
        console.error("Error processing image", err);
        alert("Failed to process image.");
      }
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-8">
      {/* Header */}
      <header className="flex flex-col items-start pointer-events-auto">
        <h1 className="text-4xl md:text-6xl text-amber-100 font-serif tracking-widest drop-shadow-lg" style={{ fontFamily: '"Cinzel", serif' }}>
          ARIX
        </h1>
        <p className="text-amber-300/80 text-sm tracking-[0.3em] uppercase mt-2 font-light">
          Signature Collection
        </p>
      </header>

      {/* Controls */}
      <div className="flex flex-row items-end justify-between w-full pointer-events-auto">
        
        {/* Morph Toggle */}
        <button 
          onClick={toggleState}
          className="group relative overflow-hidden rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-8 py-4 transition-all hover:bg-white/20 hover:border-amber-300/50"
        >
          <span className="relative z-10 font-serif text-amber-50 uppercase tracking-widest text-sm">
            {treeState === TreeState.TREE_SHAPE ? 'Scatter Elements' : 'Assemble Tree'}
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/10 to-amber-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </button>

        {/* Camera Action */}
        <div className="relative">
          <input 
            type="file" 
            ref={fileInputRef}
            accept="image/*" 
            className="hidden" 
            onChange={handleFileChange}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center w-16 h-16 rounded-full bg-amber-600 text-white shadow-[0_0_30px_rgba(217,119,6,0.4)] hover:scale-110 hover:bg-amber-500 transition-all duration-300 active:scale-95"
            aria-label="Upload Photo"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default UIOverlay;
