(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});
  const { SCREENS, ELEMENTS } = EK.CONFIG;

  EK.createInitialState = function createInitialState() {
    return {
      screen: SCREENS.TITLE,
      currentLevel: 1,
      score: 0,
      elapsedTime: 0,
      activeElement: ELEMENTS.FIRE,
      debug: {
        fps: 0,
        frameCount: 0,
        fpsTimer: 0
      }
    };
  };

  EK.state = EK.createInitialState();

  EK.resetState = function resetState() {
    EK.state = EK.createInitialState();
    return EK.state;
  };
})(window);
