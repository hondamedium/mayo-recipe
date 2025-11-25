import React from 'react';
import { Clock, Flame, ChefHat, AlertCircle } from 'lucide-react';
import { Recipe } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
  onSelect: (recipe: Recipe) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onSelect }) => {
  const difficultyColor = {
    '簡単': 'text-green-600 bg-green-100',
    '普通': 'text-yellow-600 bg-yellow-100',
    '難しい': 'text-red-600 bg-red-100',
  }[recipe.difficulty] || 'text-slate-600 bg-slate-100';

  return (
    <div 
      onClick={() => onSelect(recipe)}
      className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
    >
      <div className="h-32 bg-gradient-to-r from-slate-200 to-slate-100 relative overflow-hidden">
         {/* Placeholder or generate image logic could go here */}
         <div className="absolute inset-0 flex items-center justify-center text-slate-300">
            <ChefHat size={48} className="opacity-20 group-hover:scale-110 transition-transform duration-500" />
         </div>
         <div className="absolute bottom-2 left-3 flex gap-2">
           {recipe.dietaryTags.slice(0, 2).map(tag => (
             <span key={tag} className="text-xs font-medium bg-black/50 text-white px-2 py-1 rounded-full backdrop-blur-sm">
               {tag}
             </span>
           ))}
         </div>
      </div>
      
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-slate-800 leading-tight">{recipe.title}</h3>
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${difficultyColor}`}>
            {recipe.difficulty}
          </span>
        </div>
        
        <div className="flex items-center gap-4 text-slate-500 text-sm mb-4">
          <div className="flex items-center gap-1">
            <Clock size={14} />
            <span>{recipe.prepTime}</span>
          </div>
          <div className="flex items-center gap-1">
            <Flame size={14} />
            <span>{recipe.calories} kcal</span>
          </div>
        </div>

        {recipe.missingIngredients.length > 0 && (
          <div className="flex items-start gap-2 text-xs text-amber-600 bg-amber-50 p-2 rounded-lg">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span>不足: {recipe.missingIngredients.slice(0, 3).join(', ')}{recipe.missingIngredients.length > 3 ? '...' : ''}</span>
          </div>
        )}
      </div>
    </div>
  );
};