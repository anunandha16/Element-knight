(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});
  const { ELEMENTS } = EK.CONFIG;

  const WEAPON_ORDER = [ELEMENTS.FIRE, ELEMENTS.ICE, ELEMENTS.LIGHTNING];

  const WEAPON_DATA = {
    [ELEMENTS.FIRE]: {
      id: ELEMENTS.FIRE,
      name: "Emberblade",
      label: "Fire",
      key: "1",
      color: "#ff6b35",
      glow: "rgba(255, 107, 53, 0.55)",
      visor: "#ff9f1c",
      cloak: "#8f2424",
      damage: 28,
      cooldown: 0.34
    },
    [ELEMENTS.ICE]: {
      id: ELEMENTS.ICE,
      name: "Frostfang",
      label: "Ice",
      key: "2",
      color: "#4cc9f0",
      glow: "rgba(76, 201, 240, 0.55)",
      visor: "#90e0ef",
      cloak: "#1d4e89",
      damage: 22,
      cooldown: 0.30
    },
    [ELEMENTS.LIGHTNING]: {
      id: ELEMENTS.LIGHTNING,
      name: "Voltspire",
      label: "Lightning",
      key: "3",
      color: "#f7d046",
      glow: "rgba(247, 208, 70, 0.6)",
      visor: "#fff3b0",
      cloak: "#4a3267",
      damage: 24,
      cooldown: 0.24
    }
  };

  function cycleElement(current, direction = 1) {
    const idx = WEAPON_ORDER.indexOf(current);
    const nextIdx = (idx + direction + WEAPON_ORDER.length) % WEAPON_ORDER.length;
    return WEAPON_ORDER[nextIdx];
  }

  function renderWeaponSelector(ctx, activeElement) {
    const startX = 24;
    const startY = EK.CONFIG.CANVAS_HEIGHT - 54;
    const slotW = 104;
    const slotH = 34;
    const gap = 10;

    ctx.save();
    WEAPON_ORDER.forEach((el, i) => {
      const data = WEAPON_DATA[el];
      const x = startX + i * (slotW + gap);
      const isSelected = el === activeElement;

      ctx.fillStyle = isSelected ? "rgba(24, 30, 52, 0.94)" : "rgba(13, 18, 32, 0.72)";
      ctx.fillRect(x, startY, slotW, slotH);

      ctx.strokeStyle = isSelected ? data.color : "rgba(154, 166, 194, 0.35)";
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.strokeRect(x, startY, slotW, slotH);

      ctx.fillStyle = data.color;
      ctx.beginPath();
      ctx.arc(x + 14, startY + slotH / 2, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isSelected ? "#f3efe6" : "#9aa6c2";
      ctx.font = isSelected ? "bold 12px 'Segoe UI', sans-serif" : "12px 'Segoe UI', sans-serif";
      ctx.fillText(`[${data.key}] ${data.label}`, x + 26, startY + 21);
    });
    ctx.restore();
  }

  EK.Weapons = {
    ORDER: WEAPON_ORDER,
    DATA: WEAPON_DATA,
    cycleElement,
    renderWeaponSelector
  };
})(window);
