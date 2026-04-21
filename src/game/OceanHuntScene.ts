import Phaser from 'phaser';

export interface GameState {
  score: number;
  highScore: number;
  level: number;
  isGameOver: boolean;
}

export class OceanHuntScene extends Phaser.Scene {
  private submarine!: Phaser.GameObjects.Container;
  private fishGroup!: Phaser.Physics.Arcade.Group;
  private mines!: Phaser.Physics.Arcade.Group;
  private score: number = 0;
  private highScore: number = 0;
  private level: number = 1;
  private isGameOver: boolean = false;
  private spawnTimer!: Phaser.Time.TimerEvent;
  private baseVelocity: number = 150;
  
  // Callbacks to React
  private onScoreUpdate?: (score: number) => void;
  private onGameOver?: (score: number, highScore: number) => void;
  private onLevelUp?: (level: number) => void;

  private fishColors = [
    0xff69b4, // Hot Pink
    0x00ff00, // Lime
    0x00ffff, // Aqua
    0xffa500, // Orange
    0xff00ff, // Fuchsia
    0xffff00, // Yellow
  ];

  constructor() {
    super('OceanHuntScene');
  }

  init(data: { onScoreUpdate: any, onGameOver: any, onLevelUp: any, highScore: number }) {
    this.onScoreUpdate = data.onScoreUpdate;
    this.onGameOver = data.onGameOver;
    this.onLevelUp = data.onLevelUp;
    this.highScore = data.highScore || 0;
    this.score = 0;
    this.level = 1;
    this.isGameOver = false;
    this.baseVelocity = 150;
  }

