(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});

  EK.CONFIG = {
    TITLE: "F0450 : Element Knight",
    CANVAS_WIDTH: 960,
    CANVAS_HEIGHT: 540,
    MAX_DELTA_TIME: 0.05,
    GRAVITY: 1350,
    JUMP_FORCE: -560,
    MAX_FALL_SPEED: 780,
    BACKGROUND_COLOR: "#0d1220",
    GRID_COLOR: "rgba(154, 166, 194, 0.07)",
    SCREENS: {
      TITLE: "title",
      PLAYING: "playing",
      PAUSED: "paused",
      WIN: "win",
      LOSE: "lose"
    },
    ELEMENTS: {
      FIRE: "fire",
      ICE: "ice",
      LIGHTNING: "lightning"
    }
  };
})(window);
