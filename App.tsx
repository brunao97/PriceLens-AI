
import React, { useRef, useEffect, useState, useCallback } from 'react';
import ScannerOverlay from './components/ScannerOverlay';
import { identifyProductFromImage, findLowestPrice } from './services/geminiService';
import { streamSpeech } from './services/elevenLabsService';
import { AppState, ProductData } from './types';

const App: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [productData, setProductData] = useState<ProductData | null>(null);
  const [scanHistory, setScanHistory] = useState<ProductData[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  // Settings State
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(true);
  const [elevenLabsKey, setElevenLabsKey] = useState<string>("");
  const [ttsError, setTtsError] = useState<string | null>(null);

  // Initialize Webcam
  useEffect(() => {
    const startCamera = async () => {
      try {
        // Request camera with preferred resolution and facing mode
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            facingMode: 'environment', // Prefer back camera on mobile
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: false
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera access denied:", err);
        setError("Por favor, permita o acesso à câmera para usar o PriceLens.");
        setAppState(AppState.ERROR);
      }
    };

    startCamera();

    // Cleanup function
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Clear TTS error when key changes
  useEffect(() => {
    if (ttsError) setTtsError(null);
  }, [elevenLabsKey]);

  // Capture Frame Helper
  const captureFrame = useCallback((): string | null => {
    if (!videoRef.current || !canvasRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return null;

    // Nota: Capturamos o frame de vídeo bruto aqui.
    // Mesmo que o elemento de vídeo esteja espelhado via CSS (scale-x-[-1]),
    // o drawImage desenha o frame original.
    // Isso é CORRETO porque queremos que a IA leia textos corretamente (não espelhados).
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    return dataUrl.split(',')[1]; 
  }, []);

  // Helper to play audio with error handling
  const playTTS = async (text: string) => {
    if (!isVoiceEnabled || !elevenLabsKey) return;
    
    setTtsError(null);
    try {
      const audio = await streamSpeech(text, elevenLabsKey);
      await audio.play();
    } catch (e: any) {
      console.error("TTS Playback failed:", e);
      setTtsError(e.message || "Erro ao reproduzir áudio");
    }
  };

  // Test Voice Function
  const handleTestVoice = () => {
    playTTS("Olá! O sistema de voz está funcionando corretamente.");
  };

  // Main Scan Logic
  const handleScan = useCallback(async () => {
    if (appState !== AppState.IDLE && appState !== AppState.RESULT) return;

    setAppState(AppState.SCANNING);
    setTtsError(null); // Clear previous audio errors on new scan
    
    await new Promise(r => setTimeout(r, 600));

    const base64Image = captureFrame();
    if (!base64Image) {
      setAppState(AppState.IDLE);
      return;
    }

    try {
      // 1. Identify
      setAppState(AppState.ANALYZING);
      const productName = await identifyProductFromImage(base64Image);

      if (!productName) {
        alert("Nenhum produto detectado. Tente chegar mais perto ou melhorar a iluminação.");
        setAppState(AppState.IDLE);
        return;
      }

      // 2. Search Price
      setAppState(AppState.SEARCHING);
      const priceInfo = await findLowestPrice(productName);

      const newData: ProductData = {
        name: productName,
        price: priceInfo.price,
        store: priceInfo.store,
        url: priceInfo.url,
        timestamp: Date.now()
      };

      // 3. Show Result
      setProductData(newData);
      setScanHistory(prev => [...prev, newData]);
      setAppState(AppState.RESULT);

      // 4. Speak Result
      let textToSpeak = "";
      if (priceInfo.price && priceInfo.price !== "Desconhecido" && priceInfo.store) {
          textToSpeak = `Encontrei ${productName} por ${priceInfo.price} na loja ${priceInfo.store}.`;
      } else {
          textToSpeak = `Encontrei ${productName}.`;
      }
      
      // Call TTS handler
      playTTS(textToSpeak);

    } catch (e) {
      console.error("Scan failed", e);
      alert("Algo deu errado durante a análise. Por favor, tente novamente.");
      setAppState(AppState.IDLE);
    }
  }, [appState, captureFrame, isVoiceEnabled, elevenLabsKey]);

  const handleReset = () => {
    setProductData(null);
    setAppState(AppState.IDLE);
  };

  const handleToggleVoice = () => {
    setIsVoiceEnabled(prev => !prev);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      <canvas ref={canvasRef} className="hidden" />

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        // Adicionado scale-x-[-1] para espelhar o vídeo horizontalmente
        className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
      />

      {appState === AppState.ERROR && (
         <div className="absolute inset-0 z-50 flex items-center justify-center bg-black text-white p-6 text-center">
           <div>
             <h2 className="text-2xl font-bold text-red-500 mb-2">Erro na Câmera</h2>
             <p>{error}</p>
             <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-6 py-2 bg-white text-black rounded-full font-bold"
             >
               Tentar Novamente
             </button>
           </div>
         </div>
      )}

      {appState !== AppState.ERROR && (
        <ScannerOverlay 
          appState={appState} 
          productData={productData} 
          scanHistory={scanHistory}
          onScan={handleScan}
          onReset={handleReset}
          isVoiceEnabled={isVoiceEnabled}
          onToggleVoice={handleToggleVoice}
          elevenLabsKey={elevenLabsKey}
          onElevenLabsKeyChange={setElevenLabsKey}
          ttsError={ttsError}
          onTestVoice={handleTestVoice}
        />
      )}
    </div>
  );
};

export default App;
