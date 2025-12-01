import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import AnalysisView from './components/AnalysisView';
import { analyzeAudioContent } from './services/geminiService';
import { AnalysisResult } from './types';
import { Mic } from 'lucide-react';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    
    // Create object URL for local playback
    const url = URL.createObjectURL(selectedFile);
    setAudioUrl(url);
    setIsProcessing(true);

    try {
      const analysis = await analyzeAudioContent(selectedFile);
      setResult(analysis);
    } catch (error) {
      console.error("Failed to process audio", error);
      alert("Failed to analyze audio. Please ensure the API Key is set and the file is a valid audio format.");
      setFile(null);
      setAudioUrl(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setFile(null);
    setAudioUrl(null);
    setResult(null);
  };

  if (result && audioUrl && file) {
    return (
      <AnalysisView 
        data={result} 
        audioUrl={audioUrl} 
        fileName={file.name}
        onReset={handleReset}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex flex-col">
      {/* Landing Header */}
      <header className="py-6 px-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Mic size={24} />
          </div>
          <span className="font-bold text-xl text-gray-800 tracking-tight">AudioInsight</span>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 pb-20">
        <div className="text-center max-w-3xl mx-auto space-y-6 animate-in fade-in zoom-in duration-500">
          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight">
            Turn your audio into <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">
              structured knowledge
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto">
            Upload meetings, lectures, or podcasts. AI will listen, analyze, and generate an interactive, timestamped summary for you.
          </p>
        </div>

        <FileUpload onFileSelect={handleFileSelect} isLoading={isProcessing} />
        
        {/* Features Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto text-center px-4">
           <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4 font-bold text-xl">1</div>
              <h3 className="font-bold text-gray-800 mb-2">Upload Audio</h3>
              <p className="text-sm text-gray-500">Support for standard audio formats like MP3 and WAV.</p>
           </div>
           <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-4 font-bold text-xl">2</div>
              <h3 className="font-bold text-gray-800 mb-2">AI Analysis</h3>
              <p className="text-sm text-gray-500">Gemini 2.5 Flash analyzes structure, topics, and key quotes.</p>
           </div>
           <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mx-auto mb-4 font-bold text-xl">3</div>
              <h3 className="font-bold text-gray-800 mb-2">Interactive Playback</h3>
              <p className="text-sm text-gray-500">Click any summary point to jump exactly to that moment.</p>
           </div>
        </div>
      </main>

      <footer className="py-6 text-center text-gray-400 text-sm">
        Powered by Google Gemini 2.5 Flash
      </footer>
    </div>
  );
};

export default App;
