import { GoogleGenAI, Schema, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A catchy title for the audio content",
    },
    overview: {
      type: Type.STRING,
      description: "A brief executive summary of the entire audio file (approx 50 words).",
    },
    segments: {
      type: Type.ARRAY,
      description: "Chronological breakdown of the audio content.",
      items: {
        type: Type.OBJECT,
        properties: {
          startTime: {
            type: Type.NUMBER,
            description: "The start time of this topic in seconds (e.g., 12.5).",
          },
          label: {
            type: Type.STRING,
            description: "A short topic header for this section.",
          },
          summary: {
            type: Type.STRING,
            description: "Detailed description of what is discussed in this section.",
          },
          keyQuotes: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "1-2 verbatim short quotes from this section, if applicable.",
          },
        },
        required: ["startTime", "label", "summary"],
      },
    },
  },
  required: ["title", "overview", "segments"],
};

/**
 * Converts a File object to a Base64 string.
 */
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeAudioContent = async (file: File): Promise<AnalysisResult> => {
  try {
    const audioPart = await fileToGenerativePart(file);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          audioPart,
          {
            text: `Analyze this audio file. 
            1. Identify the main topic and provide a title and overview.
            2. Break the audio down into logical segments/chapters based on topic shifts.
            3. For each segment, provide the precise start time in seconds, a label, and a summary.
            4. Extract key quotes where relevant.
            
            Return the result in strict JSON format based on the provided schema.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Low temperature for factual accuracy
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Error analyzing audio:", error);
    throw error;
  }
};
