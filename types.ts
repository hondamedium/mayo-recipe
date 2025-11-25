export interface Ingredient {
  name: string;
  detected: boolean; // true if found in image, false if missing but required
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  difficulty: '簡単' | '普通' | '難しい';
  prepTime: string;
  calories: number;
  ingredients: string[];
  missingIngredients: string[];
  dietaryTags: string[];
  steps: string[];
}

export interface AnalyzeResponse {
  identifiedIngredients: string[];
  recipes: Recipe[];
}

export type ViewState = 'home' | 'analysis' | 'cooking' | 'shopping';

export interface ShoppingItem {
  id: string;
  name: string;
  checked: boolean;
  fromRecipe?: string;
}