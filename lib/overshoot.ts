/**
 * Earth Overshoot Day data.
 *
 * Source: Global Footprint Network — "Past Earth Overshoot Days"
 * (https://overshoot.footprintnetwork.org/newsroom/past-earth-overshoot-days/),
 * as recalculated with the National Footprint & Biocapacity Accounts 2025
 * edition, plus the official 2026 announcement (July 30, 2026 — see
 * https://footprintnetwork.org/2026/06/05/announcement-earth-overshoot-day-2026-falls-on-july-30/).
 *
 * GFN recalculates ALL past dates every year when the accounts are updated,
 * so only same-edition dates are comparable. The years listed in ANCHORS
 * below are taken directly from GFN publications; every other year is
 * linearly interpolated between anchors and flagged `official: false`
 * (shown with "~" in the UI). Replace ANCHORS with the full table from the
 * GFN site to make every year exact.
 */

export interface OvershootDay {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  dayOfYear: number;
  daysInYear: number;
  /** How many Earths humanity's demand required that year (daysInYear / dayOfYear). */
  earthsNeeded: number;
  /** Fraction of the year lived beyond the planet's annual budget (0..1). */
  overshootFraction: number;
  /** True if the date comes straight from a GFN publication; false if interpolated. */
  official: boolean;
}

/** [year, month, day] — dates published by Global Footprint Network. */
const ANCHORS: Array<[number, number, number]> = [
  [1971, 12, 29],
  [1975, 11, 27],
  [1980, 11, 23],
  [1985, 11, 7],
  [1990, 10, 16],
  [1995, 10, 9],
  [2000, 9, 16],
  [2005, 9, 1],
  [2010, 8, 8],
  [2020, 8, 9],
  [2023, 7, 25],
  [2024, 8, 1],
  [2025, 7, 24],
  [2026, 7, 30],
];

export const FIRST_OVERSHOOT_YEAR = ANCHORS[0][0];
export const CURRENT_YEAR = ANCHORS[ANCHORS.length - 1][0];
export const MIN_BIRTH_YEAR = 1930;
export const MAX_PROJECTION_YEAR = 2060;

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

function toDayOfYear(year: number, month: number, day: number): number {
  let doy = day;
  for (let m = 0; m < month - 1; m++) {
    doy += MONTH_DAYS[m];
    if (m === 1 && isLeapYear(year)) doy += 1;
  }
  return doy;
}

function fromDayOfYear(year: number, dayOfYear: number): { month: number; day: number } {
  let remaining = dayOfYear;
  for (let m = 0; m < 12; m++) {
    const len = MONTH_DAYS[m] + (m === 1 && isLeapYear(year) ? 1 : 0);
    if (remaining <= len) return { month: m + 1, day: remaining };
    remaining -= len;
  }
  return { month: 12, day: 31 };
}

function makeEntry(year: number, dayOfYear: number, official: boolean): OvershootDay {
  const total = daysInYear(year);
  const doy = Math.min(Math.max(Math.round(dayOfYear), 1), total);
  const { month, day } = fromDayOfYear(year, doy);
  return {
    year,
    month,
    day,
    dayOfYear: doy,
    daysInYear: total,
    earthsNeeded: total / doy,
    overshootFraction: 1 - doy / total,
    official,
  };
}

/** Full 1971..CURRENT_YEAR table: anchors exact, other years interpolated. */
const TABLE: Map<number, OvershootDay> = (() => {
  const map = new Map<number, OvershootDay>();
  for (let i = 0; i < ANCHORS.length; i++) {
    const [year, month, day] = ANCHORS[i];
    map.set(year, makeEntry(year, toDayOfYear(year, month, day), true));
    if (i + 1 < ANCHORS.length) {
      const [nextYear, nm, nd] = ANCHORS[i + 1];
      const startDoy = toDayOfYear(year, month, day);
      const endDoy = toDayOfYear(nextYear, nm, nd);
      const span = nextYear - year;
      for (let y = year + 1; y < nextYear; y++) {
        const t = (y - year) / span;
        map.set(y, makeEntry(y, startDoy + (endDoy - startDoy) * t, false));
      }
    }
  }
  return map;
})();

/**
 * Overshoot data for a given year. Returns null for years before 1971 —
 * per GFN, humanity's demand still fit within Earth's annual budget then.
 */
export function getOvershoot(year: number): OvershootDay | null {
  if (year < FIRST_OVERSHOOT_YEAR) return null;
  return TABLE.get(Math.min(year, CURRENT_YEAR)) ?? null;
}

/**
 * Naive linear projection for a future year, from a least-squares fit of the
 * day-of-year across 2010..CURRENT_YEAR. NOT an official forecast — the real
 * curve has plateaued in recent years, and GFN publishes no projections.
 */
export function projectOvershoot(year: number): OvershootDay {
  const points = ANCHORS.filter(([y]) => y >= 2010).map(([y, m, d]) => ({
    x: y,
    y: toDayOfYear(y, m, d),
  }));
  const n = points.length;
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  const slope =
    points.reduce((s, p) => s + (p.x - meanX) * (p.y - meanY), 0) /
    points.reduce((s, p) => s + (p.x - meanX) ** 2, 0);
  const intercept = meanY - slope * meanX;
  return makeEntry(year, slope * year + intercept, false);
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function formatOvershootDate(entry: OvershootDay): string {
  return `${MONTH_NAMES[entry.month - 1]} ${entry.day}`;
}
