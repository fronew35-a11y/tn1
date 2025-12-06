import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini API client
// Note: API Key is required in environment variables (process.env.API_KEY)
// This service is prepared for future "Smart Organize" features if needed.
const apiKey = process.env.API_KEY;

let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
} else {
  console.warn("Gemini API Key is missing. AI features will be disabled.");
}

export const getGeminiClient = () => ai;

/**
 * Example function to organize unstructured text into notes
 * (This functionality is currently dormant to preserve the requested minimalist UI)
 */
export const organizeTextToNotes = async (text: string): Promise<string[]> => {
  if (!ai) return [];
  
  try {
    const model = ai.models;
    const response = await model.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Split the following text into short, concise sticky note summaries. Return a JSON array of strings. Text: ${text}`,
      config: {
        responseMimeType: 'application/json'
      }
    });
    
    if (response.text) {
        return JSON.parse(response.text) as string[];
    }
    return [];
  } catch (error) {
    console.error("Failed to generate notes:", error);
    return [];
  }
};
