(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});
  const { ELEMENTS } = EK.CONFIG;

  const ELEMENT_PALETTES = {
    [ELEMENTS.FIRE]: {
      blade: "#ff6b35",
      glow: "rgba(255, 107, 53, 0.55)",
      visor: "#ff9f1c",
      cloak: "#8f2424"
    },
    [ELEMENTS.ICE]: {
      blade: "#4cc9f0",
      glow: "rgba(76, 201, 240, 0.55)",
      visor: "#90e0ef",
      cloak: "#1d4e89"
    },
    [ELEMENTS.LIGHTNING]: {
      blade: "#f7d046",
      glow: "rgba(247, 208, 70, 0.6)",
      visor: "#fff3b0",
      cloak: "#4a3267"
    }
  };

  class Player {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.width = 36;
      this.height = 52;
      this.vx = 0;
      this.vy = 0;
      this.speed = 260;
      this.facing = 1;
      this.onGround = true;
      this.coyoteTimer = 0;

      this.element = ELEMENTS.FIRE;
      this.animState = "idle";
      this.animTime = 0;
      this.attackTimer = 0;
      this.attackDuration = 0.28;
      this.attackCooldown = 0;
      this.switchFlashTimer = 0;
      this.maxHp = 100;
      this.hp = 100;
      this.invulnTimer = 0;
    }

    takeDamage(amount, knockbackX = 0) {
      if (this.invulnTimer > 0 || this.hp <= 0) return false;
      this.hp = Math.max(0, this.hp - amount);
      this.invulnTimer = 0.9;
      this.vy = -220;
      this.x = Math.max(20, Math.min(EK.CONFIG.CANVAS_WIDTH - this.width - 20, this.x + knockbackX));
      return true;
    }

    setElement(element) {
      if (EK.Weapons.DATA[element] && this.element !== element) {
        this.element = element;
        EK.state.activeElement = element;
        this.switchFlashTimer = 0.3;
        if (EK.Audio) EK.Audio.playSwitch();
      }
    }

    triggerAttack() {
      if (this.attackCooldown > 0) return false;
      const weapon = EK.Weapons.DATA[this.element];
      this.animState = "attack";
      this.attackTimer = this.attackDuration;
      this.attackCooldown = weapon ? weapon.cooldown : 0.34;
      if (EK.game && EK.game.combat) {
        EK.game.combat.onPlayerAttack(this);
      }
      if (EK.Audio) EK.Audio.playAttack(this.element);
      return true;
    }

    update(dt, input, platforms = []) {
      this.animTime += dt;

      if (this.attackCooldown > 0) {
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);
      }
      if (this.switchFlashTimer > 0) {
        this.switchFlashTimer = Math.max(0, this.switchFlashTimer - dt);
      }
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      }

      let moveDir = 0;
      let jumpPressed = false;
      if (input) {
        if (input.isKeyDown("KeyA") || input.isKeyDown("ArrowLeft")) moveDir -= 1;
        if (input.isKeyDown("KeyD") || input.isKeyDown("ArrowRight")) moveDir += 1;
        jumpPressed =
          input.wasKeyPressed("KeyW") ||
          input.wasKeyPressed("ArrowUp") ||
          input.wasKeyPressed("Space");

        if (input.wasKeyPressed("Digit1")) this.setElement(ELEMENTS.FIRE);
        if (input.wasKeyPressed("Digit2")) this.setElement(ELEMENTS.ICE);
        if (input.wasKeyPressed("Digit3")) this.setElement(ELEMENTS.LIGHTNING);
        if (input.wasKeyPressed("KeyQ")) this.setElement(EK.Weapons.cycleElement(this.element, -1));
        if (input.wasKeyPressed("KeyE") || input.mouse.rightClicked) {
          this.setElement(EK.Weapons.cycleElement(this.element, 1));
        }
        if (input.mouse.wheelDelta !== 0) {
          this.setElement(EK.Weapons.cycleElement(this.element, input.mouse.wheelDelta));
        }

        if (input.mouse.justClicked) {
          if (moveDir === 0) {
            const centerX = this.x + this.width / 2;
            this.facing = input.mouse.x >= centerX ? 1 : -1;
          }
          this.triggerAttack();
        } else if (input.wasKeyPressed("KeyJ")) {
          this.triggerAttack();
        }
      }

      if (moveDir !== 0) {
        this.facing = moveDir;
      }

      if (this.onGround) {
        this.coyoteTimer = 0.08;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      if (jumpPressed && this.coyoteTimer > 0) {
        this.vy = EK.CONFIG.JUMP_FORCE;
        this.onGround = false;
        this.coyoteTimer = 0;
      }

      this.vx = moveDir * this.speed;
      this.x += this.vx * dt;

      const prevBottom = this.y + this.height;
      this.vy = Math.min(this.vy + EK.CONFIG.GRAVITY * dt, EK.CONFIG.MAX_FALL_SPEED);
      this.y += this.vy * dt;

      EK.Collision.clampToArena(this, EK.CONFIG.CANVAS_WIDTH);
      EK.Collision.resolvePlatformCollisions(this, prevBottom, platforms);

      if (this.attackTimer > 0) {
        this.attackTimer = Math.max(0, this.attackTimer - dt);
        this.animState = "attack";
      } else if (Math.abs(this.vx) > 5) {
        this.animState = "walk";
      } else {
        this.animState = "idle";
      }
    }

    render(ctx) {
      const palette = ELEMENT_PALETTES[this.element] || ELEMENT_PALETTES[ELEMENTS.FIRE];
      const cx = this.x + this.width / 2;
      const bottomY = this.y + this.height;

      const bob =
        this.animState === "idle"
          ? Math.sin(this.animTime * 4) * 2
          : this.animState === "walk"
            ? Math.abs(Math.sin(this.animTime * 12)) * -3.5
            : 0;

      const stride = this.animState === "walk" ? Math.sin(this.animTime * 12) * 7 : 0;

      ctx.save();
      if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }
      ctx.translate(cx, bottomY);
      ctx.scale(this.facing, 1);

      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flowing cloak
      const cloakSway =
        this.animState === "walk"
          ? Math.sin(this.animTime * 10) * 4 - 4
          : Math.sin(this.animTime * 3) * 2;
      ctx.fillStyle = palette.cloak;
      ctx.beginPath();
      ctx.moveTo(-6, -38 + bob);
      ctx.lineTo(-18 + cloakSway, -8);
      ctx.lineTo(-4, -10);
      ctx.closePath();
      ctx.fill();

      // Legs / Boots
      ctx.fillStyle = "#3a4563";
      ctx.fillRect(-9 + stride * 0.6, -15, 7, 15);
      ctx.fillRect(2 - stride * 0.6, -15, 7, 15);
      ctx.fillStyle = "#22293d";
      ctx.fillRect(-10 + stride * 0.6, -5, 9, 5);
      ctx.fillRect(1 - stride * 0.6, -5, 9, 5);

      // Armored torso
      ctx.fillStyle = "#7a89ad";
      ctx.fillRect(-11, -37 + bob, 22, 23);
      ctx.fillStyle = "#d4a84f";
      ctx.fillRect(-11, -20 + bob, 22, 3);

      // Pauldrons
      ctx.fillStyle = "#9aa8cc";
      ctx.fillRect(-14, -38 + bob, 8, 8);
      ctx.fillRect(6, -38 + bob, 8, 8);

      // Helmet & Plume
      ctx.fillStyle = palette.blade;
      ctx.beginPath();
      ctx.moveTo(-4, -52 + bob);
      ctx.quadraticCurveTo(-14, -56 + bob, -15, -45 + bob);
      ctx.lineTo(-4, -47 + bob);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#8d9cc2";
      ctx.fillRect(-10, -52 + bob, 20, 16);
      ctx.fillStyle = "#192033";
      ctx.fillRect(-2, -46 + bob, 11, 4);
      ctx.fillStyle = palette.visor;
      ctx.fillRect(0, -45 + bob, 8, 2);

      // Sword & Attack Arc
      this._renderWeapon(ctx, palette, bob);

      if (this.switchFlashTimer > 0) {
        const ratio = this.switchFlashTimer / 0.3;
        ctx.strokeStyle = palette.blade;
        ctx.globalAlpha = ratio * 0.85;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -26, 22 + (1 - ratio) * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }

    _renderWeapon(ctx, palette, bob) {
      ctx.save();
      let angle = -0.35;
      if (this.animState === "attack") {
        const progress = 1 - this.attackTimer / this.attackDuration;
        angle = -1.4 + progress * 2.5;
      } else if (this.animState === "walk") {
        angle = -0.35 + Math.sin(this.animTime * 12) * 0.12;
      }

      ctx.translate(10, -28 + bob);
      ctx.rotate(angle);

      // Crossguard
      ctx.fillStyle = "#d4a84f";
      ctx.fillRect(-2, -5, 5, 10);

      // Glowing elemental blade
      ctx.shadowColor = palette.blade;
      ctx.shadowBlur = this.animState === "attack" ? 14 : 6;
      ctx.fillStyle = palette.blade;
      if (this.element === ELEMENTS.ICE) {
        ctx.beginPath();
        ctx.moveTo(3, -3);
        ctx.lineTo(25, -2);
        ctx.lineTo(32, 0);
        ctx.lineTo(25, 2);
        ctx.lineTo(3, 3);
        ctx.closePath();
        ctx.fill();
      } else if (this.element === ELEMENTS.LIGHTNING) {
        ctx.beginPath();
        ctx.moveTo(3, -2);
        ctx.lineTo(13, -4);
        ctx.lineTo(17, 1);
        ctx.lineTo(31, -1);
        ctx.lineTo(22, 3);
        ctx.lineTo(12, 0);
        ctx.lineTo(3, 2);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(3, -2.5, 27, 5);
      }
      ctx.shadowBlur = 0;

      if (this.animState === "attack") {
        ctx.strokeStyle = palette.glow;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 28, -0.7, 0.5);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  EK.Player = Player;
})(window);
