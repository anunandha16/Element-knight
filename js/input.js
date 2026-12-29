(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});

  class InputManager {
    constructor(canvas) {
      this.canvas = canvas;
      this.keys = new Set();
      this.justPressed = new Set();
      this.mouse = {
        x: 0,
        y: 0,
        isDown: false,
        justClicked: false,
        rightClicked: false,
        wheelDelta: 0
      };

      this._onKeyDown = this._onKeyDown.bind(this);
      this._onKeyUp = this._onKeyUp.bind(this);
      this._onMouseMove = this._onMouseMove.bind(this);
      this._onMouseDown = this._onMouseDown.bind(this);
      this._onMouseUp = this._onMouseUp.bind(this);
      this._onWheel = this._onWheel.bind(this);
      this._onContextMenu = this._onContextMenu.bind(this);
      this._onBlur = this._onBlur.bind(this);

      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("keyup", this._onKeyUp);
      window.addEventListener("blur", this._onBlur);
      canvas.addEventListener("mousemove", this._onMouseMove);
      canvas.addEventListener("mousedown", this._onMouseDown);
      canvas.addEventListener("wheel", this._onWheel, { passive: false });
      canvas.addEventListener("contextmenu", this._onContextMenu);
      window.addEventListener("mouseup", this._onMouseUp);
    }

    _onKeyDown(event) {
      const code = event.code;
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
        event.preventDefault();
      }
      if (!this.keys.has(code)) {
        this.justPressed.add(code);
      }
      this.keys.add(code);
    }

    _onKeyUp(event) {
      this.keys.delete(event.code);
    }

    _onMouseMove(event) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      this.mouse.x = (event.clientX - rect.left) * scaleX;
      this.mouse.y = (event.clientY - rect.top) * scaleY;
    }

    _onMouseDown(event) {
      this._onMouseMove(event);
      if (event.button === 0) {
        this.mouse.isDown = true;
        this.mouse.justClicked = true;
      } else if (event.button === 2) {
        this.mouse.rightClicked = true;
      }
    }

    _onWheel(event) {
      event.preventDefault();
      if (event.deltaY !== 0) {
        this.mouse.wheelDelta = event.deltaY > 0 ? 1 : -1;
      }
    }

    _onContextMenu(event) {
      event.preventDefault();
    }

    _onMouseUp(event) {
      if (event.button === 0) {
        this.mouse.isDown = false;
      }
    }

    _onBlur() {
      this.keys.clear();
      this.justPressed.clear();
      this.mouse.isDown = false;
      this.mouse.justClicked = false;
    }

    isKeyDown(code) {
      return this.keys.has(code);
    }

    wasKeyPressed(code) {
      return this.justPressed.has(code);
    }

    endFrame() {
      this.justPressed.clear();
      this.mouse.justClicked = false;
      this.mouse.rightClicked = false;
      this.mouse.wheelDelta = 0;
    }

    destroy() {
      window.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("keyup", this._onKeyUp);
      window.removeEventListener("blur", this._onBlur);
      this.canvas.removeEventListener("mousemove", this._onMouseMove);
      this.canvas.removeEventListener("mousedown", this._onMouseDown);
      this.canvas.removeEventListener("wheel", this._onWheel);
      this.canvas.removeEventListener("contextmenu", this._onContextMenu);
      window.removeEventListener("mouseup", this._onMouseUp);
    }
  }

  EK.InputManager = InputManager;
})(window);
