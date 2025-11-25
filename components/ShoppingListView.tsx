import React from 'react';
import { Trash2, Plus, ShoppingCart } from 'lucide-react';
import { ShoppingItem } from '../types';

interface ShoppingListViewProps {
  items: ShoppingItem[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onAdd: (name: string) => void;
}

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({ items, onToggle, onRemove, onAdd }) => {
  const [newItem, setNewItem] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItem.trim()) {
      onAdd(newItem.trim());
      setNewItem('');
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-6 bg-slate-50 border-b border-slate-100">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ShoppingCart className="text-emerald-600" /> 買い物リスト
        </h2>
        <p className="text-slate-500 text-sm mt-1">残り {items.filter(i => !i.checked).length} 点</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {items.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <p>リストは空です。</p>
            <p className="text-sm">手動で追加するか、レシピから追加してください。</p>
          </div>
        )}
        
        {items.map(item => (
          <div 
            key={item.id}
            className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
              item.checked ? 'bg-slate-50 border-transparent opacity-60' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <input 
              type="checkbox" 
              checked={item.checked}
              onChange={() => onToggle(item.id)}
              className="w-5 h-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <div className="flex-1">
              <p className={`font-medium ${item.checked ? 'line-through text-slate-500' : 'text-slate-800'}`}>
                {item.name}
              </p>
              {item.fromRecipe && (
                <p className="text-xs text-emerald-600">レシピ: {item.fromRecipe}</p>
              )}
            </div>
            <button 
              onClick={() => onRemove(item.id)}
              className="text-slate-400 hover:text-red-500 p-2"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-slate-100 bg-slate-50">
        <div className="flex gap-2">
          <input 
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="アイテムを追加..."
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button 
            type="submit"
            disabled={!newItem.trim()}
            className="bg-slate-900 text-white p-3 rounded-xl hover:bg-slate-800 disabled:opacity-50"
          >
            <Plus size={24} />
          </button>
        </div>
      </form>
    </div>
  );
};