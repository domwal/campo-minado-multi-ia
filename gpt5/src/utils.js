// utilidades gerais
function rngInt(max) { return Math.floor(Math.random() * max); }

export function createMatrix(w, h, fillFn) {
  const m = new Array(h);
  for (let y = 0; y < h; y++) {
    m[y] = new Array(w);
    for (let x = 0; x < w; x++) {
      m[y][x] = fillFn ? fillFn(x, y) : null;
    }
  }
  return m;
}

export function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rngInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

export function timeFormat(seconds) {
  return seconds.toString();
}

export function neighbors(x, y, w, h) {
  const res = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) res.push([nx, ny]);
    }
  }
  return res;
}
