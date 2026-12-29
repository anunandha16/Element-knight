(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});
  const { ELEMENTS } = EK.CONFIG;

  const ENEMY_TYPES = {
    ember_imp: {
      name: "Ember Imp",
      element: ELEMENTS.FIRE,
      width: 32,
      height: 38,
      maxHp: 55,
      speed: 115,
      damage: 12,
      score: 100,
      color: "#ff6b35",
      accent: "#ffd166",
      flying: false
    },
    frost_golem: {
      name: "Frost Golem",
      element: ELEMENTS.ICE,
      width: 42,
      height: 52,
      maxHp: 100,
      speed: 65,
      damage: 18,
      score: 160,
      color: "#4cc9f0",
      accent: "#caf0f8",
      flying: false
    },
    storm_wraith: {
      name: "Storm Wraith",
      element: ELEMENTS.LIGHTNING,
      width: 34,
      height: 42,
      maxHp: 70,
      speed: 125,
      damage: 15,
      score: 130,
      color: "#f7d046",
      accent: "#b388ff",
      flying: true
    },
    shadow_lord: {
      name: "Shadow Lord",
      element: ELEMENTS.ICE,
      width: 46,
      height: 58,
      maxHp: 160,
      speed: 95,
      damage: 20,
      score: 350,
      color: "#b388ff",
      accent: "#ff4d6d",
      flying: false
    }
  };

  class Enemy {
    constructor(typeKey, x, y) {
      const def = ENEMY_TYPES[typeKey] || ENEMY_TYPES.ember_imp;
      this.typeKey = typeKey;
      this.name = def.name;
      this.element = def.element;
      this.x = x;
      this.y = y;
      this.baseY = y;
      this.width = def.width;
      this.height = def.height;
      this.vx = 0;
      this.vy = 0;
      this.speed = def.speed;
      this.maxHp = def.maxHp;
      this.hp = def.maxHp;
      this.damage = def.damage;
      this.scoreValue = def.score;
      this.color = def.color;
      this.accent = def.accent;
      this.flying = def.flying;

      this.facing = -1;
      this.patrolDir = -1;
      this.patrolTimer = 0;
      this.aggroRange = 260;
      this.onGround = false;

      this.hitFlashTimer = 0;
      this.chillTimer = 0;
      this.dying = false;
      this.deathTimer = 0;
      this.dead = false;
      this.animTime = 0;
      this.lastHitSwingId = -1;
    }

    takeDamage(amount, knockbackX = 0, attackElement = null) {
      if (this.dying || this.dead) return;
      this.hp = Math.max(0, this.hp - amount);
      this.hitFlashTimer = 0.16;

      const kbResist = this.typeKey === "frost_golem" ? 0.35 : 1.0;
      this.vx = knockbackX * kbResist;
      if (!this.flying && this.onGround) {
        this.vy = -140 * kbResist;
      }

      if (attackElement === ELEMENTS.ICE) {
        this.chillTimer = 1.6;
      }

      if (this.hp <= 0) {
        this.dying = true;
        this.deathTimer = 0.35;
        EK.state.score += this.scoreValue;
      }
    }

    update(dt, player, platforms) {
      this.animTime += dt;

      if (this.dying) {
        this.deathTimer -= dt;
        if (this.deathTimer <= 0) {
          this.dead = true;
        }
        return;
      }

      if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
      if (this.chillTimer > 0) this.chillTimer = Math.max(0, this.chillTimer - dt);

      const speedMult = this.chillTimer > 0 ? 0.55 : 1.0;
      const dx = player.x + player.width / 2 - (this.x + this.width / 2);
      const dy = player.y + player.height / 2 - (this.y + this.height / 2);
      const dist = Math.hypot(dx, dy);

      if (this.hitFlashTimer <= 0.05) {
        if (dist <= this.aggroRange) {
          this.facing = dx >= 0 ? 1 : -1;
          this.vx = this.facing * this.speed * speedMult;
          if (this.flying) {
            this.vy = Math.sign(dy) * (this.speed * 0.55) * speedMult;
          }
        } else {
          this.patrolTimer += dt;
          if (this.patrolTimer >= 2.2) {
            this.patrolTimer = 0;
            this.patrolDir *= -1;
          }
          this.facing = this.patrolDir;
          this.vx = this.patrolDir * (this.speed * 0.55) * speedMult;
          if (this.flying) {
            this.vy = Math.sin(this.animTime * 3) * 28;
          }
        }
      }

      this.x += this.vx * dt;
      const prevBottom = this.y + this.height;

      if (!this.flying) {
        this.vy = Math.min(this.vy + EK.CONFIG.GRAVITY * dt, EK.CONFIG.MAX_FALL_SPEED);
        this.y += this.vy * dt;
        EK.Collision.clampToArena(this, EK.CONFIG.CANVAS_WIDTH);
        EK.Collision.resolvePlatformCollisions(this, prevBottom, platforms);
      } else {
        this.y += this.vy * dt;
        EK.Collision.clampToArena(this, EK.CONFIG.CANVAS_WIDTH);
      }
    }

    render(ctx) {
      if (this.dead) return;

      ctx.save();
      if (this.dying) {
        ctx.globalAlpha = Math.max(0, this.deathTimer / 0.35);
      }

      const cx = this.x + this.width / 2;
      const cy = this.y + this.height / 2;
      const fill = this.hitFlashTimer > 0 ? "#ffffff" : this.chillTimer > 0 ? "#90e0ef" : this.color;

      ctx.translate(cx, cy);
      ctx.scale(this.facing, 1);

      if (this.typeKey === "frost_golem" || this.typeKey === "shadow_lord") {
        ctx.fillStyle = fill;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.fillStyle = this.accent;
        ctx.fillRect(-10, -this.height / 2 + 8, 20, 8);
        if (this.typeKey === "shadow_lord") {
          ctx.fillStyle = "#d4a84f";
          ctx.fillRect(-14, -this.height / 2 - 6, 28, 6);
        }
      } else if (this.typeKey === "storm_wraith") {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(this.width / 2, 4);
        ctx.lineTo(0, this.height / 2);
        ctx.lineTo(-this.width / 2, 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = this.accent;
        ctx.fillRect(2, -8, 6, 4);
      } else {
        // Ember Imp
        ctx.fillStyle = fill;
        ctx.fillRect(-this.width / 2, -this.height / 2 + 6, this.width, this.height - 6);
        // Horns
        ctx.fillStyle = this.accent;
        ctx.beginPath();
        ctx.moveTo(-8, -this.height / 2 + 6);
        ctx.lineTo(-12, -this.height / 2 - 4);
        ctx.lineTo(-2, -this.height / 2 + 6);
        ctx.fill();
        ctx.fillRect(3, -this.height / 2 + 12, 6, 4);
      }

      ctx.restore();

      // Health bar & elemental indicator
      if (!this.dying) {
        const barW = this.width;
        const barH = 4;
        if (this.hp < this.maxHp) {
          const ratio = Math.max(0, this.hp / this.maxHp);
          ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
          ctx.fillRect(this.x, this.y - 9, barW, barH);
          ctx.fillStyle = this.color;
          ctx.fillRect(this.x, this.y - 9, barW * ratio, barH);
        }
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y - 16, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  EK.ENEMY_TYPES = ENEMY_TYPES;
  EK.Enemy = Enemy;
})(window);
