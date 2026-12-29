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
      this.enemies = [
        new EK.Enemy("ember_imp", 540, 476 - 38),
        new EK.Enemy("frost_golem", 760, 476 - 52),
        new EK.Enemy("storm_wraith", 440, 200)
      ];
      this.player = new EK.Player(140, 476 - 52);
      this.damageFlashTimer = 0;

      this._rafId = null;
      this._lastTimestamp = 0;
      this._running = false;

      this._loop = this._loop.bind(this);
      this._onBannerClick = this._onBannerClick.bind(this);

      if (this.titleBanner) {
        this.titleBanner.addEventListener("click", this._onBannerClick);
      }
    }

    _onBannerClick() {
      if (EK.state.screen === SCREENS.TITLE) {
        this.startPlaying();
      }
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
      if (this.titleBanner) {
        this.titleBanner.classList.add("hidden");
      }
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
        if (
          this.input.wasKeyPressed("Enter") ||
          this.input.wasKeyPressed("Space") ||
          this.input.mouse.justClicked
        ) {
          this.startPlaying();
        }
        return;
      }

      if (state.screen === SCREENS.PLAYING) {
        state.elapsedTime += dt;
        if (this.damageFlashTimer > 0) {
          this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
        }
        this.player.update(dt, this.input, this.world.platforms);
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

        if (this.player.hp <= 0) {
          state.screen = SCREENS.LOSE;
        }
      } else if (state.screen === SCREENS.LOSE) {
        if (this.input.wasKeyPressed("KeyR") || this.input.wasKeyPressed("Enter")) {
          this.restart();
        }
      }
    }

    render() {
      const ctx = this.ctx;

      this.world.render(ctx);

      if (EK.state.screen === SCREENS.PLAYING) {
        for (const enemy of this.enemies) {
          enemy.render(ctx);
        }
        this.player.render(ctx);
        this.combat.render(ctx);
        EK.Weapons.renderWeaponSelector(ctx, this.player.element);
        this._renderFoundationStatus(ctx);
      }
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

    _renderFoundationStatus(ctx) {
      const state = EK.state;
      ctx.save();
      ctx.fillStyle = "#d4a84f";
      ctx.font = "bold 18px 'Segoe UI', sans-serif";
      ctx.fillText("F0450 : Element Knight — Engine Active", 24, 38);

      ctx.fillStyle = "#9aa6c2";
      ctx.font = "14px 'Segoe UI', sans-serif";
      ctx.fillText(
        `FPS: ${state.debug.fps}  |  Time: ${state.elapsedTime.toFixed(1)}s  |  Mouse: (${Math.round(this.input.mouse.x)}, ${Math.round(this.input.mouse.y)})`,
        24,
        64
      );
      ctx.restore();
    }
  }

  EK.Game = Game;
})(window);
