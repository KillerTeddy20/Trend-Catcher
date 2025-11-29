import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { GroundingChunk, LocationData, Mode } from "../types";

// Initialize the client
// API Key is injected via process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION_SEARCH = `
You are a trend-spotting food expert specializing in Kerala cuisine. 
Your goal is to identify new, viral, and emerging food trends in Kerala by analyzing data from the web (including indexed social media content from Instagram, Facebook, YouTube).
When asked about trends, focus on what is currently popular among youth and foodies in cities like Kochi, Kozhikode, Trivandrum, etc.
Always provide specific restaurant names and locations if available.
`;

const SYSTEM_INSTRUCTION_DEEP = `
You are a culinary anthropologist and data analyst specializing in South Indian food trends.
Analyze the user's query deeply to understand the cultural context, flavor profiles, and socio-economic factors driving specific food trends in Kerala.
Structure your answer with clear reasoning and deep insights.
`;

export const generateTrendResponse = async (
  prompt: string,
  mode: Mode,
  location?: LocationData,
  mediaBase64?: string,
  mediaMimeType?: string
): Promise<{ text: string; groundingChunks?: GroundingChunk[] }> => {
  try {
    let modelName = 'gemini-2.5-flash';
    let config: any = {};
    const parts: any[] = [];

    // 1. Handle Media Inputs (Images/Videos)
    if (mediaBase64 && mediaMimeType) {
      modelName = 'gemini-3-pro-preview'; // Required for high quality media analysis
      parts.push({
        inlineData: {
          data: mediaBase64,
          mimeType: mediaMimeType,
        },
      });
      // Add text prompt after media
      parts.push({ text: prompt || "Identify this food and tell me if it's trending in Kerala." });
    } else {
      // Text-only prompt
      parts.push({ text: prompt });
    }

    // 2. Configure Tools & Models based on Mode
    if (mode === Mode.FAST_SEARCH && !mediaBase64) {
      modelName = 'gemini-2.5-flash';
      config = {
        systemInstruction: SYSTEM_INSTRUCTION_SEARCH,
        tools: [
          { googleSearch: {} },
          { googleMaps: {} } // Combine Search and Maps for best location data
        ],
        toolConfig: location ? {
          retrievalConfig: {
            latLng: {
              latitude: location.latitude,
              longitude: location.longitude
            }
          }
        } : undefined
      };
    } else if (mode === Mode.DEEP_THINK) {
      modelName = 'gemini-3-pro-preview';
      config = {
        systemInstruction: SYSTEM_INSTRUCTION_DEEP,
        thinkingConfig: { thinkingBudget: 32768 }, // Max thinking for deep analysis
      };
    } else if (mode === Mode.MEDIA_ANALYSIS || mediaBase64) {
      // Fallback for explicitly selected media mode or if media was attached
      modelName = 'gemini-3-pro-preview';
      // Search tool is allowed with 3-pro-preview for grounding analysis of the image
      config = {
        tools: [{ googleSearch: {} }] 
      };
    }

    // 3. Call API
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config: config,
    });

    // 4. Extract Data
    const text = response.text || "I couldn't generate a response. Please try again.";
    
    // Extract grounding chunks if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] | undefined;

    return { text, groundingChunks };

  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "Sorry, I encountered an error while fetching the latest trends. Please try again." };
  }
};
