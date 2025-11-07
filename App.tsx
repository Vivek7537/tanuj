import React, { useState, useCallback, useMemo } from 'react';
import Header from './components/Header';
import FilePanel from './components/FilePanel';
import SettingsPanel from './components/SettingsPanel';
import PreviewPanel from './components/PreviewPanel';
import Loader from './components/Loader';
import { UploadedImage, MergeSettings } from './types';
import { mergeImages, editImage } from './services/geminiService';
import { SparklesIcon } from './components/icons/SparklesIcon';

const App: React.FC = () => {
  const [baseImage, setBaseImage] = useState<UploadedImage | null>(null);
  const [personImages, setPersonImages] = useState<UploadedImage[]>([]);
  
  const initialSettings: MergeSettings = {
    backgroundBlur: true,
    lighting: 'studio',
    enhanceQuality: true,
    aspectRatio: 'original',
    generateFullBody: false,
  };
  const [settings, setSettings] = useState<MergeSettings>(initialSettings);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const resultImageUrl = useMemo(() => {
    if (historyIndex >= 0 && historyIndex < history.length) {
      return `data:image/png;base64,${history[historyIndex]}`;
    }
    return null;
  }, [history, historyIndex]);

  const handleSettingsChange = useCallback(<K extends keyof MergeSettings>(key: K, value: MergeSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleBaseImageSelect = useCallback((image: UploadedImage) => {
    setBaseImage(image);
  }, []);

  const handlePersonImageSelect = useCallback((image: UploadedImage) => {
    setPersonImages(prev => [...prev, image]);
  }, []);

  const handlePersonImageRemove = useCallback((index: number) => {
    setPersonImages(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleClearAll = useCallback(() => {
    setBaseImage(null);
    setPersonImages([]);
    setHistory([]);
    setHistoryIndex(-1);
    setError(null);
    setSettings(initialSettings);
  }, [initialSettings]);

  const handleMerge = useCallback(async () => {
    if (!baseImage || personImages.length === 0) {
      setError("Please provide a background image and at least one person image.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setLoadingMessage('Merging images... this can take a moment.');

    try {
      const resultData = await mergeImages(baseImage, personImages, settings);
      setHistory([resultData]);
      setHistoryIndex(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred during merging.');
      setHistory([]);
      setHistoryIndex(-1);
    } finally {
      setIsLoading(false);
    }
  }, [baseImage, personImages, settings]);

  const handleEdit = useCallback(async (prompt: string) => {
    if (!resultImageUrl) {
        setError("There is no image to edit.");
        return;
    }
    setError(null);
    setIsLoading(true);
    setLoadingMessage('Applying your edit...');

    try {
        const resultData = await editImage(resultImageUrl, prompt);
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(resultData);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    } catch(e) {
        setError(e instanceof Error ? e.message : 'An unknown error occurred during editing.');
    } finally {
        setIsLoading(false);
    }
  }, [resultImageUrl, history, historyIndex]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
    }
  }, [historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
    }
  }, [historyIndex, history]);

  return (
    <div className="min-h-screen flex flex-col">
      {isLoading && <Loader message={loadingMessage} />}
      <Header />
      <main className="flex-grow container mx-auto p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3">
          <FilePanel
            baseImage={baseImage}
            personImages={personImages}
            onBaseImageSelect={handleBaseImageSelect}
            onPersonImageSelect={handlePersonImageSelect}
            onPersonImageRemove={handlePersonImageRemove}
            onClearAll={handleClearAll}
            isProcessing={isLoading}
          />
        </div>
        <div className="lg:col-span-6 flex flex-col gap-6">
            <button
                onClick={handleMerge}
                disabled={isLoading || !baseImage || personImages.length === 0}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center text-lg"
            >
                <SparklesIcon className="w-6 h-6 mr-3" />
                Merge Images
            </button>
            {error && <div className="bg-red-800 border border-red-600 text-red-200 px-4 py-3 rounded-lg text-center" role="alert">{error}</div>}
             <PreviewPanel
                resultImageUrl={resultImageUrl}
                onEdit={handleEdit}
                isLoading={isLoading}
                onUndo={handleUndo}
                onRedo={handleRedo}
                canUndo={historyIndex > 0}
                canRedo={historyIndex < history.length - 1}
            />
        </div>
        <div className="lg:col-span-3">
            <SettingsPanel 
                settings={settings}
                onSettingsChange={handleSettingsChange}
                isProcessing={isLoading}
            />
        </div>
      </main>
    </div>
  );
};

export default App;