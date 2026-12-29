(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});
  const { ELEMENTS } = EK.CONFIG;

  const EFFECTIVENESS = {
    [ELEMENTS.FIRE]: { [ELEMENTS.ICE]: 1.75, [ELEMENTS.FIRE]: 0.5 },
    [ELEMENTS.ICE]: { [ELEMENTS.LIGHTNING]: 1.75, [ELEMENTS.ICE]: 0.5 },
    [ELEMENTS.LIGHTNING]: { [ELEMENTS.FIRE]: 1.75, [ELEMENTS.LIGHTNING]: 0.5 }
  };

  class CombatSystem {
    constructor() {
      this.projectiles = [];
      this.damagePopups = [];
      this.hitBursts = [];
      this.currentSwingId = 0;
    }

    getMultiplier(attackElement, targetElement) {
      if (!targetElement || !EFFECTIVENESS[attackElement]) return 1.0;
      return EFFECTIVENESS[attackElement][targetElement] || 1.0;
    }

    calculateDamage(attackElement, targetElement) {
      const weapon = EK.Weapons.DATA[attackElement];
      const base = weapon ? weapon.damage : 20;
      const mult = this.getMultiplier(attackElement, targetElement);
      return {
        amount: Math.round(base * mult),
        multiplier: mult
      };
    }

    onPlayerAttack(player) {
      this.currentSwingId += 1;
      const weapon = EK.Weapons.DATA[player.element];
      const dir = player.facing;
      const startX = dir === 1 ? player.x + player.width : player.x - 14;
      const startY = player.y + 22;

      const speed =
        player.element === ELEMENTS.LIGHTNING
          ? 560
          : player.element === ELEMENTS.ICE
            ? 430
            : 340;

      this.projectiles.push({
        x: startX,
        y: startY,
        width: 18,
        height: 10,
        vx: dir * speed,
        element: player.element,
        color: weapon ? weapon.color : "#ff6b35",
        life: player.element === ELEMENTS.FIRE ? 0.35 : 0.65,
        damage: Math.round((weapon ? weapon.damage : 20) * 0.75)
      });
    }

    spawnDamagePopup(x, y, amount, multiplier, color) {
      let text = `${amount}`;
      let popColor = color;
      if (multiplier > 1) {
        text = `${amount} EFFECTIVE!`;
        popColor = "#fff3b0";
        this.hitBursts.push({ x, y: y + 16, radius: 8, maxRadius: 38, color, life: 0.28, maxLife: 0.28 });
      } else if (multiplier < 1) {
        text = `${amount} RESIST`;
        popColor = "#9aa6c2";
      }

      this.damagePopups.push({
        x,
        y,
        text,
        color: popColor,
        isEffective: multiplier > 1,
        vy: -48,
        life: 0.85,
        maxLife: 0.85
      });
    }

    update(dt, player, enemies) {
      // Melee hit detection during active attack swing
      if (player.animState === "attack" && player.attackTimer > 0 && enemies.length > 0) {
        const hitbox = EK.Collision.getAttackHitbox(player);
        for (const enemy of enemies) {
          if (enemy.dead || enemy.lastHitSwingId === this.currentSwingId) continue;
          if (EK.Collision.intersects(hitbox, enemy)) {
            enemy.lastHitSwingId = this.currentSwingId;
            const { amount, multiplier } = this.calculateDamage(player.element, enemy.element);
            const weapon = EK.Weapons.DATA[player.element];
            if (typeof enemy.takeDamage === "function") {
              enemy.takeDamage(amount, player.facing * 180, player.element);
            }
            this.spawnDamagePopup(
              enemy.x + enemy.width / 2,
              enemy.y - 6,
              amount,
              multiplier,
              weapon ? weapon.color : "#ffffff"
            );
          }
        }
      }

      // Update projectiles
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.x += p.vx * dt;
        p.life -= dt;

        let hit = false;
        for (const enemy of enemies) {
          if (enemy.dead) continue;
          if (EK.Collision.intersects(p, enemy)) {
            const mult = this.getMultiplier(p.element, enemy.element);
            const amount = Math.round(p.damage * mult);
            if (typeof enemy.takeDamage === "function") {
              enemy.takeDamage(amount, Math.sign(p.vx) * 110, p.element);
            }
            this.spawnDamagePopup(enemy.x + enemy.width / 2, enemy.y - 6, amount, mult, p.color);
            hit = true;
            break;
          }
        }

        if (hit || p.life <= 0 || p.x < 0 || p.x > EK.CONFIG.CANVAS_WIDTH) {
          this.projectiles.splice(i, 1);
        }
      }

      // Update floating damage popups & hit bursts
      for (let i = this.damagePopups.length - 1; i >= 0; i--) {
        const pop = this.damagePopups[i];
        pop.y += pop.vy * dt;
        pop.life -= dt;
        if (pop.life <= 0) {
          this.damagePopups.splice(i, 1);
        }
      }

      for (let i = this.hitBursts.length - 1; i >= 0; i--) {
        const b = this.hitBursts[i];
        b.life -= dt;
        if (b.life <= 0) {
          this.hitBursts.splice(i, 1);
        }
      }
    }

    render(ctx) {
      ctx.save();
      for (const b of this.hitBursts) {
        const progress = 1 - b.life / b.maxLife;
        ctx.globalAlpha = (1 - progress) * 0.85;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius + (b.maxRadius - b.radius) * progress, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const p of this.projectiles) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }
      ctx.shadowBlur = 0;

      for (const pop of this.damagePopups) {
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = pop.color;
        ctx.font = pop.isEffective ? "bold 15px 'Segoe UI', sans-serif" : "bold 13px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.restore();
    }

    clear() {
      this.projectiles.length = 0;
      this.damagePopups.length = 0;
      this.hitBursts.length = 0;
    }
  }

  EK.CombatSystem = CombatSystem;
})(window);
