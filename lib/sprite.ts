/**
 * The shared 16x16 pixel-art Earth sprite and its depletion logic, used by
 * both the on-page <PixelEarth> component and the Open Graph share image.
 * '.' = space, 'O' = ocean, 'L' = land.
 */

export const SPRITE = [
  ".....OOOOOO.....",
  "...OOOLLOOOOO...",
  "..OLLLLLOOOOOO..",
  ".OOLLLLLOOOLLOO.",
  ".OLLLLOOOOLLLLO.",
  "OOLLLOOOOOLLLLLO",
  "OOOLLOOOOOLLLLOO",
  "OOOOLOOOOOLLLOOO",
  "OOOOOOOOOOLLOOOO",
  "OOLLOOOOOOOLOOOO",
  "OOLLLLOOOOOOOOOO",
  ".OLLLLLOOOOOLLO.",
  ".OOLLLLOOOOLLOO.",
  "..OOLLOOOOOOOO..",
  "...OOOOOOOOOO...",
  ".....OOOOOO.....",
];

export const GRID = 16;

export const COLORS = {
  ocean: ["#2f6fed", "#3b82f6"],
  land: ["#22c55e", "#4ade80"],
  depletedOcean: ["#3f3f49", "#4b4b57"],
  depletedLand: ["#57534e", "#6b6259"],
};

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Pixel {
  x: number;
  y: number;
  land: boolean;
}

export const PIXELS: Pixel[] = SPRITE.flatMap((row, y) =>
  row.split("").flatMap((ch, x) => (ch === "." ? [] : [{ x, y, land: ch === "L" }]))
);

/** (x,y) -> index into PIXELS, so render lookups stay O(1). */
export const PIXEL_INDEX = new Map<number, number>(
  PIXELS.map((p, i) => [p.y * GRID + p.x, i])
);

/**
 * Which pixel indices are depleted at a given depletion fraction: bottom-up
 * with a seeded jitter inside rows so the edge looks organic.
 */
export function depletedSet(depletion: number, seed: number): Set<number> {
  const rand = mulberry32(seed);
  const order = PIXELS.map((p, i) => ({ i, key: -p.y + rand() * 0.9 })).sort(
    (a, b) => a.key - b.key
  );
  const count = Math.round(depletion * PIXELS.length);
  return new Set(order.slice(0, count).map((o) => o.i));
}

/** Color of pixel (x, y) given the depleted set; null for empty space. */
export function pixelColor(
  x: number,
  y: number,
  depleted: Set<number>
): string | null {
  const ch = SPRITE[y][x];
  if (ch === ".") return null;
  const idx = PIXEL_INDEX.get(y * GRID + x)!;
  const isDepleted = depleted.has(idx);
  const shadeToggle = (x * 7 + y * 13) % 3 === 0 ? 1 : 0;
  const palette = isDepleted
    ? ch === "L"
      ? COLORS.depletedLand
      : COLORS.depletedOcean
    : ch === "L"
      ? COLORS.land
      : COLORS.ocean;
  return palette[shadeToggle];
}
