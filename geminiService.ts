
import { GoogleGenAI, Type } from "@google/genai";


let ai: GoogleGenAI | null = null;

const getAiClient = () => {
  if (!ai) {
    const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("Gemini API Key is missing. AI features will not work.");
      return null;
    }
    ai = new GoogleGenAI({ apiKey });
  }
  return ai;
};

export async function analyzeComplaint(title: string, description: string) {
  try {
    const client = getAiClient();
    if (!client) return null;
    const response = await client.models.generateContent({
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
    console.error("Analysis failed:", error);
    return null;
  }
}

export async function suggestResolution(title: string, description: string) {
  try {
    const client = getAiClient();
    if (!client) return "Issue acknowledged (AI Unavailable).";
    const response = await client.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a college administrator. Draft a professional, empathetic, and short resolution remark (max 30 words) for the following student complaint:
      
      Title: ${title}
      Description: ${description}`,
    });
    return response.text?.trim();
  } catch (error) {
    console.error("Resolution Suggestion failed:", error);
    return "Issue acknowledged. We are looking into this promptly.";
  }
}
