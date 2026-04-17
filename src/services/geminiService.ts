import { GoogleGenAI, Type } from "@google/genai";
import { ScanResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeProductImage(base64Image: string): Promise<ScanResult> {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model: model,
    contents: [
      {
        parts: [
          {
            text: `Analyze this image of a medicine or product packaging. 
            Extract the following information in JSON format:
            1. Product Name (or Medicine Name)
            2. Expiry Date (Format as YYYY-MM-DD if possible, otherwise exactly as shown)
            3. Manufacture Date (Optional, Format as YYYY-MM-DD if possible)
            4. Batch Number (Optional)

            If the image is blurry or information is missing, do your best guess or leave as null.
            Return ONLY the JSON matching the specified schema.`,
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1] || base64Image,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          expiryDate: { type: Type.STRING },
          manufactureDate: { type: Type.STRING },
          batchNumber: { type: Type.STRING },
        },
        required: ["name", "expiryDate"],
      },
    },
  });

  try {
    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as ScanResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Could not analyze the image clearly. Please try again.");
  }
}
