import React, { useCallback, useRef, useState } from 'react';
import { UploadedImage } from '../types';
import { UploadIcon } from './icons/UploadIcon';
import { TrashIcon } from './icons/TrashIcon';

interface FilePanelProps {
  baseImage: UploadedImage | null;
  personImages: UploadedImage[];
  onBaseImageSelect: (image: UploadedImage) => void;
  onPersonImageSelect: (image: UploadedImage) => void;
  onPersonImageRemove: (index: number) => void;
  onClearAll: () => void;
  isProcessing: boolean;
}

const ImageDropzone: React.FC<{ onImageSelect: (file: UploadedImage) => void; isProcessing: boolean; children: React.ReactNode; multiple?: boolean; className?: string }> = ({ onImageSelect, isProcessing, children, multiple = false, className = '' }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
            onImageSelect({ file, previewUrl: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    }
  };

  const onDragEnter = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const onDragLeave = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!isProcessing) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  return (
    <div
      onClick={() => !isProcessing && inputRef.current?.click()}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`border-2 border-dashed rounded-lg transition-colors duration-200 ${isProcessing ? 'cursor-not-allowed bg-gray-800' : 'cursor-pointer hover:border-blue-400 hover:bg-gray-700'} ${isDragging ? 'border-blue-400 bg-gray-700' : 'border-gray-600'} ${className}`}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
        accept="image/*"
        multiple={multiple}
        disabled={isProcessing}
      />
      {children}
    </div>
  );
};


const FilePanel: React.FC<FilePanelProps> = ({
  baseImage,
  personImages,
  onBaseImageSelect,
  onPersonImageSelect,
  onPersonImageRemove,
  onClearAll,
  isProcessing
}) => {
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700 flex flex-col gap-6 h-full">
      <div>
        <h3 className="text-lg font-bold text-white mb-2">1. Background Image</h3>
        <p className="text-sm text-gray-400 mb-4">The main scene or environment.</p>
        <ImageDropzone onImageSelect={onBaseImageSelect} isProcessing={isProcessing} className="aspect-video">
          {baseImage ? (
            <img src={baseImage.previewUrl} alt="Base preview" className="w-full h-full object-cover rounded-md" />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <UploadIcon className="w-8 h-8 mb-2" />
              <span>Drop image or click</span>
            </div>
          )}
        </ImageDropzone>
      </div>

      <div className="flex-grow flex flex-col">
        <h3 className="text-lg font-bold text-white mb-2">2. People Images</h3>
        <p className="text-sm text-gray-400 mb-4">Add photos of people to place in the scene.</p>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {personImages.map((img, index) => (
            <div key={index} className="relative group aspect-square">
              <img src={img.previewUrl} alt={`Person ${index + 1}`} className="w-full h-full object-cover rounded-md" />
              <button
                onClick={() => onPersonImageRemove(index)}
                disabled={isProcessing}
                className="absolute top-1 right-1 bg-black bg-opacity-50 rounded-full p-1 text-white hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50"
                aria-label="Remove image"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
          <ImageDropzone onImageSelect={onPersonImageSelect} isProcessing={isProcessing} multiple className="aspect-square">
            <div className="flex items-center justify-center h-full text-gray-400">
              <UploadIcon className="w-6 h-6" />
            </div>
          </ImageDropzone>
        </div>
      </div>
      
      <button
        onClick={onClearAll}
        disabled={isProcessing}
        className="mt-auto w-full bg-red-800 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        <TrashIcon className="w-5 h-5 mr-2" />
        Clear All
      </button>
    </div>
  );
};

export default FilePanel;
