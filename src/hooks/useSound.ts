import { useState, useEffect, useCallback } from 'react';
import { Howl } from 'howler';

export const useSound = () => {
  const [isMuted, setIsMuted] = useState(() => {
    const saved = localStorage.getItem('game_muted');
    return saved === 'true';
  });

  const [sounds, setSounds] = useState<{ [key: string]: Howl }>({});

  useEffect(() => {
    const music = new Howl({
      src: ['https://assets.mixkit.co/music/preview/mixkit-dreamy-deep-ocean-sounds-934.mp3'],
      loop: true,
      volume: 0.4,
      html5: true,
      autoplay: !isMuted
    });

    const collectSfx = new Howl({
      src: ['https://assets.mixkit.co/sfx/preview/mixkit-magic-marimba-2820.mp3'],
      volume: 0.6
    });

    const levelUpSfx = new Howl({
      src: ['https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3'],
      volume: 0.7
    });

    const hitSfx = new Howl({
      src: ['https://assets.mixkit.co/sfx/preview/mixkit-falling-into-water-splash-2108.mp3'],
      volume: 0.8
    });

    setSounds({
      music,
      collect: collectSfx,
      levelUp: levelUpSfx,
      hit: hitSfx
    });

    return () => {
      music.stop();
      music.unload();
      collectSfx.unload();
      levelUpSfx.unload();
      hitSfx.unload();
    };
  }, []);

  useEffect(() => {
    if (sounds.music) {
      sounds.music.mute(isMuted);
    }
    localStorage.setItem('game_muted', String(isMuted));
  }, [isMuted, sounds.music]);

  const playSound = useCallback((name: string) => {
    if (isMuted || !sounds[name]) return;
    sounds[name].play();
  }, [isMuted, sounds]);

  const toggleMute = () => setIsMuted(prev => !prev);

  return { playSound, isMuted, toggleMute };
};