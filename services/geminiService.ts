
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GroundingChunk, UserLocation } from '../types';

interface GenerateReliefContentParams {
  prompt: string;
  userLocation?: UserLocation;
  language?: 'en' | 'vi'; 
  regionCoordinates?: { lat: number; lng: number }[]; // Add custom region support
}

/**
 * Generates disaster relief content using the Gemini API with Google Search and Maps grounding.
 * @param {GenerateReliefContentParams} params - The prompt, optional user location, selected language, and optional custom region.
 * @returns {Promise<{ text: string; groundingChunks: GroundingChunk[] }>} The AI-generated text and grounding source links.
 */
export const generateReliefContent = async ({
  prompt,
  userLocation,
  language = 'en',
  regionCoordinates,
}: GenerateReliefContentParams): Promise<{ text: string; groundingChunks: GroundingChunk[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-2.5-flash";

  const config: any = {
    // Enable Google Search for up-to-date information and Google Maps for geographical data.
    tools: [{ googleSearch: {} }, { googleMaps: {} }],
  };

  if (userLocation) {
    config.toolConfig = {
      retrievalConfig: {
        latLng: {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
        },
      },
    };
  }

  // Construct language-specific instruction
  const langInstruction = language === 'vi' 
    ? "Respond in Vietnamese. However, you MUST strictly maintain the following English format for metadata parsing:\n1. The first line must be 'Severity: [Level]' where Level is one of: Low, Medium, High, Critical.\n2. Location lines must be formatted exactly as: 'Location Name [Category] (Lat: X.XXXX, Lng: Y.YYYY)' using English categories: hospital, shelter, alert, general. Do not translate the keywords inside [] or the 'Lat/Lng' labels." 
    : "Respond in English. Strictly maintain the format 'Severity: [Level]' (Low, Medium, High, Critical) and 'Location Name [Category] (Lat: X.XXXX, Lng: Y.YYYY)'.";

  // Construct region-specific instruction if coordinates are provided
  let regionInstruction = "";
  if (regionCoordinates && regionCoordinates.length > 0) {
    const coordsString = regionCoordinates.map(c => `(${c.lat}, ${c.lng})`).join(', ');
    regionInstruction = `\nThe user has explicitly defined a geographic area of interest with the following boundary coordinates (lat, lng): [${coordsString}]. Focus your analysis, search results, and identified locations STRICTLY within or immediately adjacent to this specific region. Prioritize incidents reported inside this boundary.`;
  }

  const finalPrompt = `${langInstruction}${regionInstruction}\n\n${prompt}`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: finalPrompt,
      config: config,
    });

    const text = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return { text, groundingChunks };
  } catch (error) {
    console.error("Error generating content from Gemini:", error);
    // Generic error handling for API key or network issues
    if (error instanceof Error && error.message.includes("Requested entity was not found.")) {
      throw new Error("API key may be invalid or not selected. Please check your API key configuration.");
    }
    throw new Error(`Failed to get relief data: ${(error as Error).message}`);
  }
};