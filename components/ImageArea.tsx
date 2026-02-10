
import React from 'react';

interface ImageAreaProps {
  label: string;
  imageUrl: string | null;
  onFileSelect?: (file: File) => void;
  isLoading?: boolean;
}

export const ImageArea: React.FC<ImageAreaProps> = ({ 
  label, 
  imageUrl, 
  onFileSelect,
  isLoading
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleContainerClick = () => {
    if (onFileSelect && !isLoading) {
      inputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onFileSelect) {
      onFileSelect(file);
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{label}</span>
      <div 
        onClick={handleContainerClick}
        className={`relative aspect-square w-full rounded-2xl border-2 border-dashed border-gray-200 bg-white flex items-center justify-center overflow-hidden transition-all duration-300 ${onFileSelect && !isLoading ? 'cursor-pointer hover:border-yellow-400 hover:bg-yellow-50/30' : ''}`}
      >
        {isLoading ? (
          <div className="w-full h-full shimmer flex flex-col items-center justify-center gap-4">
             <div className="bg-white/80 backdrop-blur p-4 rounded-xl shadow-lg flex flex-col items-center">
                <div className="animate-bounce mb-2">🍌</div>
                <p className="text-sm font-medium text-gray-600">Peeling back the layers...</p>
             </div>
          </div>
        ) : imageUrl ? (
          <img src={imageUrl} alt={label} className="w-full h-full object-contain" />
        ) : (
          <div className="flex flex-col items-center gap-3 text-gray-400 p-6 text-center">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm font-medium">
              {onFileSelect ? 'Click to upload image' : 'Edited result will appear here'}
            </p>
          </div>
        )}

        {onFileSelect && (
          <input 
            type="file" 
            ref={inputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange} 
          />
        )}
      </div>
    </div>
  );
};
