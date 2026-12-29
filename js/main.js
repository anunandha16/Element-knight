(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});

  function bootstrap() {
    const canvas = document.getElementById("game-canvas");
    const titleBanner = document.getElementById("title-banner");

    if (!canvas) {
      console.error("Element Knight: #game-canvas element not found.");
      return;
    }

    const game = new EK.Game(canvas, titleBanner);
    EK.game = game;
    game.start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})(window);
