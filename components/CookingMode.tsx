import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Recipe } from '../types';

interface CookingModeProps {
  recipe: Recipe;
  onClose: () => void;
}

export const CookingMode: React.FC<CookingModeProps> = ({ recipe, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop previous
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP'; // Set language to Japanese
      utterance.onend = () => setIsPlaying(false);
      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    // Cleanup on unmount
    return () => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const handleNext = () => {
    stopSpeaking();
    if (currentStep < recipe.steps.length - 1) {
      setCurrentStep(c => c + 1);
    }
  };

  const handlePrev = () => {
    stopSpeaking();
    if (currentStep > 0) {
      setCurrentStep(c => c - 1);
    }
  };

  const progress = ((currentStep + 1) / recipe.steps.length) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 p-4 flex items-center justify-between sticky top-0 z-10">
        <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full text-slate-600">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-bold text-slate-800 truncate max-w-[200px]">{recipe.title}</h2>
        <div className="w-10" /> {/* Spacer */}
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 h-1">
        <div 
          className="bg-emerald-500 h-1 transition-all duration-300" 
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 text-center overflow-y-auto">
        <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-bold mb-6">
          ステップ {currentStep + 1} / {recipe.steps.length}
        </span>
        
        <p className="text-2xl md:text-4xl font-bold text-slate-800 leading-snug mb-8 max-w-2xl">
          {recipe.steps[currentStep]}
        </p>

        <button 
          onClick={() => isPlaying ? stopSpeaking() : speak(recipe.steps[currentStep])}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
            isPlaying 
              ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' 
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {isPlaying ? <VolumeX size={20} /> : <Volume2 size={20} />}
          {isPlaying ? '読み上げ停止' : '読み上げ'}
        </button>
      </div>

      {/* Footer Controls */}
      <div className="p-6 border-t border-slate-100 bg-white safe-area-bottom">
        <div className="flex gap-4 max-w-md mx-auto">
          <button 
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="flex-1 py-4 rounded-xl border border-slate-200 text-slate-600 font-semibold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 flex justify-center items-center gap-2"
          >
            <ChevronLeft size={20} /> 戻る
          </button>
          
          {currentStep === recipe.steps.length - 1 ? (
            <button 
              onClick={onClose}
              className="flex-1 py-4 rounded-xl bg-emerald-500 text-white font-bold hover:bg-emerald-600 shadow-lg shadow-emerald-200 flex justify-center items-center gap-2"
            >
              <CheckCircle2 size={20} /> 完了
            </button>
          ) : (
            <button 
              onClick={handleNext}
              className="flex-1 py-4 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 shadow-lg shadow-slate-200 flex justify-center items-center gap-2"
            >
              次へ <ChevronRight size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};