import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock, Quote, ChevronRight } from 'lucide-react';
import { AnalysisResult, Segment } from '../types';

interface AnalysisViewProps {
  audioUrl: string;
  data: AnalysisResult;
  fileName: string;
  onReset: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ audioUrl, data, fileName, onReset }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number>(-1);

  // Format seconds to MM:SS
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  // Determine active segment based on current time
  useEffect(() => {
    if (!data.segments) return;
    
    const currentSegIndex = data.segments.findIndex((seg, idx) => {
      const nextSeg = data.segments[idx + 1];
      const end = nextSeg ? nextSeg.startTime : duration;
      return currentTime >= seg.startTime && currentTime < end;
    });

    setActiveSegmentIndex(currentSegIndex);
  }, [currentTime, data.segments, duration]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const jumpToTime = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      if (!isPlaying) {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-gray-50">
      {/* Header */}
      <header className="flex-none bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
            Ai
          </div>
          <div>
            <h1 className="font-bold text-gray-900 leading-tight">{data.title}</h1>
            <p className="text-xs text-gray-500 truncate max-w-md">{fileName}</p>
          </div>
        </div>
        <button 
          onClick={onReset}
          className="text-sm text-gray-600 hover:text-indigo-600 font-medium px-4 py-2 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          Analyze Another
        </button>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Panel: Audio Player & Overview */}
        <aside className="w-full md:w-96 flex-none bg-white border-r border-gray-200 flex flex-col overflow-y-auto">
          {/* Audio Player Card */}
          <div className="p-6 sticky top-0 bg-white z-10 border-b border-gray-100">
             <div className="bg-indigo-900 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
                <div className="flex justify-center mb-6">
                  <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/20">
                     <button 
                        onClick={togglePlay}
                        className="w-16 h-16 bg-white text-indigo-900 rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-lg"
                      >
                        {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
                      </button>
                  </div>
                </div>
                
                <div className="space-y-2">
                   <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                  />
                  <div className="flex justify-between text-xs font-mono opacity-80">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                <audio ref={audioRef} src={audioUrl} className="hidden" />
             </div>
          </div>

          {/* Overview Section */}
          <div className="p-6">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Overview</h2>
            <p className="text-gray-700 leading-relaxed text-sm">
              {data.overview}
            </p>
          </div>
        </aside>

        {/* Right Panel: Interactive Transcript */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50 scroll-smooth">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between mb-6">
               <h2 className="text-xl font-bold text-gray-800">Key Moments</h2>
               <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-md font-medium">
                 {data.segments.length} Segments
               </span>
            </div>
            
            <div className="space-y-4">
              {data.segments.map((segment, index) => {
                const isActive = index === activeSegmentIndex;
                return (
                  <div 
                    key={index}
                    onClick={() => jumpToTime(segment.startTime)}
                    className={`group relative p-6 rounded-2xl border transition-all duration-300 cursor-pointer ${
                      isActive 
                        ? 'bg-white border-indigo-500 shadow-md ring-1 ring-indigo-500/20' 
                        : 'bg-white border-gray-100 hover:border-indigo-200 hover:shadow-sm'
                    }`}
                  >
                    {/* Timeline Connector */}
                    {index !== data.segments.length - 1 && (
                      <div className="absolute left-[2.25rem] top-[4.5rem] bottom-[-1.5rem] w-px bg-gray-100 group-hover:bg-indigo-50 -z-10 md:block hidden"></div>
                    )}

                    <div className="flex gap-4">
                       {/* Time Badge */}
                       <div className="flex-none">
                          <button 
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors ${
                              isActive 
                                ? 'bg-indigo-600 text-white shadow-sm' 
                                : 'bg-gray-100 text-gray-600 group-hover:bg-indigo-50 group-hover:text-indigo-600'
                            }`}
                          >
                             <Play size={10} fill={isActive ? "currentColor" : "none"} />
                             {formatTime(segment.startTime)}
                          </button>
                       </div>

                       {/* Content */}
                       <div className="flex-1 space-y-2">
                          <div className="flex justify-between items-start">
                             <h3 className={`font-semibold text-lg ${isActive ? 'text-indigo-900' : 'text-gray-800'}`}>
                               {segment.label}
                             </h3>
                             {isActive && <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                              </span>}
                          </div>
                          
                          <p className="text-gray-600 leading-relaxed">
                            {segment.summary}
                          </p>

                          {segment.keyQuotes && segment.keyQuotes.length > 0 && (
                            <div className="mt-4 pt-3 border-t border-gray-50">
                              {segment.keyQuotes.map((quote, qIdx) => (
                                <div key={qIdx} className="flex gap-2 text-sm text-gray-500 italic">
                                  <Quote size={14} className="flex-none text-indigo-300 transform scale-x-[-1]" />
                                  <span>"{quote}"</span>
                                </div>
                              ))}
                            </div>
                          )}
                       </div>
                       
                       <div className="flex-none self-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <ChevronRight className="text-gray-300" />
                       </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="h-20"></div> {/* Spacer */}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AnalysisView;
