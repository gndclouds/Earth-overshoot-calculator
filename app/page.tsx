"use client";

import { useMemo, useState } from "react";
import PixelEarth, { EarthsRow } from "@/components/PixelEarth";
import {
  CURRENT_YEAR,
  FIRST_OVERSHOOT_YEAR,
  MAX_PROJECTION_YEAR,
  MIN_BIRTH_YEAR,
  OvershootDay,
  formatOvershootDate,
  getOvershoot,
  projectOvershoot,
} from "@/lib/overshoot";

function EarthCard({
  heading,
  sub,
  entry,
  seed,
  projected = false,
}: {
  heading: string;
  sub?: string;
  entry: OvershootDay | null;
  seed: number;
  projected?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center gap-4 rounded-lg border bg-white/[0.03] p-6 ${
        projected ? "border-dashed border-amber-400/40" : "border-white/10"
      }`}
    >
      <div className="text-center">
        <div className="text-sm uppercase tracking-widest text-gray-400">{heading}</div>
        {sub && <div className="mt-1 text-xs text-gray-500">{sub}</div>}
      </div>

      <PixelEarth
        depletion={entry ? entry.overshootFraction : 0}
        px={11}
        seed={seed}
        label={
          entry
            ? `Earth with ${(entry.overshootFraction * 100).toFixed(0)}% of the year in overshoot`
            : "A whole, healthy Earth"
        }
      />

      {entry ? (
        <>
          <div className="text-center">
            <div className="text-xs text-gray-500">
              {projected ? "projected overshoot day" : "Earth Overshoot Day"}
            </div>
            <div className="text-2xl text-white">
              {!entry.official && <span title="approximate">~</span>}
              {formatOvershootDate(entry)}
            </div>
            <div className="mt-1 text-xs text-gray-400">
              Earth&rsquo;s yearly budget ran out after {entry.dayOfYear} of {entry.daysInYear}{" "}
              days
            </div>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <EarthsRow earths={entry.earthsNeeded} px={5} />
            <div className="text-xs text-gray-400">
              {entry.earthsNeeded.toFixed(2)} Earths needed
            </div>
          </div>
        </>
      ) : (
        <div className="text-center">
          <div className="text-2xl text-emerald-300">No overshoot</div>
          <div className="mt-1 max-w-[220px] text-xs text-gray-400">
            Humanity&rsquo;s demand still fit within Earth&rsquo;s annual budget back then
          </div>
          <div className="mt-3 text-xs text-gray-400">&le; 1.00 Earths needed</div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [birthday, setBirthday] = useState("1990-06-15");
  const [showProjection, setShowProjection] = useState(false);
  const [projectionYear, setProjectionYear] = useState(2050);

  const birthYear = useMemo(() => {
    const y = Number(birthday.slice(0, 4));
    return Number.isFinite(y) && birthday.length >= 8 ? y : null;
  }, [birthday]);

  const validYear =
    birthYear !== null && birthYear >= MIN_BIRTH_YEAR && birthYear <= CURRENT_YEAR;

  const birthEntry = validYear ? getOvershoot(birthYear) : null;
  const nowEntry = getOvershoot(CURRENT_YEAR)!;
  const projEntry = useMemo(() => projectOvershoot(projectionYear), [projectionYear]);

  const daysEarlier =
    birthEntry !== null ? birthEntry.dayOfYear - nowEntry.dayOfYear : null;

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center gap-10 px-4 py-14">
      <header className="text-center">
        <h1 className="text-2xl leading-relaxed text-white sm:text-3xl">
          🌍 Earth Overshoot Calculator
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-gray-400">
          Earth Overshoot Day marks the date each year when humanity has used up
          everything the planet can regenerate in twelve months. Enter your
          birthday to see how far it has moved in your lifetime.
        </p>
      </header>

      <label className="flex flex-col items-center gap-2">
        <span className="text-xs uppercase tracking-widest text-gray-400">
          Your birthday
        </span>
        <input
          type="date"
          value={birthday}
          min={`${MIN_BIRTH_YEAR}-01-01`}
          max={`${CURRENT_YEAR}-12-31`}
          onChange={(e) => setBirthday(e.target.value)}
          className="rounded-md border border-white/15 bg-white/[0.05] px-4 py-2 text-white outline-none focus:border-emerald-400/60"
        />
      </label>

      {validYear ? (
        <>
          <div className="grid w-full gap-6 sm:grid-cols-2">
            <EarthCard
              heading={`When you were born · ${birthYear}`}
              entry={birthEntry}
              seed={birthYear ?? 1}
            />
            <EarthCard heading={`Today · ${CURRENT_YEAR}`} entry={nowEntry} seed={CURRENT_YEAR} />
          </div>

          <div className="max-w-xl text-center text-sm leading-relaxed text-gray-300">
            {birthEntry === null ? (
              <>
                When you were born, humanity still lived within Earth&rsquo;s
                annual budget. The world first tipped into overshoot around{" "}
                {FIRST_OVERSHOOT_YEAR} — today, overshoot day arrives on{" "}
                <span className="text-white">{formatOvershootDate(nowEntry)}</span>, and
                we&rsquo;d need{" "}
                <span className="text-white">{nowEntry.earthsNeeded.toFixed(2)} Earths</span> to
                keep up.
              </>
            ) : daysEarlier !== null && daysEarlier > 0 ? (
              <>
                Since {birthYear}, Earth Overshoot Day has moved{" "}
                <span className="text-amber-300">{daysEarlier} days earlier</span> — from{" "}
                {!birthEntry.official && "~"}
                {formatOvershootDate(birthEntry)} to{" "}
                <span className="text-white">{formatOvershootDate(nowEntry)}</span>.
              </>
            ) : (
              <>
                Earth Overshoot Day has barely moved since {birthYear}: from{" "}
                {birthEntry && !birthEntry.official && "~"}
                {birthEntry && formatOvershootDate(birthEntry)} to{" "}
                <span className="text-white">{formatOvershootDate(nowEntry)}</span>.
              </>
            )}
          </div>
        </>
      ) : (
        <p className="text-sm text-gray-500">
          Enter a birthday between {MIN_BIRTH_YEAR} and {CURRENT_YEAR}.
        </p>
      )}

      <section className="flex w-full flex-col items-center gap-6">
        <button
          onClick={() => setShowProjection((v) => !v)}
          className="rounded-md border border-amber-400/40 px-4 py-2 text-sm text-amber-200 transition hover:bg-amber-400/10"
        >
          {showProjection ? "Hide projected mode" : "Show projected mode →"}
        </button>

        {showProjection && (
          <div className="flex w-full flex-col items-center gap-5">
            <label className="flex flex-col items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-gray-400">
                Project to year: <span className="text-amber-200">{projectionYear}</span>
              </span>
              <input
                type="range"
                min={CURRENT_YEAR + 1}
                max={MAX_PROJECTION_YEAR}
                value={projectionYear}
                onChange={(e) => setProjectionYear(Number(e.target.value))}
                className="w-64 accent-amber-400"
              />
            </label>
            <div className="w-full max-w-sm">
              <EarthCard
                heading={`Projected · ${projectionYear}`}
                sub="naive linear trend since 2010 — not an official forecast"
                entry={projEntry}
                seed={projectionYear}
                projected
              />
            </div>
          </div>
        )}
      </section>

      <footer className="max-w-xl border-t border-white/10 pt-6 text-center text-xs leading-relaxed text-gray-500">
        Data:{" "}
        <a
          className="underline hover:text-gray-300"
          href="https://overshoot.footprintnetwork.org/newsroom/past-earth-overshoot-days/"
        >
          Global Footprint Network — Past Earth Overshoot Days
        </a>{" "}
        (National Footprint &amp; Biocapacity Accounts, 2025 edition) and the{" "}
        <a
          className="underline hover:text-gray-300"
          href="https://footprintnetwork.org/2026/06/05/announcement-earth-overshoot-day-2026-falls-on-july-30/"
        >
          official 2026 announcement
        </a>
        . Dates marked &ldquo;~&rdquo; are interpolated between officially published
        years. GFN recalculates all past dates annually as its accounts improve, so
        dates are only comparable within one edition.
      </footer>
    </main>
  );
}
