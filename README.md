# F0450 : Element Knight

A complete, browser-ready 2D fantasy action-platformer built with HTML5 Canvas, CSS3, and vanilla JavaScript.

## How to Run

1. **Direct Browser Launch**: Open `index.html` directly in any modern browser (Chrome, Edge, Firefox).
2. **Local Server (Optional)**:
   ```bash
   npx serve .
   ```
   Then open the displayed `http://localhost:...` URL.

## Controls

- **Move**: `A` / `D` or `ArrowLeft` / `ArrowRight`
- **Jump**: `Space`, `W`, or `ArrowUp`
- **Attack**: `J` or Left-Click
- **Switch Element**: `1` (Fire), `2` (Ice), `3` (Lightning), `Q` / `E`, Mouse Wheel, or Right-Click
- **Pause / Resume**: `P` or `Escape`
- **Mute / Unmute Audio**: `M`
- **Instant Restart** (on Victory / Defeat): `R` or `Enter`

## Elemental Combat Triangle

- **Fire (`Emberblade`)** is **1.75x Effective** against **Ice** enemies (`Frost Golem`, `Shadow Lord`)
- **Ice (`Frostfang`)** is **1.75x Effective** against **Lightning** enemies (`Storm Wraith`) and chills targets
- **Lightning (`Voltspire`)** is **1.75x Effective** against **Fire** enemies (`Ember Imp`)
- Attacking an enemy with its **same element** deals **0.5x Resisted** damage.

## Project Structure

- `index.html` — Canvas viewport and UI overlay panels
- `css/style.css` — Fantasy theme styling and responsive layout
- `js/config.js` — Global constants and physics tuning
- `js/state.js` — Global game state management
- `js/input.js` — Keyboard and mouse input manager
- `js/audio.js` — Web Audio API music & elemental SFX synthesizer
- `js/collision.js` — AABB, platform, boundary, and combat hitbox utilities
- `js/world.js` — Level 1 (Twilight Ruins) & Level 2 (Shadow Sanctum) environments and cycling floor hazards
- `js/weapons.js` — Elemental weapon definitions, cycling, and selector UI
- `js/combat.js` — Melee/projectile hit detection, elemental multipliers, particles, and damage popups
- `js/enemy.js` — `Ember Imp`, `Frost Golem`, `Storm Wraith`, and `Shadow Lord` AI
- `js/levels.js` — Wave progression and tutorial instructions for Levels 1 & 2
- `js/hud.js` — Real-time HUD (HP, level, score, timer, enemy count, hazard warnings)
- `js/player.js` — Element Knight character, animations, physics, and health
- `js/game.js` — Main `requestAnimationFrame` loop and screen state transitions
- `js/main.js` — Application bootstrap
