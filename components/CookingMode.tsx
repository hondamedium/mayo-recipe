import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, CheckCircle2, ArrowLeft, Clock, Flame } from 'lucide-react';
import { Recipe } from '../types';

interface CookingModeProps {
  recipe: Recipe;
  onClose: () => void;
}

export const CookingMode: React.FC<CookingModeProps> = ({ recipe, onClose }) => {
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);

  const speak = (text: string, index: number) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.onend = () => setPlayingIndex(null);
      setPlayingIndex(index);
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setPlayingIndex(null);
    }
  };

  useEffect(() => {
    return () => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-in slide-in-from-bottom duration-300">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 p-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full text-slate-600">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-bold text-slate-800 truncate max-w-[200px]">{recipe.title}</h2>
        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-slate-50">
        <div className="max-w-2xl mx-auto p-6 space-y-6">
          
          {/* Recipe Info */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <div className="flex gap-4 text-slate-500 text-sm mb-4">
               <div className="flex items-center gap-1">
                 <Clock size={16} />
                 <span>{recipe.prepTime}</span>
               </div>
               <div className="flex items-center gap-1">
                 <Flame size={16} />
                 <span>{recipe.calories} kcal</span>
               </div>
             </div>
             <p className="text-slate-700 leading-relaxed">
               {recipe.description}
             </p>
          </div>

          {/* Ingredients List */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-lg text-slate-800 mb-4 border-b pb-2">材料</h3>
            <ul className="grid grid-cols-2 gap-2">
              {recipe.ingredients.map((ing, i) => (
                <li key={i} className="flex items-center gap-2 text-slate-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {ing}
                </li>
              ))}
            </ul>
          </div>

          {/* Steps List */}
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-800 px-2">作り方</h3>
            {recipe.steps.map((step, index) => (
              <div 
                key={index} 
                className={`bg-white p-5 rounded-2xl shadow-sm border transition-all ${
                  playingIndex === index 
                    ? 'border-emerald-500 ring-2 ring-emerald-100' 
                    : 'border-slate-100'
                }`}
              >
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-slate-900 text-white rounded-full flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1 space-y-3">
                    <p className="text-slate-800 leading-relaxed font-medium">
                      {step}
                    </p>
                    <button 
                      onClick={() => playingIndex === index ? stopSpeaking() : speak(step, index)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        playingIndex === index
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {playingIndex === index ? <VolumeX size={14} /> : <Volume2 size={14} />}
                      {playingIndex === index ? '停止' : '読み上げ'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="h-24" /> {/* Bottom spacer */}
        </div>
      </div>

      {/* Footer Button */}
      <div className="p-4 bg-white border-t border-slate-100 safe-area-bottom fixed bottom-0 w-full md:w-[28rem] md:relative">
         <button 
           onClick={onClose}
           className="w-full py-4 rounded-xl bg-emerald-500 text-white font-bold hover:bg-emerald-600 shadow-lg shadow-emerald-200 flex justify-center items-center gap-2"
         >
           <CheckCircle2 size={20} /> 調理完了！
         </button>
      </div>
    </div>
  );
};