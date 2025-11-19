
import { GoogleGenAI } from "@google/genai";
import { ProductData } from "../types";

// Initialize Gemini API Client
// NOTE: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Step 1: Identify the product using Gemini Flash Image (Nano Banana)
 * We capture a snapshot and ask the model to name the product.
 */
export const identifyProductFromImage = async (base64Image: string): Promise<string | null> => {
  try {
    // Using 'gemini-2.5-flash-image' (Nano Banana) for image analysis
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: 'image/jpeg',
            },
          },
          {
            text: "Identifique o produto comercial principal nesta imagem. Retorne APENAS o nome específico do produto (Marca + Modelo). Se nenhum produto claro for visível, retorne 'NULL'. Não adicione nenhum outro texto."
          },
        ],
      },
    });

    const text = response.text?.trim();
    if (!text || text === 'NULL' || text.toLowerCase().includes('no product')) {
      return null;
    }
    return text;
  } catch (error) {
    console.error("Erro ao identificar produto:", error);
    throw error;
  }
};

/**
 * Step 2: Find the lowest price using Gemini Flash with Google Search Grounding
 */
export const findLowestPrice = async (productName: string): Promise<Partial<ProductData>> => {
  try {
    // Using 'gemini-2.5-flash' for search grounding tasks
    // Prompt adjusted for Brazilian market (R$)
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Encontre o menor preço atual online no Brasil para "${productName}". 
      Forneça um resumo muito curto neste formato exato: "Preço: [Preço em R$] | Loja: [Nome da Loja]". 
      Exemplo: "Preço: R$ 199,99 | Loja: Amazon Brasil"`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text?.trim() || "";
    
    // Extract grounding chunk URL if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    let url = "";
    if (groundingChunks && groundingChunks.length > 0) {
        const webChunk = groundingChunks.find((c: any) => c.web?.uri);
        if (webChunk) {
            url = webChunk.web.uri;
        }
    }

    // Parsing based on Portuguese keywords
    const priceMatch = text.match(/Preço:\s*([^|]+)/i);
    const storeMatch = text.match(/Loja:\s*(.+)/i);

    const price = priceMatch ? priceMatch[1].trim() : "Ver Link";
    const store = storeMatch ? storeMatch[1].trim() : "Online";

    return {
      price,
      store,
      url
    };

  } catch (error) {
    console.error("Erro ao buscar preço:", error);
    return { price: "Desconhecido", store: "Desconhecido" };
  }
};
