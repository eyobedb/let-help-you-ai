import React, { useState, useEffect, useCallback } from 'react';
import PhaserGame from './game/PhaserGame';
import { useSound } from './hooks/useSound';
import { Trophy, Play, RotateCcw, Volume2, VolumeX, Waves, Fish } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type GameStatus = 'START' | 'PLAYING' | 'GAMEOVER';

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>('START');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('eyu_ocean_hunt_highscore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [level, setLevel] = useState(1);
  const [showLevelUp, setShowLevelUp] = useState(false);
  
  const { playSound, isMuted, toggleMute } = useSound();

  const handleScoreUpdate = useCallback((newScore: number) => {
    setScore(newScore);
    playSound('collect');
  }, [playSound]);

  const handleLevelUp = useCallback((newLevel: number) => {
    setLevel(newLevel);
    setShowLevelUp(true);
    playSound('levelUp');
    setTimeout(() => setShowLevelUp(false), 2000);
  }, [playSound]);

  const handleGameOver = useCallback((finalScore: number, finalHighScore: number) => {
    setScore(finalScore);
    setHighScore(finalHighScore);
    localStorage.setItem('eyu_ocean_hunt_highscore', finalHighScore.toString());
    setStatus('GAMEOVER');
    playSound('hit');
  }, [playSound]);

  const startGame = () => {
    setScore(0);
    setLevel(1);
    setStatus('PLAYING');
  };

  return (
    <div className="relative w-full h-screen bg-slate-900 overflow-hidden font-sans text-white select-none">
      {/* Sound Toggle */}
      <button 
        onClick={toggleMute}
        className="absolute top-4 right-4 z-50 p-2 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-colors"
      >
        {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
      </button>

      {/* Main Menu */}
      <AnimatePresence>
        {status === 'START' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b from-blue-900 to-slate-950"
          >
            <div className="flex flex-col items-center gap-6 max-w-md text-center p-8 bg-black/30 backdrop-blur-lg rounded-3xl border border-white/10">
              <div className="flex items-center justify-center w-20 h-20 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/20 mb-2">
                <Fish className="w-10 h-10 text-blue-900" />
              </div>
              <h1 className="text-5xl font-black tracking-tighter text-cyan-400 uppercase">Eyu Ocean Hunt</h1>
              <p className="text-blue-200 text-lg">
                Navigate your submarine to collect <span className="text-cyan-300 font-bold">Colorful Tropical Fish</span>. 
                Avoid the <span className="text-red-500 font-bold">Red Mines</span>!
              </p>
              
              <div className="flex flex-col gap-4 w-full">
                <button 
                  onClick={startGame}
                  className="flex items-center justify-center gap-2 w-full py-4 bg-cyan-400 hover:bg-cyan-300 text-blue-950 font-bold text-xl rounded-2xl transition-all active:scale-95 shadow-lg"
                >
                  <Play className="fill-current" /> START HUNT
                </button>
                
                <div className="flex items-center justify-center gap-2 py-2 px-4 bg-white/5 rounded-xl">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <span className="text-sm uppercase tracking-widest text-white/60">High Score: {highScore}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-12 text-blue-400/40 text-sm flex gap-8">
              <span className="flex items-center gap-2"><Waves className="w-4 h-4" /> Move mouse/touch to swim</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Over Screen */}
      <AnimatePresence>
        {status === 'GAMEOVER' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-8 p-12 bg-slate-900/80 border-2 border-white/10 rounded-[2.5rem] shadow-2xl text-center">
              <h2 className="text-6xl font-black text-red-500 drop-shadow-lg">CRASHED!</h2>
              
              <div className="grid grid-cols-2 gap-8 w-full">
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                  <p className="text-white/50 text-xs uppercase tracking-[0.2em] mb-1">Final Score</p>
                  <p className="text-4xl font-bold text-cyan-400">{score}</p>
                </div>
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                  <p className="text-white/50 text-xs uppercase tracking-[0.2em] mb-1">Personal Best</p>
                  <p className="text-4xl font-bold text-white">{highScore}</p>
                </div>
              </div>

              <button 
                onClick={startGame}
                className="flex items-center justify-center gap-3 px-12 py-5 bg-white text-blue-950 hover:bg-cyan-400 font-black text-2xl rounded-2xl transition-all active:scale-95"
              >
                <RotateCcw className="w-8 h-8" /> RESTART
              </button>
              
              <button 
                onClick={() => setStatus('START')}
                className="text-white/40 hover:text-white underline text-sm"
              >
                Back to main menu
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUD & Game View */}
      {status !== 'START' && (
        <>
          <div className="absolute top-8 left-8 z-30 flex items-center gap-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-white/50 mb-1">Score</p>
              <p className="text-4xl font-black text-cyan-400 tabular-nums">{score}</p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div>
              <p className="text-xs uppercase tracking-widest text-white/50 mb-1">Level</p>
              <p className="text-4xl font-black text-blue-400 tabular-nums">{level}</p>
            </div>
          </div>

          <AnimatePresence>
            {showLevelUp && (
              <motion.div 
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none"
              >
                <div className="bg-blue-500/20 backdrop-blur-md px-10 py-4 rounded-full border border-blue-400/50 shadow-[0_0_50px_rgba(59,130,246,0.5)]">
                  <h2 className="text-5xl font-black text-white italic tracking-tighter">LEVEL UP!</h2>
                  <p className="text-blue-200 text-center font-bold">SPEED INCREASED</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute inset-0 z-10 cursor-none">
            {/* We unmount/remount Phaser on start to reset the scene completely */}
            {status !== 'START' && (
              <PhaserGame 
                key={status === 'GAMEOVER' ? 'gameover' : 'playing'} 
                onScoreUpdate={handleScoreUpdate}
                onGameOver={handleGameOver}
                onLevelUp={handleLevelUp}
                highScore={highScore}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default App;