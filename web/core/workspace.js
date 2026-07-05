"use strict";

export function createWorkspaces({ count = 4, initial = 1 } = {}) {
  let current = initial;
  const subs = new Set();
  return {
    get current() { return current; },
    get count() { return count; },
    switch(n) {
      if (n < 1 || n > count || n === current) return;
      current = n;
      subs.forEach(fn => fn(n));
    },
    onChange(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
}
