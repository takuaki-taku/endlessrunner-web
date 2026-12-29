// Selectable player characters. Visual only: the hitbox is the same for all.
export const CHARACTERS = Object.freeze(['rabbit', 'daruma']);
const STORAGE_KEY = 'endlessrunner-character';

export function readCharacter(store) {
  const saved = store.getItem(STORAGE_KEY);
  return CHARACTERS.includes(saved) ? saved : CHARACTERS[0];
}

export function saveCharacter(store, name) {
  if (CHARACTERS.includes(name)) store.setItem(STORAGE_KEY, name);
  return readCharacter(store);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Strawberry daruma, designed on a 60 x 60 canvas centered on (0, 0), y pointing up.
export function drawDaruma(ctx, box) {
  ctx.save();
  ctx.translate(box.x + box.w / 2, box.y + box.h / 2);
  ctx.scale(box.w / 54, -box.h / 60);

  // red berry
  ctx.fillStyle = '#d72319';
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.bezierCurveTo(17, 30, 24, 8, 27, -13);
  ctx.bezierCurveTo(30, -24, 24, -30, 14, -30);
  ctx.lineTo(-14, -30);
  ctx.bezierCurveTo(-24, -30, -30, -24, -27, -13);
  ctx.bezierCurveTo(-24, 8, -17, 30, 0, 30);
  ctx.closePath();
  ctx.fill();

  // cut surface (face)
  ctx.fillStyle = '#fabe96';
  ctx.beginPath();
  ctx.moveTo(0, 25);
  ctx.bezierCurveTo(11, 25, 16, 10, 18, -1);
  ctx.lineTo(-18, -1);
  ctx.bezierCurveTo(-16, 10, -11, 25, 0, 25);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 0, 11, 10, 10.5, '#fde4d0');

  // orange ledge
  ctx.fillStyle = '#fa8c1e';
  ctx.fillRect(-22, -6, 44, 7);

  // chocolate eyes
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 5.5, 16, 2.25, 1.25, '#3c190f');
    ellipse(ctx, side * 5.5, 11, 2, 2, '#3c190f');
    ellipse(ctx, side * 5.5, 6, 2.25, 1.5, '#3c190f');
  }

  // seeds
  const seeds = [
    [-9, 24], [10, 23], [-16, 12], [17, 11], [-21, 1], [22, 0],
    [-22, -11], [-15, -13], [-5, -11], [6, -12], [16, -12], [23, -16],
    [-21, -21], [-7, -20], [7, -21], [20, -23], [-14, -26], [0, -27], [13, -26],
  ];
  for (const [x, y] of seeds) ellipse(ctx, x, y, 0.9, 1.2, '#f5b946');

  // white icing lines
  ctx.strokeStyle = '#fffaeb';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const x of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(x + 1.5, -14);
    ctx.lineTo(x - 1.5, -24);
    ctx.stroke();
  }
  ctx.restore();
}
