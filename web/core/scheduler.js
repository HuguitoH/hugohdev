"use strict";

/* A tiny scheduler scoped to one screen. It remembers every timer it creates
   so a single clear() cancels all pending work — used as the screen's teardown.
   (Replaces the old global `timers` array + `clearTimers`.) */
export function createScheduler() {
  const ids = [];
  return {
    after(fn, ms) {
      const id = setTimeout(fn, ms);
      ids.push(id);
      return id;
    },
    every(fn, ms) {
      const id = setInterval(fn, ms);
      ids.push(id);
      return id;
    },
    clear() {
      ids.forEach((id) => {
        clearTimeout(id);
        clearInterval(id);
      });
      ids.length = 0;
    },
  };
}
