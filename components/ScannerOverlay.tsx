
import React, { useState, useMemo } from 'react';
import { AppState, ProductData } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ScannerOverlayProps {
  appState: AppState;
  productData: ProductData | null;
  scanHistory: ProductData[];
  onScan: () => void;
  onReset: () => void;
  isVoiceEnabled: boolean;
  onToggleVoice: () => void;
  elevenLabsKey: string;
  onElevenLabsKeyChange: (key: string) => void;
  ttsError: string | null;
  onTestVoice: () => void;
}

const ScannerOverlay: React.FC<ScannerOverlayProps> = ({ 
  appState, 
  productData,
  scanHistory,
  onScan, 
  onReset,
  isVoiceEnabled,
  onToggleVoice,
  elevenLabsKey,
  onElevenLabsKeyChange,
  ttsError,
  onTestVoice
}) => {
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [isHistoryOpen, setHistoryOpen] = useState(false);

  // Prepare data for the chart
  const chartData = useMemo(() => {
    return scanHistory.map((item, index) => {
      // Parse price string "R$ 199,90" -> 199.90
      let priceValue = 0;
      if (item.price && item.price !== 'Desconhecido') {
        // Remove R$, dots for thousands, replace comma with dot
        const clean = item.price.replace(/[^\d,]/g, '').replace(',', '.');
        priceValue = parseFloat(clean);
      }
      
      return {
        name: item.name.length > 15 ? item.name.substring(0, 15) + '...' : item.name,
        fullName: item.name,
        price: priceValue,
        displayPrice: item.price,
        store: item.store,
        id: index
      };
    }).filter(d => d.price > 0); // Filter out items with unknown prices for the chart
  }, [scanHistory]);

  // Helper to render status badges
  const renderStatus = () => {
    switch (appState) {
      case AppState.ANALYZING:
        return (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center space-y-3 z-20 pointer-events-none">
            <div className="relative">
               <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-emerald-400"></div>
               <div className="absolute inset-0 animate-pulse-ring rounded-full bg-emerald-500/20"></div>
            </div>
            <div className="text-emerald-400 font-bold tracking-widest uppercase bg-black/70 px-4 py-2 rounded-lg backdrop-blur-md border border-emerald-500/30 text-center whitespace-nowrap shadow-lg">
              Identificando...
            </div>
          </div>
        );
      case AppState.SEARCHING:
        return (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center space-y-3 z-20 pointer-events-none">
             <div className="relative">
                <div className="animate-pulse rounded-full h-16 w-16 bg-blue-500/20 flex items-center justify-center border border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.5)]">
                    <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
             </div>
            <div className="text-blue-400 font-bold tracking-widest uppercase bg-black/70 px-4 py-2 rounded-lg backdrop-blur-md border border-blue-500/30 text-center whitespace-nowrap shadow-lg">
              Pesquisando Preços...
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  // Custom Tooltip for Chart
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black/90 border border-emerald-500/30 p-3 rounded-lg shadow-xl backdrop-blur-sm">
          <p className="text-white text-xs font-bold mb-1">{payload[0].payload.fullName}</p>
          <p className="text-emerald-400 text-sm font-bold">
             {payload[0].payload.displayPrice}
          </p>
          <p className="text-gray-400 text-[10px] uppercase">{payload[0].payload.store}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="absolute inset-0 flex flex-col justify-between p-4 md:p-6 z-10 overflow-hidden">
      
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto z-30">
        
        {/* Left: Logo & History Button */}
        <div className="flex space-x-3">
          <div className="bg-black/60 backdrop-blur-md border border-white/10 px-4 py-3 rounded-2xl shadow-lg flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
            <div>
               <h1 className="text-lg font-bold bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent leading-none">
                 PriceLens
               </h1>
               <p className="text-[10px] text-gray-400 uppercase tracking-wider leading-none mt-1">AI Scanner</p>
            </div>
          </div>

          <button 
             onClick={() => setHistoryOpen(true)}
             className="p-3 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-white hover:bg-white/10 transition-colors active:scale-95 flex items-center justify-center"
             aria-label="Histórico"
           >
             <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
             </svg>
           </button>
        </div>
        
        {/* Right: Status & Settings */}
        <div className="flex items-center space-x-3">
           {/* Live Indicator */}
           <div className={`hidden md:flex px-3 py-1.5 rounded-full text-xs font-bold border items-center space-x-2 transition-all duration-300 ${appState === AppState.IDLE || appState === AppState.RESULT ? 'border-emerald-500/30 text-emerald-400 bg-emerald-900/20' : 'border-gray-500/30 text-gray-400 bg-gray-900/20'}`}>
              <div className={`w-2 h-2 rounded-full ${appState === AppState.IDLE || appState === AppState.RESULT ? 'bg-emerald-400 animate-ping' : 'bg-gray-400'}`}></div>
              <span>AO VIVO</span>
           </div>

           {/* Settings Button */}
           <button 
             onClick={() => setSettingsOpen(true)}
             className="p-3 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-white hover:bg-white/10 transition-colors active:scale-95 relative"
             aria-label="Configurações"
           >
             {ttsError && (
               <span className="absolute top-0 right-0 -mt-1 -mr-1 w-3 h-3 bg-red-500 rounded-full border border-black"></span>
             )}
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
             </svg>
           </button>
        </div>
      </div>

      {/* Center Reticle */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className={`relative w-72 h-72 md:w-[500px] md:h-[500px] lg:w-[600px] lg:h-[600px] transition-all duration-700 ease-out ${appState === AppState.SCANNING ? 'scale-110' : 'scale-100'}`}>
          
          {/* Corner Brackets */}
          <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-emerald-500/80 rounded-tl-lg shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
          <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-emerald-500/80 rounded-tr-lg shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
          <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-emerald-500/80 rounded-bl-lg shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
          <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-emerald-500/80 rounded-br-lg shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
          
          {/* Background Grid (Subtle) */}
          <div className="absolute inset-0 border border-white/5 bg-white/5 backdrop-blur-[1px] rounded-lg grid grid-cols-2 grid-rows-2">
             <div className="border-r border-b border-white/5"></div>
             <div className="border-b border-white/5"></div>
             <div className="border-r border-white/5"></div>
          </div>

          {/* Visual Feedback for Scanning (Focus/Pulse) */}
          {appState === AppState.SCANNING && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
               {/* Outer diffuse glow */}
               <div className="absolute w-full h-full bg-emerald-500/10 blur-xl rounded-lg animate-pulse"></div>
               
               {/* Central Targeting Ring */}
               <div className="w-32 h-32 md:w-48 md:h-48 border border-emerald-500/40 rounded-full animate-[ping_1.5s_ease-in-out_infinite]"></div>
               
               {/* Inner Focus Crosshair */}
               <div className="absolute w-4 h-4 opacity-70">
                  <div className="absolute top-1/2 left-0 w-full h-[2px] bg-emerald-400"></div>
                  <div className="absolute left-1/2 top-0 h-full w-[2px] bg-emerald-400"></div>
               </div>
            </div>
          )}

          {/* Scanning Animation Line */}
          {(appState === AppState.SCANNING || appState === AppState.ANALYZING) && (
            <div className="scan-line"></div>
          )}
        </div>
        {renderStatus()}
      </div>

      {/* Result Card */}
      <div className="pointer-events-auto w-full max-w-md mx-auto z-30 flex justify-center">
        {appState === AppState.RESULT && productData && (
          <div className="w-full bg-black/80 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-6 shadow-[0_10px_40px_rgba(0,0,0,0.5)] animate-fade-in-up mb-16 md:mb-0 relative overflow-hidden group">
            
            {/* Card Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-3">
                 <div className="overflow-hidden">
                    <p className="text-xs text-emerald-400 font-bold uppercase tracking-wider mb-1">Produto Detectado</p>
                    <h2 className="text-2xl font-bold text-white leading-tight break-words">{productData.name}</h2>
                 </div>
                 <button onClick={onReset} className="p-2 -mr-2 -mt-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                   <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>
              
              <div className="flex items-baseline space-x-3 mb-6">
                <span className="text-4xl font-bold text-emerald-400 drop-shadow-lg">{productData.price}</span>
                <span className="text-sm text-gray-400 font-medium">via {productData.store}</span>
              </div>

              {productData.url ? (
                <a 
                  href={productData.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block w-full bg-emerald-500 hover:bg-emerald-400 text-black text-center font-bold py-4 rounded-xl transition-all transform active:scale-95 shadow-lg shadow-emerald-500/20 flex items-center justify-center space-x-2"
                >
                  <span>Ver Oferta na Loja</span>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </a>
              ) : (
                 <button disabled className="block w-full bg-gray-700 text-gray-400 text-center font-bold py-4 rounded-xl cursor-not-allowed">
                   Link indisponível
                 </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Scan Button */}
      <div className="pointer-events-auto absolute bottom-8 left-1/2 transform -translate-x-1/2 z-30">
        {appState === AppState.IDLE || appState === AppState.RESULT ? (
          <button 
            onClick={onScan}
            className="group relative flex items-center justify-center w-24 h-24 rounded-full focus:outline-none"
            aria-label="Escanear"
          >
             {/* Outer Ring */}
             <div className="absolute inset-0 rounded-full border border-white/20 bg-white/5 backdrop-blur-sm scale-100 group-hover:scale-110 transition-transform duration-300"></div>
             {/* Inner Circle */}
             <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 shadow-[0_0_20px_rgba(16,185,129,0.6)] flex items-center justify-center transform group-active:scale-90 transition-transform duration-150 border-4 border-black/20">
                <svg className="w-10 h-10 text-white drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
             </div>
          </button>
        ) : null}
      </div>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in-up px-4">
          <div className="bg-[#111] border border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Configurações</h2>
              <button 
                onClick={() => setSettingsOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="space-y-6">
              {/* Voice Toggle */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${isVoiceEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-800 text-gray-400'}`}>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      {isVoiceEnabled ? (
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                      ) : (
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                      )}
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-white">Voz da ElevenLabs</p>
                    <p className="text-xs text-gray-400">Usar Modelo Flash v2.5 (Baixa Latência)</p>
                  </div>
                </div>
                
                <button 
                  onClick={onToggleVoice}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${isVoiceEnabled ? 'bg-emerald-500' : 'bg-gray-700'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${isVoiceEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              {/* ElevenLabs API Key Input */}
              <div className="pt-4 border-t border-white/5">
                  <label className="block text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">ElevenLabs API Key</label>
                  <div className="flex space-x-2">
                    <input 
                      type="password"
                      value={elevenLabsKey}
                      onChange={(e) => onElevenLabsKeyChange(e.target.value)}
                      placeholder="Cole sua chave 'xi-...' aqui"
                      className={`w-full bg-black/50 border ${ttsError ? 'border-red-500 animate-pulse' : 'border-white/10'} rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500 transition-colors placeholder-gray-700`}
                    />
                    <button 
                      onClick={onTestVoice}
                      disabled={!elevenLabsKey || !isVoiceEnabled}
                      className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Testar
                    </button>
                  </div>
                  
                  {ttsError ? (
                    <p className="text-[10px] text-red-400 mt-2 font-medium">{ttsError}</p>
                  ) : (
                    <p className="text-[10px] text-gray-500 mt-2">Necessária para gerar áudio. Use uma chave de API normal, não de Agente.</p>
                  )}
              </div>

              <div className="pt-4 border-t border-white/5">
                 <p className="text-xs text-gray-500 text-center">Versão 2.4.0 • Powered by Gemini & ElevenLabs</p>
              </div>
            </div>

            <button 
              onClick={() => setSettingsOpen(false)}
              className="w-full mt-6 bg-white/10 hover:bg-white/20 text-white font-medium py-3 rounded-xl transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* History/Chart Modal */}
      {isHistoryOpen && (
         <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-fade-in-up px-4">
            <div className="bg-[#111] border border-white/10 rounded-2xl w-full max-w-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col">
               <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center space-x-2">
                     <div className="p-2 bg-emerald-500/20 rounded-lg">
                        <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                     </div>
                     <h2 className="text-xl font-bold text-white">Histórico de Escaneamento</h2>
                  </div>
                  <button 
                     onClick={() => setHistoryOpen(false)}
                     className="text-gray-400 hover:text-white transition-colors"
                  >
                     <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
               </div>

               {chartData.length > 0 ? (
                  <div className="flex-1 min-h-[300px] w-full">
                     <div className="bg-white/5 rounded-xl p-4 border border-white/10 h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                           <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                              <XAxis 
                                 dataKey="name" 
                                 stroke="#666" 
                                 tick={{fill: '#9ca3af', fontSize: 10}} 
                                 tickLine={false}
                                 axisLine={{stroke: '#333'}}
                              />
                              <YAxis 
                                 stroke="#666" 
                                 tick={{fill: '#9ca3af', fontSize: 10}} 
                                 tickLine={false}
                                 axisLine={{stroke: '#333'}}
                                 tickFormatter={(value) => `R$ ${value}`}
                              />
                              <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                              <Bar dataKey="price" radius={[4, 4, 0, 0]}>
                                 {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.price > 500 ? '#f59e0b' : '#10b981'} />
                                 ))}
                              </Bar>
                           </BarChart>
                        </ResponsiveContainer>
                     </div>
                     <div className="mt-4 text-xs text-center text-gray-500">
                        * Mostrando preços encontrados nesta sessão.
                     </div>
                  </div>
               ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                     <svg className="w-16 h-16 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                     </svg>
                     <p>Nenhum produto escaneado ainda.</p>
                  </div>
               )}
            </div>
         </div>
      )}
    </div>
  );
};

export default ScannerOverlay;
