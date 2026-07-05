"use strict";

/* Generic finite state machine. Knows nothing about screens or the DOM.
   Each state's onEnter may return a teardown function, which the FSM runs
   automatically when leaving that state — a uniform lifecycle that replaces
   the old global timer bag. */
export function createFSM({ transitions, onEnter }) {
  let state = null;
  let teardown = null;

  function enter(next) {
    if (teardown) {
      teardown();
      teardown = null;
    } // clean exit of the previous state
    state = next;
    teardown = onEnter(next) || null;
  }

  return {
    dispatch(event) {
      const next = transitions[state]?.[event] ?? state; // unknown event = no-op
      if (next !== state) enter(next);
    },
    start(initial) {
      enter(initial);
    },
    get state() {
      return state;
    },
  };
}
