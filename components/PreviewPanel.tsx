import React, { useState } from 'react';
import { DownloadIcon } from './icons/DownloadIcon';
import { RedoIcon } from './icons/RedoIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { UndoIcon } from './icons/UndoIcon';

interface PreviewPanelProps {
  resultImageUrl: string | null;
  onEdit: (prompt: string) => Promise<void>;
  isLoading: boolean;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const PreviewPanel: React.FC<PreviewPanelProps> = ({
  resultImageUrl,
  onEdit,
  isLoading,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}) => {
  const [editPrompt, setEditPrompt] = useState('');

  const handleEdit = async () => {
    if (!editPrompt.trim() || !resultImageUrl || isLoading) return;
    await onEdit(editPrompt);
    setEditPrompt('');
  };

  const handleDownload = () => {
    if (!resultImageUrl) return;
    const link = document.createElement('a');
    link.href = resultImageUrl;
    link.download = `merged-photo-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-gray-800 p-4 rounded-lg shadow-xl border border-gray-700 flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-white">Result</h3>
        <div className="flex items-center gap-2">
            <button onClick={onUndo} disabled={!canUndo || isLoading} className="p-2 rounded-md bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"><UndoIcon className="w-5 h-5" /></button>
            <button onClick={onRedo} disabled={!canRedo || isLoading} className="p-2 rounded-md bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"><RedoIcon className="w-5 h-5" /></button>
            <button onClick={handleDownload} disabled={!resultImageUrl || isLoading} className="p-2 rounded-md bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"><DownloadIcon className="w-5 h-5" /></button>
        </div>
      </div>
      <div className="flex-grow bg-black bg-opacity-25 rounded-lg flex items-center justify-center aspect-video relative">
        {resultImageUrl ? (
          <img src={resultImageUrl} alt="Generated result" className="max-h-full max-w-full object-contain rounded-md" />
        ) : (
          <div className="text-gray-500">Your generated image will appear here.</div>
        )}
      </div>
      {resultImageUrl && (
          <div className="mt-4 flex gap-2">
            <input
                type="text"
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleEdit()}
                placeholder="Describe an edit (e.g., 'make the background black and white')"
                disabled={isLoading}
                className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white disabled:opacity-50"
            />
            <button onClick={handleEdit} disabled={!editPrompt.trim() || isLoading} className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-md transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed">
                <SparklesIcon className="w-5 h-5 mr-2" />
                Edit
            </button>
        </div>
      )}
    </div>
  );
};

export default PreviewPanel;
