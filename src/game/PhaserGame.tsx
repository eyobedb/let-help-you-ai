import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { OceanHuntScene } from './OceanHuntScene';

interface PhaserGameProps {
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number, level: number) => void;
  onSfx: (type: 'collect' | 'hit' | 'levelUp') => void;
  isPaused: boolean;
}

const PhaserGame: React.FC<PhaserGameProps> = ({ onGameOver, onScoreUpdate, onSfx, isPaused }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Fix: Use immediate initialization and proper config
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: '100%',
      height: '100%',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
        },
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [OceanHuntScene],
      backgroundColor: '#000b1a',
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    // Proper scene starting with initial data
    game.events.once('ready', () => {
      const sceneManager = game.scene;
      // Start the scene and pass callbacks
      sceneManager.start('OceanHuntScene', { onGameOver, onScoreUpdate });
      
      const scene = sceneManager.getScene('OceanHuntScene') as OceanHuntScene;
      
      // Setup event listeners for SFX
      scene.events.on('collect-pearl', () => onSfx('collect'));
      scene.events.on('hit-mine', () => onSfx('hit'));
      scene.events.on('level-up', () => onSfx('levelUp'));
    });

    return () => {
      game.destroy(true);
    };
  }, []); // Only init once

  // Handle Pause/Resume separately to avoid re-mounting game
  useEffect(() => {
    const game = gameRef.current;
    if (game) {
        if (isPaused) {
            game.scene.pause('OceanHuntScene');
        } else {
            game.scene.resume('OceanHuntScene');
        }
    }
  }, [isPaused]);

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 w-full h-full bg-black" 
      style={{ touchAction: 'none' }}
    />
  );
};

export default PhaserGame;