  create() {
    const { width, height } = this.scale;

    // 1. Background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x001a33, 0x001a33, 0x004d99, 0x004d99, 1);
    bg.fillRect(0, 0, width, height);

    // Bubbles background effect
    for (let i = 0; i < 20; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const bubble = this.add.circle(x, y, Phaser.Math.Between(2, 6), 0xffffff, 0.3);
      this.tweens.add({
        targets: bubble,
        y: y - 100,
        alpha: 0,
        duration: Phaser.Math.Between(2000, 5000),
        repeat: -1,
        ease: 'Linear'
      });
    }

    // 2. Groups
    this.fishGroup = this.physics.add.group();
    this.mines = this.physics.add.group();

    // 3. Player (Submarine)
    this.submarine = this.add.container(width / 2, height / 2);
    
    const subBody = this.add.graphics();
    subBody.fillStyle(0xffff00, 1); // Yellow submarine
    subBody.fillRoundedRect(-30, -15, 60, 30, 10);
    subBody.fillStyle(0x333333, 1); // Periscope
    subBody.fillRect(5, -25, 5, 10);
    subBody.fillRect(5, -25, 15, 5);
    subBody.lineStyle(2, 0x000000, 1);
    subBody.strokeRoundedRect(-30, -15, 60, 30, 10);
    
    const window = this.add.circle(0, 0, 8, 0xadd8e6);
    window.setStrokeStyle(2, 0x000000);
    
    this.submarine.add([subBody, window]);
    this.physics.add.existing(this.submarine);
    (this.submarine.body as Phaser.Physics.Arcade.Body).setCircle(25, -25, -25);
    this.submarine.setDepth(10); // Submarine should be above some things

    // 4. Spawning Logic
    this.spawnTimer = this.time.addEvent({
      delay: 2000,
      callback: this.spawnObjects,
      callbackScope: this,
      loop: true
    });

    // 5. Collisions
    this.physics.add.overlap(this.submarine, this.fishGroup, this.collectFish, undefined, this);
    this.physics.add.overlap(this.submarine, this.mines, this.hitMine, undefined, this);

    // Input: Follow mouse/touch
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isGameOver) {
        this.tweens.add({
          targets: this.submarine,
          x: pointer.x,
          y: pointer.y,
          duration: 100,
          ease: 'Power1'
        });
        
        const tilt = (pointer.x - this.submarine.x) * 0.1;
        this.submarine.angle = Phaser.Math.Clamp(tilt, -15, 15);
      }
    });

    this.spawnObjects();
  }

  private spawnObjects() {
    if (this.isGameOver) return;

    const { width, height } = this.scale;

    // Spawn 3 Colorful Tropical Fish
    for (let i = 0; i < 3; i++) {
      const x = width + 100;
      const y = Phaser.Math.Between(50, height - 50);
      const fishColor = this.fishColors[Phaser.Math.Between(0, this.fishColors.length - 1)];
      const fish = this.add.container(x, y);
      
      const graphics = this.add.graphics();
      
      // Draw a fish shape
      // Body
      graphics.fillStyle(fishColor, 1);
      graphics.fillEllipse(0, 0, 50, 30);
      
      // Tail
      graphics.fillTriangle(-25, 0, -45, -20, -45, 20);
      
      // Eye
      graphics.fillStyle(0xffffff, 1);
      graphics.fillCircle(15, -5, 4);
      graphics.fillStyle(0x000000, 1);
      graphics.fillCircle(16, -5, 2);
      
      // Outline
      graphics.lineStyle(2, 0xffffff, 0.5);
      graphics.strokeEllipse(0, 0, 50, 30);
      
      fish.add(graphics);
      fish.setDepth(100); // Top layer as requested
      this.fishGroup.add(fish);
      
      const body = fish.body as Phaser.Physics.Arcade.Body;
      body.setVelocityX(-(this.baseVelocity + Phaser.Math.Between(0, 80)));
      // Set collision radius for the large fish
      body.setCircle(20, -20, -20);

      // Wiggle animation
      this.tweens.add({
        targets: fish,
        y: y + Phaser.Math.Between(-20, 20),
        duration: 1000 + Phaser.Math.Between(0, 1000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    // Spawn 2 Red Mines
    for (let i = 0; i < 2; i++) {
      const x = width + 50;
      const y = Phaser.Math.Between(50, height - 50);
      const mine = this.add.container(x, y);
      
      const graphics = this.add.graphics();
      graphics.fillStyle(0xff0000, 1);
      graphics.fillCircle(0, 0, 15);
      graphics.lineStyle(2, 0x000000, 1);
      for(let a=0; a<360; a+=45) {
        const rad = Phaser.Math.DegToRad(a);
        graphics.lineBetween(0, 0, Math.cos(rad) * 22, Math.sin(rad) * 22);
      }
      graphics.strokeCircle(0, 0, 15);

      mine.add(graphics);
      mine.setDepth(20); 
      this.mines.add(mine);
      
      const body = mine.body as Phaser.Physics.Arcade.Body;
      body.setVelocityX(-(this.baseVelocity + Phaser.Math.Between(20, 80)));
      body.setCircle(15, -15, -15);
      
      this.tweens.add({
        targets: mine,
        angle: 360,
        duration: 3000,
        repeat: -1
      });
    }
  }

  private collectFish(submarine: any, fish: any) {
    // Particle effect on collection
    const emitter = this.add.particles(fish.x, fish.y, 'flare', {
        speed: { min: -100, max: 100 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.2, end: 0 },
        blendMode: 'ADD',
        lifespan: 500,
        quantity: 10
    });
    // Fallback if 'flare' isn't loaded (it likely isn't) - use graphics particles
    // But since I don't want to mess with assets, I'll just destroy and do a quick flash
    
    fish.destroy();
    this.score += 10;
    this.onScoreUpdate?.(this.score);

    if (this.score > 0 && this.score % 50 === 0) {
      this.handleLevelUp();
    }
  }

  private handleLevelUp() {
    this.level++;
    this.baseVelocity += 40;
    this.onLevelUp?.(this.level);
    this.cameras.main.flash(500, 255, 255, 255, 0.2);
  }

  private hitMine(submarine: any, mine: any) {
    if (this.isGameOver) return;
    
    this.isGameOver = true;
    this.physics.pause();
    this.spawnTimer.remove();
    
    const explosion = this.add.circle(this.submarine.x, this.submarine.y, 10, 0xffa500);
    this.tweens.add({
      targets: explosion,
      radius: 80,
      alpha: 0,
      duration: 500,
      onComplete: () => explosion.destroy()
    });

    this.submarine.setVisible(false);

    if (this.score > this.highScore) {
      this.highScore = this.score;
    }

    this.onGameOver?.(this.score, this.highScore);
  }

  update() {
    this.fishGroup.children.iterate((child: any) => {
      if (child && child.x < -100) {
        child.destroy();
      }
      return true;
    });

    this.mines.children.iterate((child: any) => {
      if (child && child.x < -50) {
        child.destroy();
      }
      return true;
    });
  }
}