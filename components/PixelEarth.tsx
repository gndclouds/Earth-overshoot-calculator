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

import { GRID, SPRITE, depletedSet, pixelColor } from "@/lib/sprite";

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
  const depleted = depletedSet(depletion, seed);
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
          const color = pixelColor(x, y, depleted);
          if (color === null) return <div key={`${x}-${y}`} />;
          return (
            <div
              key={`${x}-${y}`}
              style={{
                backgroundColor: color,
                opacity: x >= fillCols ? 0.12 : 1,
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
        <PixelEarth key={i} px={px} seed={100 + i} fill={i < whole ? 1 : partial} />
      ))}
    </div>
  );
}
