export const LEVELS = Object.freeze([1, 2, 3]);

export function isValidLevel(n) {
  return LEVELS.includes(Number(n));
}
