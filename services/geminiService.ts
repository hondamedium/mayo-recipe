import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalyzeResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const recipeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    identifiedIngredients: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "画像内で特定された食材のリスト（日本語）。"
    },
    recipes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          difficulty: { type: Type.STRING, enum: ["簡単", "普通", "難しい"] },
          prepTime: { type: Type.STRING },
          calories: { type: Type.INTEGER },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          missingIngredients: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "レシピに必要だが画像に見当たらない食材。"
          },
          dietaryTags: { type: Type.ARRAY, items: { type: Type.STRING } },
          steps: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["id", "title", "description", "difficulty", "prepTime", "calories", "ingredients", "missingIngredients", "dietaryTags", "steps"]
      }
    }
  },
  required: ["identifiedIngredients", "recipes"]
};

export const analyzeFridgeImage = async (base64Image: string, dietaryFilter?: string): Promise<AnalyzeResponse> => {
  try {
    // Strip prefix if present (e.g., "data:image/jpeg;base64,")
    const cleanBase64 = base64Image.includes('base64,') 
      ? base64Image.split('base64,')[1] 
      : base64Image;

    const prompt = `
      この冷蔵庫や食材の画像を分析してください。
      見える食材を日本語で特定してください。
      これらの食材を主に使用した、4つの異なるレシピを提案してください。
      
      **重要要件：すべてのレシピに必ず「マヨネーズ」を材料として使用してください。**
      マヨネーズが画像に写っていなくても、常備されているものとしてレシピに組み込んでください。
      マヨネーズを活用した、コクのある美味しいレシピを考えてください。
      
      Gemini 3の高度な推論能力を活かし、単なる定番料理だけでなく、意外性のある食材の組み合わせや、味の深みを出すためのマヨネーズの活用法（炒め油の代わり、隠し味など）を提案してください。

      ${dietaryFilter ? `レシピは厳密に '${dietaryFilter}' の食事制限に従ってください。` : ''}
      
      油、塩、コショウ、基本的な調味料などの一般的なパントリーアイテムが不足していても構いませんが、それらは「missingIngredients」リストに記載してください。
      各レシピに一意のIDを生成してください。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: prompt
          }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: recipeSchema,
        // Remove manual thinkingBudget to allow Gemini 3 to decide its own thinking process
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as AnalyzeResponse;

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw error;
  }
};