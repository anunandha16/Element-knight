(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});

  const Collision = {
    intersects(a, b) {
      return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
      );
    },

    clampToArena(entity, arenaWidth, margin = 20, topMargin = 16) {
      if (entity.x < margin) {
        entity.x = margin;
        if (entity.vx < 0) entity.vx = 0;
      } else if (entity.x + entity.width > arenaWidth - margin) {
        entity.x = arenaWidth - margin - entity.width;
        if (entity.vx > 0) entity.vx = 0;
      }

      if (entity.y < topMargin) {
        entity.y = topMargin;
        if (entity.vy < 0) entity.vy = 0;
      }
    },

    resolvePlatformCollisions(entity, prevBottom, platforms) {
      entity.onGround = false;
      if (entity.vy < 0) return null;

      for (const plat of platforms) {
        const overlapsX =
          entity.x + entity.width > plat.x + 2 &&
          entity.x < plat.x + plat.width - 2;
        const crossedTop =
          prevBottom <= plat.y + 8 &&
          entity.y + entity.height >= plat.y;

        if (overlapsX && crossedTop) {
          entity.y = plat.y - entity.height;
          entity.vy = 0;
          entity.onGround = true;
          return plat;
        }
      }
      return null;
    },

    getAttackHitbox(player) {
      const reach = 38;
      const height = 40;
      const x =
        player.facing === 1
          ? player.x + player.width - 4
          : player.x - reach + 4;
      const y = player.y + 8;
      return { x, y, width: reach, height };
    },

    getInteractionZone(entity, padding = 12) {
      return {
        x: entity.x - padding,
        y: entity.y - padding,
        width: entity.width + padding * 2,
        height: entity.height + padding * 2
      };
    }
  };

  EK.Collision = Collision;
})(window);
