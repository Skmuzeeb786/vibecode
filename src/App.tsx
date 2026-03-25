import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  return (
    <div className="min-h-screen bg-black text-[#0ff] font-sans overflow-hidden flex flex-col relative selection:bg-[#f0f] selection:text-black">
      <div className="absolute inset-0 bg-static z-0"></div>
      <div className="scanlines"></div>
      
      <header className="p-6 border-b-4 border-[#0ff] relative z-10 bg-black flex flex-col md:flex-row justify-between items-start md:items-end screen-tear gap-4">
        <div>
          <p className="text-[#f0f] text-sm mb-2 font-mono tracking-widest">&gt;&gt; SYS.INIT(0x00F) // OVERRIDE</p>
          <h1 className="text-3xl md:text-5xl font-mono glitch-text" data-text="SNAKE_PROTOCOL">
            SNAKE_PROTOCOL
          </h1>
        </div>
        <div className="flex gap-8 text-xl font-mono text-right">
          <div className="flex flex-col">
            <span className="text-[#f0f] text-xs md:text-sm">DATA_EXTRACTED</span>
            <span className="text-[#0ff] text-2xl">{score.toString().padStart(4, '0')}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[#f0f] text-xs md:text-sm">MAX_CAPACITY</span>
            <span className="text-[#0ff] text-2xl">{highScore.toString().padStart(4, '0')}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-12 p-8 relative z-10 overflow-y-auto">
        
        <div className="relative border-4 border-[#f0f] bg-black p-2 shadow-[12px_12px_0px_0px_rgba(0,255,255,0.6)]">
          <div className="absolute -top-4 left-4 bg-black px-2 text-[#f0f] font-mono text-sm border border-[#f0f]">
            [SECTOR_01: VISUAL_FEED]
          </div>
          <SnakeGame onScoreChange={setScore} onGameOver={(finalScore) => setHighScore(prev => Math.max(prev, finalScore))} />
        </div>

        <div className="w-full max-w-md lg:w-96 shrink-0 relative border-4 border-[#0ff] bg-black p-2 shadow-[12px_12px_0px_0px_rgba(255,0,255,0.6)]">
           <div className="absolute -top-4 left-4 bg-black px-2 text-[#0ff] font-mono text-sm border border-[#0ff]">
            [SECTOR_02: AUDIO_DECRYPT]
          </div>
          <MusicPlayer />
        </div>

      </main>
    </div>
  );
}
