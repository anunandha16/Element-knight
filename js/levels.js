(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});

  const LEVEL_1_WAVES = [
    {
      tip: "Move: A/D or Arrows | Jump: Space/W | Attack: J or Click | Use [1] Fire vs Ice Golem!",
      spawns: [{ type: "frost_golem", x: 700, y: 476 - 52 }]
    },
    {
      tip: "Switch: [1/2/3], Q/E, or Right-Click | Use [2] Ice vs Storm Wraith!",
      spawns: [{ type: "storm_wraith", x: 680, y: 220 }]
    },
    {
      tip: "Final Trial: Use [3] Lightning vs Ember Imp & [1] Fire vs Frost Golem!",
      spawns: [
        { type: "ember_imp", x: 560, y: 476 - 38 },
        { type: "frost_golem", x: 780, y: 476 - 52 }
      ]
    }
  ];

  const LEVEL_2_WAVES = [
    {
      tip: "Level 2: The Shadow Sanctum — Defeat the elemental guardians!",
      spawns: [
        { type: "ember_imp", x: 520, y: 476 - 38 },
        { type: "storm_wraith", x: 740, y: 200 }
      ]
    },
    {
      tip: "Level 2 Wave 2: Watch your HP and counter each element!",
      spawns: [
        { type: "frost_golem", x: 380, y: 476 - 52 },
        { type: "ember_imp", x: 780, y: 476 - 38 },
        { type: "storm_wraith", x: 500, y: 170 }
      ]
    },
    {
      tip: "Final Wave: Cleanse the Sanctum!",
      spawns: [
        { type: "frost_golem", x: 240, y: 476 - 52 },
        { type: "frost_golem", x: 760, y: 476 - 52 },
        { type: "storm_wraith", x: 480, y: 160 }
      ]
    }
  ];

  class LevelManager {
    constructor() {
      this.currentLevel = 1;
      this.waveIndex = 0;
      this.waves = LEVEL_1_WAVES;
      this.waveBannerTimer = 2.5;
      this.levelComplete = false;
    }

    startLevel(levelNum, game) {
      this.currentLevel = levelNum;
      this.waveIndex = 0;
      this.levelComplete = false;
      this.waves = levelNum === 2 ? LEVEL_2_WAVES : LEVEL_1_WAVES;
      EK.state.currentLevel = levelNum;
      if (game && game.world) {
        game.world.setLevel(levelNum);
      }
      this.spawnCurrentWave(game);
    }

    spawnCurrentWave(game) {
      const wave = this.waves[this.waveIndex];
      if (!wave) return;
      this.waveBannerTimer = 2.5;
      game.enemies = wave.spawns.map((s) => new EK.Enemy(s.type, s.x, s.y));
    }

    update(dt, game) {
      if (this.waveBannerTimer > 0) {
        this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);
      }

      if (!this.levelComplete && game.enemies.length === 0) {
        if (this.waveIndex + 1 < this.waves.length) {
          this.waveIndex += 1;
          this.spawnCurrentWave(game);
        } else {
          this.levelComplete = true;
        }
      }
    }

    renderTutorial(ctx) {
      const wave = this.waves[this.waveIndex];
      if (!wave || !wave.tip) return;

      ctx.save();
      ctx.fillStyle = "rgba(13, 18, 32, 0.78)";
      ctx.fillRect(250, 14, 686, 28);
      ctx.strokeStyle = "rgba(212, 168, 79, 0.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(250, 14, 686, 28);

      ctx.fillStyle = "#f3efe6";
      ctx.font = "12px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(wave.tip, 250 + 343, 32);

      if (this.waveBannerTimer > 0) {
        ctx.globalAlpha = Math.min(1, this.waveBannerTimer);
        ctx.fillStyle = "#d4a84f";
        ctx.font = "bold 20px 'Segoe UI', sans-serif";
        ctx.fillText(`Level ${this.currentLevel} — Wave ${this.waveIndex + 1} / ${this.waves.length}`, EK.CONFIG.CANVAS_WIDTH / 2, 120);
      }
      ctx.restore();
    }
  }

  EK.LevelManager = LevelManager;
})(window);
