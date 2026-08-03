import { ImageResponse } from "next/og";
import { GRID, SPRITE, depletedSet, pixelColor } from "@/lib/sprite";
import { CURRENT_YEAR, formatOvershootDate, getOvershoot } from "@/lib/overshoot";

export const alt = "Earth Overshoot Calculator — pixel Earths for your birth year vs today";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PX = 30; // 16 * 30 = 480px planet

function OgEarth({ depletion, seed }: { depletion: number; seed: number }) {
  const depleted = depletedSet(depletion, seed);
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {SPRITE.map((row, y) => (
        <div key={y} style={{ display: "flex" }}>
          {row.split("").map((_, x) => (
            <div
              key={x}
              style={{
                width: PX,
                height: PX,
                backgroundColor: pixelColor(x, y, depleted) ?? "transparent",
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Image() {
  const now = getOvershoot(CURRENT_YEAR)!;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#070810",
          padding: "60px 80px",
          fontFamily: "monospace",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 560 }}>
          <div style={{ display: "flex", fontSize: 52, color: "#ffffff", lineHeight: 1.2 }}>
            Earth Overshoot Calculator
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 28,
              color: "#9ca3af",
              lineHeight: 1.5,
            }}
          >
            How far has Earth Overshoot Day moved in your lifetime?
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 30,
              color: "#fbbf24",
            }}
          >
            {CURRENT_YEAR}: {formatOvershootDate(now)} · {now.earthsNeeded.toFixed(2)} Earths
          </div>
        </div>
        <OgEarth depletion={now.overshootFraction} seed={CURRENT_YEAR} />
      </div>
    ),
    { ...size }
  );
}
