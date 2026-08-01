/**
 * A 16x16 pixel-art Earth rendered as a CSS grid.
 *
 * `depletion` (0..1) greys out that fraction of the planet from the bottom
 * up, with a seeded jitter so the edge looks organic — used to show how much
 * of the year runs past Earth's budget.
 *
 * `fill` (0..1) reveals only that fraction of columns left-to-right (the rest
 * is a faint ghost) — used to draw partial Earths in the "how many Earths"
 * strip.
 */

const SPRITE = [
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

const GRID = 16;

const COLORS = {
  ocean: ["#2f6fed", "#3b82f6"],
  land: ["#22c55e", "#4ade80"],
  depletedOcean: ["#3f3f49", "#4b4b57"],
  depletedLand: ["#57534e", "#6b6259"],
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Pixel {
  x: number;
  y: number;
  land: boolean;
}

const PIXELS: Pixel[] = SPRITE.flatMap((row, y) =>
  row.split("").flatMap((ch, x) => (ch === "." ? [] : [{ x, y, land: ch === "L" }]))
);

interface PixelEarthProps {
  /** 0..1 — fraction of the planet greyed out from the bottom. */
  depletion?: number;
  /** 0..1 — fraction of the planet revealed left-to-right. */
  fill?: number;
  /** Size of one pixel in CSS px. */
  px?: number;
  /** Seed for the depletion jitter, keep stable per rendered Earth. */
  seed?: number;
  label?: string;
}

export default function PixelEarth({
  depletion = 0,
  fill = 1,
  px = 10,
  seed = 1,
  label,
}: PixelEarthProps) {
  const rand = mulberry32(seed);
  // Deplete bottom-up: sort by row (bottom first) with jitter inside rows.
  const order = PIXELS.map((p, i) => ({ i, key: -p.y + rand() * 0.9 })).sort(
    (a, b) => a.key - b.key
  );
  const depletedCount = Math.round(depletion * PIXELS.length);
  const depleted = new Set(order.slice(0, depletedCount).map((o) => o.i));
  const fillCols = fill * GRID;

  return (
    <div
      role="img"
      aria-label={label}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${GRID}, ${px}px)`,
        gridTemplateRows: `repeat(${GRID}, ${px}px)`,
        imageRendering: "pixelated",
      }}
    >
      {SPRITE.flatMap((row, y) =>
        row.split("").map((ch, x) => {
          if (ch === ".") return <div key={`${x}-${y}`} />;
          const idx = PIXELS.findIndex((p) => p.x === x && p.y === y);
          const isDepleted = depleted.has(idx);
          const ghosted = x >= fillCols;
          const shadeToggle = (x * 7 + y * 13) % 3 === 0 ? 1 : 0;
          const palette = isDepleted
            ? ch === "L"
              ? COLORS.depletedLand
              : COLORS.depletedOcean
            : ch === "L"
              ? COLORS.land
              : COLORS.ocean;
          return (
            <div
              key={`${x}-${y}`}
              style={{
                backgroundColor: palette[shadeToggle],
                opacity: ghosted ? 0.12 : 1,
                transition: "background-color 0.5s ease, opacity 0.5s ease",
              }}
            />
          );
        })
      )}
    </div>
  );
}

/** A row of pixel Earths visualising "how many Earths we'd need". */
export function EarthsRow({ earths, px = 4 }: { earths: number; px?: number }) {
  const whole = Math.floor(earths);
  const partial = earths - whole;
  const count = whole + (partial > 0.01 ? 1 : 0);
  return (
    <div className="flex items-center gap-2" aria-label={`${earths.toFixed(2)} Earths`}>
      {Array.from({ length: count }, (_, i) => (
        <PixelEarth
          key={i}
          px={px}
          seed={100 + i}
          fill={i < whole ? 1 : partial}
        />
      ))}
    </div>
  );
}
