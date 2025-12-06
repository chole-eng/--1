/**
 * Takes a File object, reads it, and draws it onto a canvas
 * with a polaroid-style border (white bottom for text).
 * Returns base64 string.
 */
export const createPolaroidImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject('Could not get canvas context');
          return;
        }

        // Target Dimensions: 500x600 (Square photo area 500x500 + 100px bottom)
        const width = 500;
        const height = 600;
        const photoSize = 460; // Slightly smaller to have border around photo
        const padding = 20;

        canvas.width = width;
        canvas.height = height;

        // 1. Fill Background (White Paper Texture)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // 2. Add subtle noise/texture to paper (optional, keeping simple for now)
        
        // 3. Draw Image (Center Cropped / Cover)
        // Calculate aspect ratios
        const sourceAspect = img.width / img.height;
        const targetAspect = 1; // Square photo area

        let sx, sy, sWidth, sHeight;

        if (sourceAspect > targetAspect) {
            sHeight = img.height;
            sWidth = img.height * targetAspect;
            sx = (img.width - sWidth) / 2;
            sy = 0;
        } else {
            sWidth = img.width;
            sHeight = img.width / targetAspect;
            sx = 0;
            sy = (img.height - sHeight) / 2;
        }

        // Draw photo in the reserved area
        ctx.drawImage(img, sx, sy, sWidth, sHeight, padding, padding, photoSize, photoSize);
        
        // 4. Add "Shadow" inner border to photo for depth
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.lineWidth = 1;
        ctx.strokeRect(padding, padding, photoSize, photoSize);

        // 5. Add Signature Text (Simulated)
        ctx.font = '24px "Courier New", monospace';
        ctx.fillStyle = '#333';
        ctx.textAlign = 'center';
        ctx.fillText("Arix Christmas '24", width / 2, height - 35);

        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = reject;
      img.src = event.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
