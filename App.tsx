
import React, { useState, useCallback, useRef } from 'react';
import { ImageState, EditHistoryItem } from './types';
import { editImage, fileToBase64 } from './services/geminiService';
import { Button } from './components/Button';
import { ImageArea } from './components/ImageArea';

const EXAMPLE_PROMPTS = [
  "Add a vintage film filter",
  "Make it look like a rainy cyberpunk night",
  "Remove the background",
  "Add a playful golden retriever sitting nearby",
  "Turn the sky into a beautiful sunset",
  "Make it a pencil sketch illustration"
];

function App() {
  const [imageState, setImageState] = useState<ImageState>({
    originalUrl: null,
    editedUrl: null,
    base64: null,
    mimeType: null
  });
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [history, setHistory] = useState<EditHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = async (file: File) => {
    try {
      const base64 = await fileToBase64(file);
      const url = URL.createObjectURL(file);
      setImageState({
        originalUrl: url,
        editedUrl: null,
        base64: base64,
        mimeType: file.type
      });
      setError(null);
    } catch (err) {
      setError('Failed to load the image. Please try another one.');
    }
  };

  const handleEdit = async () => {
    if (!prompt.trim() || !imageState.base64 || !imageState.mimeType) return;

    setIsProcessing(true);
    setError(null);

    try {
      const resultUrl = await editImage(
        prompt,
        imageState.base64,
        imageState.mimeType
      );

      setImageState(prev => ({
        ...prev,
        editedUrl: resultUrl
      }));

      setHistory(prev => [
        {
          prompt: prompt,
          imageUrl: resultUrl,
          timestamp: Date.now()
        },
        ...prev.slice(0, 9) // Keep last 10
      ]);

      setPrompt('');
    } catch (err: any) {
      setError(err.message || 'Something went wrong during editing.');
    } finally {
      setIsProcessing(false);
    }
  };

  const useHistoryItem = (item: EditHistoryItem) => {
    setImageState(prev => ({
      ...prev,
      editedUrl: item.imageUrl
    }));
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-yellow-400 p-2 rounded-xl shadow-sm">
              <svg className="w-6 h-6 text-yellow-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Nano Banana Editor</h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-gray-500">
            <span>Powered by Gemini 2.5 Flash</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Editor */}
          <div className="lg:col-span-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ImageArea 
                label="Original" 
                imageUrl={imageState.originalUrl} 
                onFileSelect={handleImageUpload}
              />
              <ImageArea 
                label="Edited Result" 
                imageUrl={imageState.editedUrl} 
                isLoading={isProcessing}
              />
            </div>

            {/* Prompt Section */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">What magic should we do?</label>
                <div className="relative">
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="E.g., Add a retro filter, remove the car, make it cinematic..."
                    className="w-full p-4 pr-12 rounded-xl border border-gray-200 focus:ring-2 focus:ring-yellow-400 focus:border-transparent resize-none min-h-[100px] transition-all"
                    disabled={!imageState.base64 || isProcessing}
                  />
                  <div className="absolute bottom-4 right-4 flex gap-2">
                    <Button 
                      onClick={handleEdit}
                      disabled={!prompt.trim() || !imageState.base64 || isProcessing}
                      isLoading={isProcessing}
                    >
                      Apply Magic
                    </Button>
                  </div>
                </div>
              </div>

              {/* Quick Prompts */}
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_PROMPTS.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => setPrompt(p)}
                    disabled={!imageState.base64 || isProcessing}
                    className="px-3 py-1.5 rounded-full bg-gray-50 text-gray-600 text-xs font-medium hover:bg-yellow-100 hover:text-yellow-700 transition-colors disabled:opacity-50"
                  >
                    {p}
                  </button>
                ))}
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium border border-red-100">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: History */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-full">
              <h2 className="text-lg font-bold text-gray-900 mb-6">Recent Creations</h2>
              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
                  <div className="w-12 h-12 mb-3 bg-gray-50 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-sm">Your editing history will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((item, idx) => (
                    <div 
                      key={idx}
                      onClick={() => useHistoryItem(item)}
                      className="group flex gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer border border-transparent hover:border-gray-100 transition-all"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-100">
                        <img src={item.imageUrl} alt={item.prompt} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col justify-center overflow-hidden">
                        <p className="text-sm font-semibold text-gray-900 truncate">{item.prompt}</p>
                        <p className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Footer Info */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur border-t border-gray-100 py-3 px-6 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-[10px] sm:text-xs text-gray-500 uppercase tracking-widest font-bold">
          <span>Nano Banana Image Engine</span>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-yellow-600">Documentation</a>
            <a href="#" className="hover:text-yellow-600">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
