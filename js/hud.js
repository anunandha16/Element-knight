(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});

  const HUD = {
    formatTime(seconds) {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    },

    render(ctx, game) {
      const { player, levels, world, enemies } = game;
      const state = EK.state;

      this._renderTopLeft(ctx, player, levels, state, enemies.length);
      this._renderHazardWarning(ctx, world);
      this._renderControlsHint(ctx);
      EK.Weapons.renderWeaponSelector(ctx, player.element);
    },

    _renderTopLeft(ctx, player, levels, state, enemyCount) {
      const x = 24;
      const y = 18;
      const w = 210;
      const h = 16;
      const ratio = Math.max(0, player.hp / player.maxHp);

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
      ctx.fillText(`HP ${player.hp} / ${player.maxHp}`, x + 8, y + 12);

      ctx.fillStyle = "#d4a84f";
      ctx.font = "bold 12px 'Segoe UI', sans-serif";
      ctx.fillText(
        `LVL ${levels.currentLevel}  |  SCORE ${state.score}  |  TIME ${this.formatTime(state.elapsedTime)}  |  ENEMIES ${enemyCount}`,
        x,
        y + 34
      );
      ctx.restore();
    },

    _renderHazardWarning(ctx, world) {
      if (!world.hazards || world.hazards.length === 0) return;
      const hasThreat = world.hazards.some((h) => h.state === "warning" || h.state === "active");
      if (!hasThreat) return;

      ctx.save();
      ctx.fillStyle = "rgba(255, 77, 109, 0.85)";
      ctx.font = "bold 12px 'Segoe UI', sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("⚠ FLOOR HAZARD ACTIVE", EK.CONFIG.CANVAS_WIDTH - 24, 62);
      ctx.restore();
    },

    _renderControlsHint(ctx) {
      ctx.save();
      ctx.fillStyle = "rgba(154, 166, 194, 0.8)";
      ctx.font = "11px 'Segoe UI', sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(
        "Move: A/D | Jump: Space | Attack: J / Click | Switch: 1-3, Q/E, Right-Click | Pause: P/Esc",
        EK.CONFIG.CANVAS_WIDTH - 24,
        EK.CONFIG.CANVAS_HEIGHT - 22
      );
      ctx.restore();
    }
  };

  EK.HUD = HUD;
})(window);
