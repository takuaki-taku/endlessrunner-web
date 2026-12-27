export function bestKey(level) {
  return `endlessrunner-best-lv${level}`;
}

export function readBest(store, level) {
  return Number(store.getItem(bestKey(level)) || 0);
}

export function saveBest(store, level, score) {
  const best = Math.max(readBest(store, level), score);
  store.setItem(bestKey(level), String(best));
  return best;
}

export function migrateLegacyBest(store) {
  const legacy = Number(store.getItem('endlessrunner-best') || 0);
  if (store.getItem(bestKey(1)) === null && legacy > 0) {
    store.setItem(bestKey(1), String(legacy));
  }
  return readBest(store, 1);
}
