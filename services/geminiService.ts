
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeComplaint = async (description: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following technical complaint description and provide a JSON response with:
      1. category: (e.g., Hardware, Software, Network, User Error)
      2. priority: (Low, Medium, High, Critical)
      3. sentiment: (Frustrated, Neutral, Happy)
      4. suggestedResolution: A brief technical recommendation.

      Complaint: "${description}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            priority: { type: Type.STRING },
            sentiment: { type: Type.STRING },
            suggestedResolution: { type: Type.STRING },
          },
          required: ["category", "priority", "sentiment", "suggestedResolution"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return null;
  }
};

export const technicalizeSpeech = async (transcript: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a professional technician assistant. Convert the following informal voice transcript (usually in Roman Urdu/English) into a brief, professional technical service remark in English.
      
      Input: "${transcript}"
      Professional Output:`,
    });
    return response.text?.trim() || transcript;
  } catch (error) {
    console.error("Speech translation failed:", error);
    return transcript;
  }
};
