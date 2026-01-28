
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeComplaint(title: string, description: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following college complaint and provide:
      1. Suggested category (Academic, Hostel, Faculty, Infrastructure, or Others)
      2. A 1-sentence summary
      3. Urgency level (Low, Medium, High)
      
      Title: ${title}
      Description: ${description}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            summary: { type: Type.STRING },
            urgency: { type: Type.STRING }
          },
          required: ["category", "summary", "urgency"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Analysis failed:", error);
    return null;
  }
}

export async function suggestResolution(title: string, description: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a college administrator. Draft a professional, empathetic, and short resolution remark (max 30 words) for the following student complaint:
      
      Title: ${title}
      Description: ${description}`,
    });
    return response.text?.trim();
  } catch (error) {
    console.error("Gemini Resolution Suggestion failed:", error);
    return "Issue acknowledged. We are looking into this promptly.";
  }
}
