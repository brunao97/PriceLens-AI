
/**
 * Service for interacting with ElevenLabs API
 * Focus on low latency streaming
 */

// Usando 'Rachel' - Uma voz clara e neutra que se adapta perfeitamente ao PT-BR no modelo Flash v2.5
// A voz anterior (George) tinha sotaque britânico forte.
const VOICE_ID = "Qrdut83w0Cr152Yb4Xn3"; 

// Modelo Flash v2.5 é o estado da arte para latência e suporta PT-BR nativamente
const MODEL_ID = "eleven_flash_v2_5"; 

export const streamSpeech = async (text: string, apiKey: string): Promise<HTMLAudioElement> => {
  if (!apiKey) {
    throw new Error("Chave da API ElevenLabs não fornecida.");
  }

  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}/stream?optimize_streaming_latency=3&output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: text,
          model_id: MODEL_ID,
          voice_settings: {
            stability: 0.4,       // Levemente reduzido para mais expressividade e velocidade
            similarity_boost: 0.8, // Aumentado para manter o timbre da voz consistente
            style: 0.0,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("ElevenLabs API Error Raw:", errorData);
      
      let errorMessage = "Falha ao gerar áudio.";
      if (errorData.detail?.message) {
        errorMessage = errorData.detail.message;
      } else if (errorData.detail?.status === "missing_permissions") {
        errorMessage = "Chave sem permissão. Use uma chave de API Geral (Profile -> API Keys), não uma chave de Agente.";
      } else if (response.status === 401) {
        errorMessage = "Chave de API inválida.";
      }

      throw new Error(errorMessage);
    }

    // Get the blob directly
    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    
    return audio;

  } catch (error) {
    console.error("Error streaming speech:", error);
    throw error;
  }
};