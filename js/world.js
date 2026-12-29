(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});
  const { CANVAS_WIDTH, CANVAS_HEIGHT } = EK.CONFIG;

  class World {
    constructor() {
      this.width = CANVAS_WIDTH;
      this.height = CANVAS_HEIGHT;
      this.time = 0;
      this.level = 1;
      this.hazards = [];
      this.setLevel(1);

      this.stars = this._createStars(48);
      this.manaMotes = this._createManaMotes(28);
    }

    setLevel(levelNum) {
      this.level = levelNum;
      if (levelNum === 2) {
        this.platforms = [
          { x: 0, y: 476, width: CANVAS_WIDTH, height: 64, type: "ground" },
          { x: 70, y: 372, width: 170, height: 22, type: "altar" },
          { x: 720, y: 372, width: 170, height: 22, type: "altar" },
          { x: 330, y: 300, width: 300, height: 24, type: "altar" },
          { x: 140, y: 204, width: 160, height: 18, type: "stone" },
          { x: 660, y: 204, width: 160, height: 18, type: "stone" }
        ];
        this.braziers = [
          { x: 48, y: 476, color: "#ff4d6d" },
          { x: 912, y: 476, color: "#b388ff" },
          { x: 480, y: 300, color: "#f7d046" }
        ];
        this.hazards = [
          { x: 250, y: 468, width: 95, height: 12, damage: 12, color: "#ff4d6d", phaseOffset: 0, state: "dormant" },
          { x: 615, y: 468, width: 95, height: 12, damage: 12, color: "#ff4d6d", phaseOffset: 2.25, state: "dormant" }
        ];
      } else {
        this.platforms = [
          { x: 0, y: 476, width: CANVAS_WIDTH, height: 64, type: "ground" },
          { x: 90, y: 364, width: 200, height: 22, type: "stone" },
          { x: 670, y: 364, width: 200, height: 22, type: "stone" },
          { x: 360, y: 268, width: 240, height: 24, type: "altar" },
          { x: 140, y: 184, width: 140, height: 18, type: "stone" },
          { x: 680, y: 184, width: 140, height: 18, type: "stone" }
        ];
        this.braziers = [
          { x: 64, y: 476, color: "#ff6b35" },
          { x: 896, y: 476, color: "#4cc9f0" },
          { x: 480, y: 268, color: "#f7d046" }
        ];
        this.hazards = [];
      }
    }

    _createStars(count) {
      const stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: (i * 197 + 43) % this.width,
          y: (i * 89 + 19) % 280,
          radius: (i % 3 === 0) ? 1.8 : 1.1,
          phase: i * 0.7
        });
      }
      return stars;
    }

    _createManaMotes(count) {
      const colors = ["#ff6b35", "#4cc9f0", "#f7d046", "#b388ff"];
      const motes = [];
      for (let i = 0; i < count; i++) {
        motes.push({
          x: (i * 131 + 29) % this.width,
          y: (i * 73 + 61) % 450,
          speedY: 10 + (i % 5) * 4,
          drift: (i % 2 === 0 ? 1 : -1) * (6 + (i % 4) * 3),
          size: 1.5 + (i % 3) * 0.8,
          color: colors[i % colors.length],
          phase: i * 0.9
        });
      }
      return motes;
    }

    update(dt) {
      this.time += dt;
      for (const mote of this.manaMotes) {
        mote.y -= mote.speedY * dt;
        mote.x += Math.sin(this.time * 1.4 + mote.phase) * mote.drift * dt;
        if (mote.y < -10) {
          mote.y = 470;
        }
        if (mote.x < 0) mote.x += this.width;
        if (mote.x > this.width) mote.x -= this.width;
      }

      const cycle = 4.5;
      for (const h of this.hazards) {
        const t = (this.time + h.phaseOffset) % cycle;
        if (t < 1.5) {
          h.state = "dormant";
        } else if (t < 2.7) {
          h.state = "warning";
        } else {
          h.state = "active";
        }
      }
    }

    render(ctx) {
      this._renderSky(ctx);
      this._renderMoon(ctx);
      this._renderStars(ctx);
      this._renderDistantRuins(ctx);
      this._renderAncientPillars(ctx);
      this._renderManaMotes(ctx);
      this._renderPlatforms(ctx);
      this._renderHazards(ctx);
      this._renderBraziers(ctx);
    }

    _renderSky(ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      if (this.level === 2) {
        grad.addColorStop(0, "#14091a");
        grad.addColorStop(0.55, "#28112b");
        grad.addColorStop(1, "#38152c");
      } else {
        grad.addColorStop(0, "#090c1a");
        grad.addColorStop(0.55, "#141b33");
        grad.addColorStop(1, "#221a36");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    _renderMoon(ctx) {
      const mx = 760;
      const my = 96;
      const glow = ctx.createRadialGradient(mx, my, 12, mx, my, 95);
      glow.addColorStop(0, "rgba(180, 210, 255, 0.35)");
      glow.addColorStop(0.5, "rgba(110, 150, 230, 0.12)");
      glow.addColorStop(1, "rgba(110, 150, 230, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(mx, my, 95, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e6eefc";
      ctx.beginPath();
      ctx.arc(mx, my, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0e1427";
      ctx.beginPath();
      ctx.arc(mx + 10, my - 6, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    _renderStars(ctx) {
      for (const s of this.stars) {
        const alpha = 0.35 + 0.45 * Math.sin(this.time * 2.1 + s.phase);
        ctx.fillStyle = `rgba(235, 242, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _renderDistantRuins(ctx) {
      ctx.fillStyle = "#11162a";
      ctx.beginPath();
      ctx.moveTo(0, 476);
      ctx.lineTo(0, 340);
      ctx.lineTo(90, 300);
      ctx.lineTo(160, 350);
      ctx.lineTo(260, 280);
      ctx.lineTo(340, 340);
      ctx.lineTo(480, 250);
      ctx.lineTo(610, 330);
      ctx.lineTo(720, 270);
      ctx.lineTo(840, 325);
      ctx.lineTo(960, 290);
      ctx.lineTo(960, 476);
      ctx.closePath();
      ctx.fill();
    }

    _renderAncientPillars(ctx) {
      const pillars = [
        { x: 36, y: 150, w: 34, h: 326, runeColor: "#ff6b35" },
        { x: 890, y: 150, w: 34, h: 326, runeColor: "#4cc9f0" },
        { x: 462, y: 110, w: 36, h: 158, runeColor: "#f7d046" }
      ];

      for (const p of pillars) {
        ctx.fillStyle = "#1b2238";
        ctx.fillRect(p.x, p.y, p.w, p.h);

        ctx.fillStyle = "#283252";
        ctx.fillRect(p.x - 4, p.y, p.w + 8, 12);
        ctx.fillRect(p.x - 4, p.y + p.h - 10, p.w + 8, 10);

        const pulse = 0.45 + 0.35 * Math.sin(this.time * 3 + p.x);
        ctx.strokeStyle = p.runeColor;
        ctx.globalAlpha = pulse;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x + p.w / 2, p.y + 24);
        ctx.lineTo(p.x + p.w / 2, p.y + p.h - 22);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    _renderManaMotes(ctx) {
      for (const m of this.manaMotes) {
        ctx.fillStyle = m.color;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    _renderPlatforms(ctx) {
      for (const plat of this.platforms) {
        if (plat.type === "ground") {
          const g = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
          g.addColorStop(0, "#2b334d");
          g.addColorStop(1, "#121624");
          ctx.fillStyle = g;
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

          ctx.fillStyle = "#48567d";
          ctx.fillRect(plat.x, plat.y, plat.width, 4);

          ctx.strokeStyle = "rgba(212, 168, 79, 0.2)";
          ctx.lineWidth = 1;
          for (let x = 48; x < plat.width; x += 64) {
            ctx.beginPath();
            ctx.moveTo(x, plat.y + 4);
            ctx.lineTo(x, plat.y + 24);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
          ctx.fillRect(plat.x + 4, plat.y + 6, plat.width, plat.height);

          ctx.fillStyle = plat.type === "altar" ? "#342c4a" : "#28324d";
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

          ctx.fillStyle = plat.type === "altar" ? "#d4a84f" : "#5b6d99";
          ctx.fillRect(plat.x, plat.y, plat.width, 4);
        }
      }
    }

    _renderHazards(ctx) {
      for (const h of this.hazards) {
        ctx.save();
        if (h.state === "dormant") {
          ctx.strokeStyle = "rgba(255, 77, 109, 0.3)";
          ctx.lineWidth = 1;
          ctx.strokeRect(h.x, h.y + 4, h.width, 6);
        } else if (h.state === "warning") {
          const blink = 0.4 + 0.6 * Math.abs(Math.sin(this.time * 14));
          ctx.globalAlpha = blink;
          ctx.strokeStyle = "#f7d046";
          ctx.lineWidth = 2;
          ctx.strokeRect(h.x, h.y, h.width, h.height);
          ctx.fillStyle = "rgba(247, 208, 70, 0.25)";
          ctx.fillRect(h.x, h.y, h.width, h.height);
        } else {
          const pulse = 0.75 + 0.25 * Math.sin(this.time * 16 + h.x);
          ctx.globalAlpha = pulse;
          ctx.shadowColor = h.color;
          ctx.shadowBlur = 14;
          ctx.fillStyle = h.color;
          ctx.fillRect(h.x, h.y - 10, h.width, h.height + 10);
          ctx.fillStyle = "#fff3b0";
          ctx.fillRect(h.x + 6, h.y - 4, h.width - 12, 4);
        }
        ctx.restore();
      }
    }

    _renderBraziers(ctx) {
      for (const b of this.braziers) {
        ctx.fillStyle = "#3a425e";
        ctx.fillRect(b.x - 10, b.y - 18, 20, 18);
        ctx.fillStyle = "#596385";
        ctx.fillRect(b.x - 14, b.y - 22, 28, 5);

        const flicker = Math.sin(this.time * 10 + b.x) * 3;
        const glow = ctx.createRadialGradient(b.x, b.y - 30, 2, b.x, b.y - 30, 36);
        glow.addColorStop(0, b.color);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(b.x, b.y - 30, 36, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff3c4";
        ctx.beginPath();
        ctx.moveTo(b.x - 6, b.y - 22);
        ctx.lineTo(b.x + flicker * 0.4, b.y - 40 - Math.abs(flicker));
        ctx.lineTo(b.x + 6, b.y - 22);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  EK.World = World;
})(window);
