(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});
  const { CONFIG } = EK;
  const { SCREENS } = CONFIG;

  class Game {
    constructor(canvas, titleBanner) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.titleBanner = titleBanner;
      this.input = new EK.InputManager(canvas);
      this.world = new EK.World();
      this.combat = new EK.CombatSystem();
      this.levels = new EK.LevelManager();
      this.enemies = [];
      this.player = new EK.Player(140, 476 - 52);
      this.damageFlashTimer = 0;
      this.levels.startLevel(1, this);

      this._rafId = null;
      this._lastTimestamp = 0;
      this._running = false;

      this._loop = this._loop.bind(this);
      this._bindUI();
    }

    _bindUI() {
      this.instructionsPanel = document.getElementById("instructions-panel");
      this.pausePanel = document.getElementById("pause-panel");
      this.endPanel = document.getElementById("end-panel");
      this.endTitle = document.getElementById("end-title");
      this.endStats = document.getElementById("end-stats");

      const bind = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", fn);
      };

      bind("btn-play", () => this.startPlaying());
      bind("btn-instructions", () => this._showOnlyPanel(this.instructionsPanel));
      bind("btn-back", () => this._showOnlyPanel(this.titleBanner));
      bind("btn-resume", () => this.togglePause());
      bind("btn-pause-restart", () => this.restart());
      bind("btn-pause-menu", () => this.returnToMenu());
      bind("btn-end-restart", () => this.restart());
      bind("btn-end-menu", () => this.returnToMenu());
    }

    _showOnlyPanel(panelToShow) {
      [this.titleBanner, this.instructionsPanel, this.pausePanel, this.endPanel].forEach((p) => {
        if (!p) return;
        if (p === panelToShow) {
          p.classList.remove("hidden");
        } else {
          p.classList.add("hidden");
        }
      });
    }

    start() {
      if (this._running) return;
      this._running = true;
      this._lastTimestamp = performance.now();
      this._rafId = requestAnimationFrame(this._loop);
    }

    stop() {
      this._running = false;
      if (this._rafId !== null) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
    }

    startPlaying() {
      EK.state.screen = SCREENS.PLAYING;
      this._showOnlyPanel(null);
      if (EK.Audio) EK.Audio.startMusic();
    }

    togglePause() {
      if (EK.state.screen === SCREENS.PLAYING) {
        EK.state.screen = SCREENS.PAUSED;
        this._showOnlyPanel(this.pausePanel);
      } else if (EK.state.screen === SCREENS.PAUSED) {
        EK.state.screen = SCREENS.PLAYING;
        this._showOnlyPanel(null);
      }
    }

    returnToMenu() {
      EK.resetState();
      this.damageFlashTimer = 0;
      this.combat.clear();
      this.player = new EK.Player(140, 476 - 52);
      this.levels.startLevel(1, this);
      EK.state.screen = SCREENS.TITLE;
      this._showOnlyPanel(this.titleBanner);
    }

    _showEndScreen(isWin) {
      EK.state.screen = isWin ? SCREENS.WIN : SCREENS.LOSE;
      if (this.endTitle) {
        this.endTitle.textContent = isWin ? "Victory!" : "Defeated";
        this.endTitle.style.color = isWin ? "#d4a84f" : "#ff4d6d";
      }
      if (this.endStats) {
        this.endStats.textContent = `Score: ${EK.state.score}  |  Time: ${EK.HUD.formatTime(EK.state.elapsedTime)}`;
      }
      this._showOnlyPanel(this.endPanel);
    }

    restart() {
      EK.resetState();
      EK.state.screen = SCREENS.PLAYING;
      this._showOnlyPanel(null);
      this.damageFlashTimer = 0;
      this.combat.clear();
      this.player = new EK.Player(140, 476 - 52);
      this.levels.startLevel(1, this);
    }

    _loop(timestamp) {
      if (!this._running) return;

      const rawDt = (timestamp - this._lastTimestamp) / 1000;
      this._lastTimestamp = timestamp;
      const dt = Math.min(Math.max(rawDt, 0), CONFIG.MAX_DELTA_TIME);

      this.update(dt);
      this.render();
      this.input.endFrame();

      this._rafId = requestAnimationFrame(this._loop);
    }

    update(dt) {
      const state = EK.state;

      this.world.update(dt);

      state.debug.frameCount += 1;
      state.debug.fpsTimer += dt;
      if (state.debug.fpsTimer >= 0.5) {
        state.debug.fps = Math.round(state.debug.frameCount / state.debug.fpsTimer);
        state.debug.frameCount = 0;
        state.debug.fpsTimer = 0;
      }

      if (state.screen === SCREENS.TITLE) {
        const onTitle = this.titleBanner && !this.titleBanner.classList.contains("hidden");
        if (onTitle && (this.input.wasKeyPressed("Enter") || this.input.wasKeyPressed("Space"))) {
          this.startPlaying();
        }
        return;
      }

      if (this.input.wasKeyPressed("KeyM") && EK.Audio) {
        EK.Audio.toggleMute();
      }

      if (this.input.wasKeyPressed("KeyP") || this.input.wasKeyPressed("Escape")) {
        if (state.screen === SCREENS.PLAYING || state.screen === SCREENS.PAUSED) {
          this.togglePause();
          return;
        }
      }

      if (state.screen === SCREENS.PAUSED) {
        return;
      }

      if (state.screen === SCREENS.PLAYING) {
        state.elapsedTime += dt;
        if (this.damageFlashTimer > 0) {
          this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
        }
        this.player.update(dt, this.input, this.world.platforms);
        for (const hazard of this.world.hazards) {
          if (hazard.state === "active" && EK.Collision.intersects(this.player, hazard)) {
            if (this.player.takeDamage(hazard.damage, 0)) {
              this.damageFlashTimer = 0.25;
            }
          }
        }
        for (let i = this.enemies.length - 1; i >= 0; i--) {
          const enemy = this.enemies[i];
          enemy.update(dt, this.player, this.world.platforms);
          if (!enemy.dying && !enemy.dead && EK.Collision.intersects(this.player, enemy)) {
            const kbDir = this.player.x < enemy.x ? -24 : 24;
            if (this.player.takeDamage(enemy.damage, kbDir)) {
              this.damageFlashTimer = 0.25;
            }
          }
          if (enemy.dead) {
            this.enemies.splice(i, 1);
          }
        }
        this.combat.update(dt, this.player, this.enemies);
        this.levels.update(dt, this);

        if (this.player.hp <= 0) {
          this._showEndScreen(false);
        } else if (this.levels.levelComplete) {
          if (this.levels.currentLevel === 1) {
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + 30);
            this.combat.clear();
            this.levels.startLevel(2, this);
          } else {
            this._showEndScreen(true);
          }
        }
      } else if (state.screen === SCREENS.LOSE || state.screen === SCREENS.WIN) {
        if (this.input.wasKeyPressed("KeyR") || this.input.wasKeyPressed("Enter")) {
          this.restart();
        }
      }
    }

    render() {
      const ctx = this.ctx;

      ctx.save();
      if (this.combat && this.combat.shakeTimer > 0) {
        const mag = (this.combat.shakeTimer / 0.14) * 4;
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      this.world.render(ctx);

      if (
        EK.state.screen === SCREENS.PLAYING ||
        EK.state.screen === SCREENS.PAUSED ||
        EK.state.screen === SCREENS.LOSE ||
        EK.state.screen === SCREENS.WIN
      ) {
        for (const enemy of this.enemies) {
          enemy.render(ctx);
        }
        this.player.render(ctx);
        this.combat.render(ctx);
        EK.HUD.render(ctx, this);
        this.levels.renderTutorial(ctx);
        if (this.damageFlashTimer > 0) {
          ctx.fillStyle = `rgba(220, 40, 40, ${(this.damageFlashTimer / 0.25) * 0.28})`;
          ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
        }
      }
      ctx.restore();
    }

    _renderGrid(ctx, width, height, color) {
      const step = 48;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y <= height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    }

    _renderHealthBar(ctx) {
      const x = 24;
      const y = 20;
      const w = 210;
      const h = 16;
      const ratio = Math.max(0, this.player.hp / this.player.maxHp);

      ctx.save();
      ctx.fillStyle = "rgba(13, 18, 32, 0.85)";
      ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
      ctx.strokeStyle = "#d4a84f";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);

      ctx.fillStyle = ratio > 0.35 ? "#e63946" : "#ff4d6d";
      ctx.fillRect(x, y, w * ratio, h);

      ctx.fillStyle = "#f3efe6";
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.fillText(`HP ${this.player.hp} / ${this.player.maxHp}`, x + 8, y + 12);

      ctx.fillStyle = "#d4a84f";
      ctx.font = "bold 13px 'Segoe UI', sans-serif";
      ctx.fillText(
        `LVL ${this.levels.currentLevel}  |  SCORE ${EK.state.score}  |  ENEMIES ${this.enemies.length}`,
        x,
        y + 34
      );
      ctx.restore();
    }

    _renderWinScreen(ctx) {
      ctx.save();
      ctx.fillStyle = "rgba(9, 12, 22, 0.78)";
      ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

      ctx.textAlign = "center";
      ctx.fillStyle = "#d4a84f";
      ctx.font = "bold 42px 'Segoe UI', sans-serif";
      ctx.fillText("VICTORY!", CONFIG.CANVAS_WIDTH / 2, 230);

      ctx.fillStyle = "#f3efe6";
      ctx.font = "18px 'Segoe UI', sans-serif";
      ctx.fillText(`Final Score: ${EK.state.score}`, CONFIG.CANVAS_WIDTH / 2, 272);

      ctx.fillStyle = "#4cc9f0";
      ctx.font = "bold 15px 'Segoe UI', sans-serif";
      ctx.fillText("Press R or Enter to Play Again", CONFIG.CANVAS_WIDTH / 2, 316);
      ctx.restore();
    }

    _renderLoseScreen(ctx) {
      ctx.save();
      ctx.fillStyle = "rgba(9, 12, 22, 0.78)";
      ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ff4d6d";
      ctx.font = "bold 42px 'Segoe UI', sans-serif";
      ctx.fillText("DEFEATED", CONFIG.CANVAS_WIDTH / 2, 230);

      ctx.fillStyle = "#f3efe6";
      ctx.font = "18px 'Segoe UI', sans-serif";
      ctx.fillText(`Score: ${EK.state.score}`, CONFIG.CANVAS_WIDTH / 2, 272);

      ctx.fillStyle = "#d4a84f";
      ctx.font = "bold 15px 'Segoe UI', sans-serif";
      ctx.fillText("Press R or Enter to Restart", CONFIG.CANVAS_WIDTH / 2, 316);
      ctx.restore();
    }
  }

  EK.Game = Game;
})(window);
