
import React, { useState, useEffect, useMemo } from 'react';
import { ALPHABET } from './constants';
import { AppState, Sticker, ArtStyle } from './types';
import { generateImageForWord, speakText } from './geminiService';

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

    if (level === 1 && isNew && completedLetters.size + 1 === 26) {
      setAppState('LEVEL_UP');
      speakText("Amazing! You finished Level 1! Now you can choose any letter you want!");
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
        <h1 className="text-6xl font-fredoka font-bold text-yellow-900 mb-4">LEVEL 2!</h1>
        <p className="text-2xl font-fredoka text-yellow-800 mb-8 max-w-md">
          You are a Master Artist! Now you can type ANY letter to create a random surprise image!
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
    <div className="min-h-screen bg-yellow-50 flex flex-col items-center pb-20">
      {/* Navbar */}
      <header className="w-full bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-50 border-b-2 border-yellow-100">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🍌</span>
          <h1 className="text-2xl font-fredoka font-bold text-yellow-600">Alpha-Art</h1>
          <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-1 rounded-full border border-yellow-200">
            Level {level}
          </span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setAppState('LEARN')} className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${appState === 'LEARN' ? 'bg-yellow-400 text-yellow-900 shadow-md' : 'bg-yellow-50 text-gray-400'}`}>Play</button>
          <button onClick={() => setAppState('GALLERY')} className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${appState === 'GALLERY' ? 'bg-yellow-400 text-yellow-900 shadow-md' : 'bg-yellow-50 text-gray-400'}`}>My Art ({stickers.length})</button>
        </div>
      </header>

      {appState === 'LEARN' ? (
        <main className="w-full max-w-6xl p-4 md:p-8 flex flex-col gap-6">
          
          {/* Style Selector */}
          <div className="flex flex-col items-center gap-3">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Magic Style</span>
            <div className="flex flex-wrap justify-center gap-2">
              {STYLES.map(s => (
                <button 
                  key={s} 
                  onClick={() => setSelectedStyle(s)}
                  className={`px-4 py-2 rounded-2xl text-sm font-bold transition-all border-2 ${selectedStyle === s ? 'bg-yellow-400 border-yellow-500 text-yellow-900 shadow-lg scale-105' : 'bg-white border-yellow-100 text-gray-400 hover:border-yellow-300'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start mt-4">
            
            {/* Left: Alphabet Grid or Level 2 Input */}
            <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border-b-8 border-yellow-100">
              {level === 1 ? (
                <>
                  <h2 className="text-center text-xl font-fredoka text-gray-500 mb-6 font-bold">Tap a letter to create art!</h2>
                  <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
                    {ALPHABET.map((info) => (
                      <button
                        key={info.letter}
                        onClick={() => handleMagic(info.letter)}
                        disabled={isGenerating}
                        className={`
                          aspect-square rounded-2xl flex items-center justify-center text-2xl md:text-3xl font-fredoka font-bold text-white transition-all transform hover:scale-110 active:scale-90
                          ${info.color} ${completedLetters.has(info.letter) ? 'ring-4 ring-green-400 shadow-inner' : 'shadow-lg'}
                          ${isGenerating ? 'opacity-50 cursor-not-allowed' : 'opacity-100'}
                        `}
                      >
                        {info.letter}
                        {completedLetters.has(info.letter) && <span className="absolute -top-1 -right-1 text-xs">✅</span>}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-8 py-10">
                   <h2 className="text-3xl font-fredoka text-yellow-600 font-bold">Level 2: Magic Box</h2>
                   <div className="relative group">
                     <input 
                        type="text" 
                        value={customLetter}
                        onChange={(e) => setCustomLetter(e.target.value.toUpperCase().slice(0, 1))}
                        placeholder="?"
                        className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] bg-yellow-400 text-white text-7xl font-fredoka font-bold text-center shadow-2xl outline-none ring-8 ring-yellow-50 focus:ring-yellow-200 transition-all placeholder-white/50"
                     />
                     <div className="absolute -top-4 -right-4 bg-white text-yellow-500 rounded-full w-12 h-12 flex items-center justify-center text-3xl shadow-lg border-2 border-yellow-100">✨</div>
                   </div>
                   <button 
                    onClick={() => handleMagic(customLetter)}
                    disabled={isGenerating || !customLetter}
                    className={`w-full max-w-xs py-4 rounded-3xl text-2xl font-fredoka font-bold shadow-xl transition-all ${isGenerating || !customLetter ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-yellow-400 to-orange-400 text-white hover:scale-105 active:scale-95'}`}
                   >
                     {isGenerating ? "Casting Spell..." : "Create Art!"}
                   </button>
                </div>
              )}
            </div>

            {/* Right: Preview Area */}
            <div className="flex flex-col gap-4 sticky top-24">
              <div className="bg-white p-4 rounded-[2.5rem] shadow-xl aspect-square flex items-center justify-center border-8 border-white overflow-hidden relative group min-h-[300px]">
                {lastGenerated ? (
                  <div className="w-full h-full animate-in zoom-in duration-700 flex flex-col">
                    <img src={lastGenerated.imageUrl} alt={lastGenerated.word} className="w-full h-full object-cover rounded-[2rem] shadow-inner" />
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-2 bg-yellow-400 rounded-full shadow-2xl text-yellow-900 font-fredoka font-bold text-2xl whitespace-nowrap">
                      {lastGenerated.letter} is for {lastGenerated.word}
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-12 text-gray-200">
                    <div className="text-9xl mb-4 animate-pulse">🖌️</div>
                    <p className="text-xl font-fredoka text-gray-400 italic">"The Magic Box is empty!"</p>
                  </div>
                )}

                {isGenerating && (
                  <div className="absolute inset-0 bg-white/90 flex flex-col items-center justify-center gap-6 z-10 backdrop-blur-md">
                    <div className="w-24 h-24 border-8 border-yellow-50 border-t-yellow-400 rounded-full animate-spin"></div>
                    <p className="text-2xl font-fredoka text-yellow-600 animate-pulse font-bold">Nano Banana is painting...</p>
                  </div>
                )}
              </div>
              {error && <p className="text-red-500 text-center font-bold text-sm bg-red-50 py-2 rounded-xl">{error}</p>}
            </div>

          </div>
        </main>
      ) : (
        <main className="w-full max-w-6xl p-4 md:p-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {stickers.map((s) => (
            <div key={s.id} className="bg-white p-3 rounded-3xl shadow-lg border-b-4 border-yellow-100 hover:scale-105 transition-all group relative">
              <div className="aspect-square rounded-2xl overflow-hidden mb-3">
                <img src={s.imageUrl} alt={s.word} className="w-full h-full object-cover" />
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xl ${ALPHABET.find(a => a.letter === s.letter)?.color || 'bg-yellow-400'}`}>{s.letter}</span>
                <div className="flex flex-col">
                  <span className="font-bold text-gray-700 text-sm capitalize">{s.word}</span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">{s.style}</span>
                </div>
              </div>
              <button onClick={() => speakText(`${s.letter} is for ${s.word}`)} className="absolute top-4 right-4 bg-white/80 w-8 h-8 rounded-full flex items-center justify-center shadow-md hover:bg-white transition-all">🔊</button>
            </div>
          ))}
        </main>
      )}

      {/* Mini Mascot - Smaller and more transparent to avoid blocking */}
      <div className="fixed bottom-4 left-4 flex items-end gap-2 pointer-events-none opacity-60 hover:opacity-100 transition-opacity z-40">
        <div className="w-12 h-12 md:w-16 md:h-16 pointer-events-auto bg-yellow-400 rounded-full border-2 border-white shadow-lg p-1">
          <img src="https://api.dicebear.com/7.x/bottts/svg?seed=NanoBanana&backgroundColor=facc15" alt="Banana Mascot" className="w-full h-full object-cover" />
        </div>
        <div className="bg-white p-2 rounded-xl shadow-lg mb-6 border border-yellow-200 max-w-[140px] pointer-events-auto text-[10px] md:text-xs font-bold text-yellow-800 animate-bounce-slow">
           "Pick a style and tap a letter! ✨"
        </div>
      </div>
    </div>
  );
};

export default App;
