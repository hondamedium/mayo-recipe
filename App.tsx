import React, { useState, useEffect } from 'react';
import { CameraView } from './components/CameraView';
import { RecipeCard } from './components/RecipeCard';
import { CookingMode } from './components/CookingMode';
import { ShoppingListView } from './components/ShoppingListView';
import { analyzeFridgeImage } from './services/geminiService';
import { Recipe, ViewState, ShoppingItem } from './types';
import { 
  LayoutGrid, 
  ShoppingCart, 
  Plus, 
  Loader2, 
  ChefHat, 
  Filter,
  ChevronLeft
} from 'lucide-react';

const DIETARY_OPTIONS = ['指定なし', 'ベジタリアン', 'ビーガン', 'グルテンフリー', 'ケト', 'パレオ'];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('home');
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [dietaryFilter, setDietaryFilter] = useState('指定なし');
  const [showFilters, setShowFilters] = useState(false);
  const [identifiedIngredients, setIdentifiedIngredients] = useState<string[]>([]);

  const handleCapture = async (imgData: string) => {
    setImage(imgData);
    setView('analysis');
    setIsLoading(true);
    
    try {
      const filter = dietaryFilter !== '指定なし' ? dietaryFilter : undefined;
      const data = await analyzeFridgeImage(imgData, filter);
      setIdentifiedIngredients(data.identifiedIngredients);
      setRecipes(data.recipes);
    } catch (error) {
      console.error(error);
      alert("画像の分析に失敗しました。もう一度お試しください。");
      setView('home');
    } finally {
      setIsLoading(false);
    }
  };

  const addToShoppingList = (ingredient: string, recipeTitle?: string) => {
    const newItem: ShoppingItem = {
      id: Date.now().toString() + Math.random(),
      name: ingredient,
      checked: false,
      fromRecipe: recipeTitle
    };
    setShoppingList(prev => [...prev, newItem]);
  };

  const handleAddAllMissing = (recipe: Recipe) => {
    recipe.missingIngredients.forEach(ing => addToShoppingList(ing, recipe.title));
    alert(`${recipe.missingIngredients.length} 点を買い物リストに追加しました！`);
  };

  // Navigation Handler
  const renderView = () => {
    switch (view) {
      case 'home':
        return <CameraView onCapture={handleCapture} />;
      
      case 'analysis':
        if (isLoading) {
          return (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center space-y-6">
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
                <Loader2 size={48} className="text-emerald-600 animate-spin relative z-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-slate-800">冷蔵庫を分析中...</h3>
                <p className="text-slate-500 max-w-xs mx-auto">Gemini 3 Proが食材を特定し、マヨネーズを使ったレシピを考案中です。</p>
              </div>
              {image && (
                <div className="w-32 h-32 rounded-xl overflow-hidden shadow-lg border-2 border-white mx-auto mt-8 rotate-3">
                  <img src={image} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          );
        }

        return (
          <div className="h-full flex flex-col bg-slate-50">
            <div className="bg-white p-4 shadow-sm sticky top-0 z-10">
               <div className="flex items-center justify-between mb-4">
                  <button onClick={() => setView('home')} className="p-2 -ml-2 text-slate-600 hover:bg-slate-50 rounded-full">
                    <ChevronLeft />
                  </button>
                  <h1 className="font-bold text-lg flex items-center gap-2">
                    <ChefHat className="text-emerald-500" size={20}/> 
                    {identifiedIngredients.length} 個の食材を発見
                  </h1>
                  <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className={`p-2 rounded-full transition-colors ${showFilters ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                  >
                    <Filter size={20} />
                  </button>
               </div>
               
               {/* Horizontal Scroll Ingredients */}
               <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                 {identifiedIngredients.map((ing, i) => (
                   <span key={i} className="flex-shrink-0 px-3 py-1 bg-slate-100 text-slate-600 text-sm rounded-full border border-slate-200">
                     {ing}
                   </span>
                 ))}
               </div>

               {/* Filter Drawer */}
               {showFilters && (
                 <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100 animate-in slide-in-from-top-2 fade-in duration-200">
                   <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">食事制限</h4>
                   <div className="flex flex-wrap gap-2">
                     {DIETARY_OPTIONS.map(opt => (
                       <button
                         key={opt}
                         onClick={() => {
                           setDietaryFilter(opt);
                           // Trigger re-analysis if image exists? 
                           // For simplicity in this demo, just setting filter state which applies to NEXT scan
                           // Or we could filter displayed recipes if we requested more.
                           // Ideally we re-request from AI, but let's just update the UI state for now.
                           if (image && !isLoading) handleCapture(image);
                         }}
                         className={`px-3 py-1.5 text-sm rounded-lg transition-all ${
                           dietaryFilter === opt 
                             ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200' 
                             : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
                         }`}
                       >
                         {opt}
                       </button>
                     ))}
                   </div>
                 </div>
               )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <h2 className="font-bold text-slate-800 text-lg">おすすめレシピ</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recipes.map(recipe => (
                  <div key={recipe.id} className="relative group">
                    <RecipeCard recipe={recipe} onSelect={setSelectedRecipe} />
                    {recipe.missingIngredients.length > 0 && (
                       <button 
                         onClick={(e) => {
                           e.stopPropagation();
                           handleAddAllMissing(recipe);
                         }}
                         className="absolute top-3 right-3 bg-white/90 backdrop-blur p-2 rounded-full shadow-sm text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-emerald-50"
                         title="不足している材料を買い物リストに追加"
                       >
                         <Plus size={16} />
                       </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'shopping':
        return (
          <ShoppingListView 
            items={shoppingList}
            onAdd={(name) => addToShoppingList(name)}
            onRemove={(id) => setShoppingList(l => l.filter(i => i.id !== id))}
            onToggle={(id) => setShoppingList(l => l.map(i => i.id === id ? { ...i, checked: !i.checked } : i))}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-screen w-full bg-slate-100 flex justify-center overflow-hidden">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col relative overflow-hidden">
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-hidden relative">
          {renderView()}
        </main>

        {/* Bottom Navigation */}
        {!selectedRecipe && !isLoading && view !== 'home' && (
          <div className="bg-white border-t border-slate-100 px-6 py-4 flex justify-around items-center safe-area-bottom z-20">
            <button 
              onClick={() => setView('home')}
              className={`flex flex-col items-center gap-1 ${view === 'home' || view === 'analysis' ? 'text-emerald-600' : 'text-slate-400'}`}
            >
              <LayoutGrid size={24} />
              <span className="text-xs font-medium">レシピ</span>
            </button>
            
            <button 
              onClick={() => setView('home')}
              className="bg-slate-900 text-white p-4 rounded-full shadow-lg shadow-slate-300 -mt-8 border-4 border-white transition-transform hover:-translate-y-1 active:translate-y-0"
            >
              <div className="bg-emerald-500 w-3 h-3 rounded-full absolute top-3 right-3 animate-ping" />
              <ChefHat size={24} />
            </button>

            <button 
               onClick={() => setView('shopping')}
               className={`flex flex-col items-center gap-1 ${view === 'shopping' ? 'text-emerald-600' : 'text-slate-400'}`}
            >
              <div className="relative">
                <ShoppingCart size={24} />
                {shoppingList.filter(i => !i.checked).length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {shoppingList.filter(i => !i.checked).length}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium">買い物</span>
            </button>
          </div>
        )}

        {/* Cooking Mode Overlay */}
        {selectedRecipe && (
          <CookingMode 
            recipe={selectedRecipe} 
            onClose={() => setSelectedRecipe(null)} 
          />
        )}
      </div>
    </div>
  );
};

export default App;