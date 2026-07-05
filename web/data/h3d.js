"use strict";

/* H 3D — voxel-based spinning letter H engine.
   Model: 7×9×3 grid, dual-axis rotation, depth-shaded characters.
   Auto-stops when <pre> is removed from DOM via isConnected check. */

export function startH3D(preEl) {
  const chars = " .·#@";
  const W = 30, H_ = 16;
  const DIST = 6, K = 18;

  // Build voxel model of letter H (step=0.5 for solid look)
  const voxels = [];
  function add(x, y, z) { voxels.push({ x: x - 3, y: y - 4, z: z - 1 }); }

  // Left leg  x ∈ [0,1]   y ∈ [0,8]   z ∈ [0,2]
  for (let x = 0; x <= 1; x += 0.5)
    for (let y = 0; y <= 8; y += 0.5)
      for (let z = 0; z <= 2; z += 1)
        add(x, y, z);
  // Right leg x ∈ [5,6]   y ∈ [0,8]   z ∈ [0,2]
  for (let x = 5; x <= 6; x += 0.5)
    for (let y = 0; y <= 8; y += 0.5)
      for (let z = 0; z <= 2; z += 1)
        add(x, y, z);
  // Middle bar x ∈ [1,5]  y ∈ [3,5]   z ∈ [0,2]
  for (let x = 1; x <= 5; x += 0.5)
    for (let y = 3; y <= 5; y += 0.5)
      for (let z = 0; z <= 2; z += 1)
        add(x, y, z);

  let angle = 0;

  function frame() {
    if (!preEl.isConnected) return;
    angle += 0.02;

    const cosA = Math.cos(angle), sinA = Math.sin(angle);

    const zbuf = Array.from({ length: H_ }, () => Array(W).fill(-Infinity));
    const buf = Array.from({ length: H_ }, () => Array(W).fill(" "));

    for (const v of voxels) {
      const x1 = v.x * cosA + v.z * sinA;
      const z1 = -v.x * sinA + v.z * cosA;
      const y1 = v.y;

      const x2 = x1;
      const y2 = y1;
      const z2 = z1;

      const denom = z2 + DIST;
      if (denom <= 0.5) continue;
      const factor = K / denom;
      const sx = Math.round(W / 2 + x2 * factor);
      const sy = Math.round(H_ / 2 - y2 * factor);

      if (sx >= 0 && sx < W && sy >= 0 && sy < H_ && z2 > zbuf[sy][sx]) {
        zbuf[sy][sx] = z2;
        const depth = Math.min(Math.max((z2 + 4) / 8, 0), 1);
        const ci = Math.min(Math.floor(depth * (chars.length - 1)), chars.length - 1);
        buf[sy][sx] = chars[ci];
      }
    }

    preEl.textContent = buf.map(row => row.join("")).join("\n");
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
