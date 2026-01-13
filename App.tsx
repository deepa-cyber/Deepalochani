
import React, { useState, useEffect, useMemo } from 'react';
import { ALPHABET } from './constants.tsx';
import { AppState, Sticker, ArtStyle } from './types.ts';
import { generateImageForWord, speakText } from './geminiService.ts';

const STYLES: ArtStyle[] = ['Realistic', 'Fairy', 'Vehicle', 'Flower', 'Space', 'Ocean'];

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('LEARN');
  const [selectedStyle, setSelectedStyle] = useState<ArtStyle>('Realistic');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [lastGenerated, setLastGenerated] = useState<{imageUrl: string, word: string, letter: string} | null>(null);
  const [customLetter, setCustomLetter] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('alpha-art-stickers');
    if (saved) setStickers(JSON.parse(saved));
  }, []);

  const completedLetters = useMemo(() => {
    return new Set(stickers.map(s => s.letter.toUpperCase()));
  }, [stickers]);

  const level = completedLetters.size >= 26 ? 2 : 1;

  const saveSticker = (sticker: Sticker) => {
    const isNew = !completedLetters.has(sticker.letter);
    const updated = [sticker, ...stickers].slice(0, 100);
    setStickers(updated);
    localStorage.setItem('alpha-art-stickers', JSON.stringify(updated));

    if (level === 1 && isNew && (completedLetters.size + 1) === 26) {
      setAppState('LEVEL_UP');
      speakText("Amazing! You finished the whole alphabet! Level 2 is open!");
    }
  };

  const handleMagic = async (letter: string, word?: string) => {
    if (isGenerating || !letter) return;
    
    const targetLetter = letter.toUpperCase();
    const info = ALPHABET.find(a => a.letter === targetLetter);
    const targetWord = word || (info ? info.suggestions[Math.floor(Math.random() * info.suggestions.length)] : targetLetter);

    setIsGenerating(true);
    setError(null);
    try {
      const imageUrl = await generateImageForWord(targetLetter, targetWord, selectedStyle);
      setLastGenerated({ imageUrl, word: targetWord, letter: targetLetter });
      speakText(`${targetLetter} is for ${targetWord}!`);
      saveSticker({
        id: Date.now().toString(),
        letter: targetLetter,
        word: targetWord,
        imageUrl,
        style: selectedStyle
      });
    } catch (err) {
      setError("The magic wand missed! Try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (appState === 'LEVEL_UP') {
    return (
      <div className="min-h-screen bg-yellow-400 flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-500">
        <div className="text-9xl mb-8 animate-bounce">🎨</div>
        <h1 className="text-6xl font-fredoka font-bold text-yellow-900 mb-4 text-shadow">LEVEL 2!</h1>
        <p className="text-2xl font-fredoka text-yellow-800 mb-8 max-w-md">
          You finished Level 1! Now you can type ANY letter to create a random surprise image!
        </p>
        <button 
          onClick={() => setAppState('LEARN')}
          className="bg-white text-yellow-600 px-12 py-4 rounded-full text-3xl font-bold shadow-2xl hover:scale-105 transition-transform"
        >
          Let's Go! 🍌
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffdf0] flex flex-col items-center pb-20">
      {/* Navbar */}
      <header className="w-full bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-50 border-b-2 border-yellow-100">
        <div className="flex items-center gap-3">
          <span className="text-2xl animate-pulse">🍌</span>
          <h1 className="text-2xl font-fredoka font-bold text-yellow-600">Alpha-Art</h1>
          <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-3 py-1 rounded-full border border-yellow-200">
            Level {level}
          </span>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setAppState('LEARN')} 
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${appState === 'LEARN' ? 'bg-yellow-400 text-yellow-900 shadow-md scale-105' : 'bg-yellow-50 text-gray-400'}`}
          >
            Play
          </button>
          <button 
            onClick={() => setAppState('GALLERY')} 
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${appState === 'GALLERY' ? 'bg-yellow-400 text-yellow-900 shadow-md scale-105' : 'bg-yellow-50 text-gray-400'}`}
          >
            Stickers ({stickers.length})
          </button>
        </div>
      </header>

      {appState === 'LEARN' ? (
        <main className="w-full max-w-6xl p-4 md:p-8 flex flex-col gap-8">
          
          {/* Style Selector */}
          <div className="flex flex-col items-center gap-4 bg-white p-6 rounded-[2rem] shadow-sm border border-yellow-50">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Magic Art Style</span>
            <div className="flex flex-wrap justify-center gap-3">
              {STYLES.map(s => (
                <button 
                  key={s} 
                  onClick={() => setSelectedStyle(s)}
                  className={`px-6 py-2.5 rounded-2xl text-sm font-bold transition-all border-2 ${selectedStyle === s ? 'bg-yellow-400 border-yellow-500 text-yellow-900 shadow-lg scale-110' : 'bg-white border-yellow-50 text-gray-400 hover:border-yellow-200'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            
            {/* Left: Alphabet Grid or Level 2 Input */}
            <div className="bg-white p-6 md:p-10 rounded-[3rem] shadow-xl border-b-8 border-yellow-100 flex flex-col items-center">
              {level === 1 ? (
                <>
                  <h2 className="text-2xl font-fredoka text-gray-700 mb-8 font-bold">Tap a Letter! ✨</h2>
                  <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-4 xl:grid-cols-5 gap-4 w-full">
                    {ALPHABET.map((info) => (
                      <button
                        key={info.letter}
                        onClick={() => handleMagic(info.letter)}
                        disabled={isGenerating}
                        className={`
                          relative aspect-square rounded-[1.5rem] flex items-center justify-center text-3xl md:text-4xl font-fredoka font-bold text-white transition-all transform hover:scale-110 active:scale-95 active:rotate-3
                          ${info.color} shadow-lg hover:shadow-2xl
                          ${completedLetters.has(info.letter) ? 'ring-4 ring-green-300' : ''}
                          ${isGenerating ? 'opacity-50 grayscale cursor-not-allowed' : 'opacity-100'}
                        `}
                      >
                        {info.letter}
                        {completedLetters.has(info.letter) && (
                          <div className="absolute -top-2 -right-2 bg-white text-green-500 w-8 h-8 rounded-full flex items-center justify-center text-lg shadow-md border-2 border-green-50">
                            ✅
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-10 py-12 w-full">
                   <h2 className="text-3xl font-fredoka text-yellow-600 font-bold">Level 2 Magic Box</h2>
                   <div className="relative group">
                     <input 
                        type="text" 
                        value={customLetter}
                        onChange={(e) => {
                          const val = e.target.value.toUpperCase().slice(0, 1);
                          setCustomLetter(val);
                          if (val && !isGenerating) handleMagic(val);
                        }}
                        placeholder="?"
                        className="w-40 h-40 md:w-56 md:h-56 rounded-[3.5rem] bg-yellow-400 text-white text-8xl md:text-9xl font-fredoka font-bold text-center shadow-2xl outline-none ring-[1rem] ring-yellow-50 focus:ring-yellow-100 transition-all placeholder-white/30"
                     />
                     <div className="absolute -top-6 -right-6 bg-white text-yellow-500 rounded-full w-16 h-16 flex items-center justify-center text-4xl shadow-xl border-4 border-yellow-50 animate-bounce">✨</div>
                   </div>
                   <p className="text-xl font-bold text-yellow-700 animate-pulse">Type a letter to see the magic!</p>
                </div>
              )}
            </div>

            {/* Right: Preview Area */}
            <div className="flex flex-col gap-6 sticky top-28">
              <div className="bg-white p-5 rounded-[3.5rem] shadow-2xl aspect-square flex items-center justify-center border-[12px] border-white overflow-hidden relative group shadow-yellow-200/20">
                {lastGenerated ? (
                  <div className="w-full h-full animate-in zoom-in duration-1000 flex flex-col relative">
                    <img 
                      src={lastGenerated.imageUrl} 
                      alt={lastGenerated.word} 
                      className="w-full h-full object-cover rounded-[2.5rem] shadow-inner" 
                    />
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 px-10 py-4 bg-yellow-400 rounded-full shadow-[0_10px_30px_rgba(250,204,21,0.5)] text-yellow-900 font-fredoka font-bold text-3xl whitespace-nowrap border-4 border-white transform hover:scale-110 transition-transform">
                      {lastGenerated.letter} is for {lastGenerated.word}
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-12 text-gray-200 flex flex-col items-center gap-6">
                    <div className="text-9xl opacity-20">🎨</div>
                    <p className="text-2xl font-fredoka text-gray-300 italic">"Your masterpiece will appear here!"</p>
                  </div>
                )}

                {isGenerating && (
                  <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center gap-8 z-10 backdrop-blur-xl">
                    <div className="relative">
                      <div className="w-32 h-32 border-[12px] border-yellow-50 border-t-yellow-400 rounded-full animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center text-5xl">🪄</div>
                    </div>
                    <p className="text-3xl font-fredoka text-yellow-600 animate-pulse font-bold text-center">
                      Nano Banana is<br/>painting for you...
                    </p>
                  </div>
                )}
              </div>
              {error && (
                <div className="bg-red-50 text-red-500 p-4 rounded-3xl text-center font-bold animate-shake border-2 border-red-100">
                  {error}
                </div>
              )}
            </div>

          </div>
        </main>
      ) : (
        /* Gallery View */
        <main className="w-full max-w-6xl p-6 md:p-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8">
          {stickers.length === 0 ? (
            <div className="col-span-full py-20 text-center flex flex-col items-center gap-6 opacity-40">
              <div className="text-9xl">📖</div>
              <p className="text-3xl font-fredoka font-bold">Your book is empty! Go play!</p>
            </div>
          ) : (
            stickers.map((s) => (
              <div key={s.id} className="bg-white p-4 rounded-[2.5rem] shadow-xl border-b-8 border-yellow-50 hover:scale-105 transition-all group relative">
                <div className="aspect-square rounded-[2rem] overflow-hidden mb-4 shadow-inner">
                  <img src={s.imageUrl} alt={s.word} className="w-full h-full object-cover" />
                </div>
                <div className="flex items-center gap-3">
                  <span className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-sm ${ALPHABET.find(a => a.letter === s.letter)?.color || 'bg-yellow-400'}`}>
                    {s.letter}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-700 text-lg capitalize">{s.word}</span>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{s.style}</span>
                  </div>
                </div>
                <button 
                  onClick={() => speakText(`${s.letter} is for ${s.word}`)} 
                  className="absolute top-6 right-6 bg-white/90 w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-110 active:scale-90 transition-all text-2xl"
                >
                  🔊
                </button>
              </div>
            ))
          )}
        </main>
      )}

      {/* Transparent Mini Mascot */}
      <div className="fixed bottom-6 left-6 flex items-end gap-3 pointer-events-none opacity-30 hover:opacity-100 transition-opacity duration-500 z-50">
        <div className="w-16 h-16 md:w-20 md:h-20 pointer-events-auto bg-yellow-400 rounded-full border-4 border-white shadow-2xl p-2 transform rotate-12">
          <img src="https://api.dicebear.com/7.x/bottts/svg?seed=NanoBanana&backgroundColor=facc15" alt="Banana Mascot" className="w-full h-full object-cover" />
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-2xl mb-12 border-2 border-yellow-100 max-w-[160px] pointer-events-auto text-sm font-bold text-yellow-800 animate-bounce-slow leading-tight">
           "Pick a style and tap a letter to start! ✨"
        </div>
      </div>
    </div>
  );
};

export default App;
