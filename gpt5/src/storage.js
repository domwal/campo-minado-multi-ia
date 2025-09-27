const STORAGE_KEY = 'campo-minado-best-times-v1';

function loadAll() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
}
function saveAll(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

export function getBest(key) {
  return loadAll()[key];
}

export function setBest(key, time) {
  const all = loadAll();
  if (!all[key] || time < all[key]) {
    all[key] = time;
    saveAll(all);
  }
}
