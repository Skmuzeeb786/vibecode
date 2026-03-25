import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  {
    id: 1,
    title: "CORRUPTED_SECTOR.WAV",
    artist: "UNKNOWN_ENTITY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/glitch1/400/400"
  },
  {
    id: 2,
    title: "STATIC_NOISE_OVERRIDE",
    artist: "SYS_ADMIN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/glitch2/400/400"
  },
  {
    id: 3,
    title: "NEURAL_DECAY.MP3",
    artist: "AI_CORE_09",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/glitch3/400/400"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  }, [currentTrackIndex, isPlaying]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const skipPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderProgressBar = () => {
    const totalBlocks = 20;
    const filledBlocks = duration ? Math.floor((progress / duration) * totalBlocks) : 0;
    const emptyBlocks = totalBlocks - filledBlocks;
    return `[${'#'.repeat(filledBlocks)}${'-'.repeat(emptyBlocks)}]`;
  };

  return (
    <div className="bg-black p-4 font-mono text-[#0ff] flex flex-col gap-4">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={skipNext}
      />

      {/* Glitchy Album Art */}
      <div className="relative aspect-square w-full border-2 border-[#f0f] overflow-hidden bg-black group">
        <img 
          src={currentTrack.cover} 
          alt="DECRYPTED_VISUAL"
          className={`w-full h-full object-cover mix-blend-luminosity opacity-80 ${isPlaying ? 'screen-tear' : 'grayscale'}`}
          style={{ filter: isPlaying ? 'contrast(200%) saturate(200%) hue-rotate(90deg)' : 'contrast(150%)' }}
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjMDAwIiBmaWxsLW9wYWNpdHk9IjAuNSIvPgo8L3N2Zz4=')] pointer-events-none"></div>
        
        {isPlaying && (
          <div className="absolute top-2 right-2 text-[#f0f] text-xs animate-pulse bg-black px-1">
            REC_
          </div>
        )}
      </div>

      {/* Track Info */}
      <div className="border border-[#0ff] p-2 bg-[#001111]">
        <p className="text-[#f0f] text-xs mb-1">&gt; CURRENT_FILE:</p>
        <h3 className="text-lg truncate">{currentTrack.title}</h3>
        <p className="text-sm opacity-70 truncate">SRC: {currentTrack.artist}</p>
      </div>

      {/* Progress Bar */}
      <div className="flex flex-col gap-1">
        <div className="text-xs flex justify-between">
          <span>{formatTime(progress)}</span>
          <span>{formatTime(duration)}</span>
        </div>
        <div className="text-center tracking-widest text-[#f0f] text-sm md:text-base whitespace-pre">
          {renderProgressBar()}
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center border-t border-b border-[#0ff] py-2">
        <button 
          onClick={skipPrev}
          className="px-2 py-1 hover:bg-[#0ff] hover:text-black transition-none cursor-pointer"
        >
          [ &lt;&lt; ]
        </button>
        
        <button 
          onClick={togglePlay}
          className="px-4 py-1 border border-[#f0f] text-[#f0f] hover:bg-[#f0f] hover:text-black transition-none font-bold cursor-pointer"
        >
          {isPlaying ? '[ HALT ]' : '[ EXEC ]'}
        </button>
        
        <button 
          onClick={skipNext}
          className="px-2 py-1 hover:bg-[#0ff] hover:text-black transition-none cursor-pointer"
        >
          [ &gt;&gt; ]
        </button>
      </div>
      
      {/* Playlist */}
      <div className="mt-2 text-xs flex flex-col gap-1">
        <p className="text-[#f0f] mb-1">&gt; DIRECTORY_LISTING:</p>
        {TRACKS.map((track, idx) => (
          <div 
            key={track.id}
            onClick={() => {
              setCurrentTrackIndex(idx);
              setIsPlaying(true);
            }}
            className={`cursor-pointer truncate p-1 ${
              idx === currentTrackIndex 
                ? 'bg-[#0ff] text-black' 
                : 'hover:bg-[#003333]'
            }`}
          >
            {idx === currentTrackIndex ? '> ' : '  '}{track.title}
          </div>
        ))}
      </div>
    </div>
  );
}
