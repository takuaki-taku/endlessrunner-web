export function shouldShowRotateHint(width, height) {
  return height > width && width <= 700;
}
