/**
 * Business-day arithmetic with weekend rules + a small fixed holiday pack.
 * Agents routinely miscount SLAs across holidays and non-Sat/Sun weekends.
 */

export type CountryCode = "US" | "GB" | "DE" | "CA" | "AU";

type Ymd = { y: number; m: number; d: number };

function parseYmd(s: string): Ymd {
  const [y, m, d] = s.split("-").map(Number);
  return { y, m, d };
}

function formatYmd({ y, m, d }: Ymd): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function toUtcDate({ y, m, d }: Ymd): Date {
  return new Date(Date.UTC(y, m - 1, d));
}

function fromUtcDate(date: Date): Ymd {
  return {
    y: date.getUTCFullYear(),
    m: date.getUTCMonth() + 1,
    d: date.getUTCDate(),
  };
}

function addDays(ymd: Ymd, n: number): Ymd {
  const d = toUtcDate(ymd);
  d.setUTCDate(d.getUTCDate() + n);
  return fromUtcDate(d);
}

/** Fixed + observed common holidays (not a full gov calendar - good enough for SLA tools). */
function holidaySet(country: CountryCode, year: number): Set<string> {
  const set = new Set<string>();
  const add = (m: number, d: number) => set.add(formatYmd({ y: year, m, d }));

  // New Year
  add(1, 1);
  // Christmas
  add(12, 25);

  if (country === "US" || country === "CA") {
    add(7, 4); // Independence (US) / Canada Day-ish proxy for CA below
    if (country === "CA") {
      set.delete(formatYmd({ y: year, m: 7, d: 4 }));
      add(7, 1);
    }
    // Thanksgiving US: 4th Thu Nov
    if (country === "US") {
      const nov1 = toUtcDate({ y: year, m: 11, d: 1 });
      const dow = nov1.getUTCDay();
      const firstThu = 1 + ((4 - dow + 7) % 7);
      add(11, firstThu + 21);
      // Memorial Day: last Mon May
      const may31 = toUtcDate({ y: year, m: 5, d: 31 });
      const md = may31.getUTCDay();
      add(5, 31 - ((md + 6) % 7));
      // Labor Day: 1st Mon Sep
      const sep1 = toUtcDate({ y: year, m: 9, d: 1 });
      const sd = sep1.getUTCDay();
      add(9, 1 + ((1 - sd + 7) % 7));
    }
  }

  if (country === "GB" || country === "AU") {
    add(12, 26); // Boxing Day
  }

  if (country === "DE") {
    add(10, 3); // German Unity Day
    add(5, 1); // Labour Day
  }

  if (country === "AU") {
    add(1, 26); // Australia Day
  }

  return set;
}

function isWeekend(ymd: Ymd): boolean {
  const dow = toUtcDate(ymd).getUTCDay();
  return dow === 0 || dow === 6;
}

export type BusinessDaysResult = {
  date?: string;
  count?: number;
  skipped: Array<{ date: string; reason: "weekend" | "holiday" | "extra" }>;
  country: CountryCode;
};

export function addBusinessDays(
  start: string,
  n: number,
  country: CountryCode,
  extraHolidays: string[] = [],
): BusinessDaysResult {
  const extras = new Set(extraHolidays);
  const skipped: BusinessDaysResult["skipped"] = [];
  let cur = parseYmd(start);
  const step = n >= 0 ? 1 : -1;
  let remaining = Math.abs(n);

  // If start is not a business day and we're adding, we still count from start date
  // by moving only on business days after leaving start when n !== 0.
  while (remaining > 0) {
    cur = addDays(cur, step);
    const key = formatYmd(cur);
    const holidays = holidaySet(country, cur.y);
    if (isWeekend(cur)) {
      skipped.push({ date: key, reason: "weekend" });
      continue;
    }
    if (extras.has(key)) {
      skipped.push({ date: key, reason: "extra" });
      continue;
    }
    if (holidays.has(key)) {
      skipped.push({ date: key, reason: "holiday" });
      continue;
    }
    remaining -= 1;
  }

  return { date: formatYmd(cur), skipped, country };
}

export function countBusinessDays(
  start: string,
  end: string,
  country: CountryCode,
  extraHolidays: string[] = [],
): BusinessDaysResult {
  const extras = new Set(extraHolidays);
  const skipped: BusinessDaysResult["skipped"] = [];
  let a = parseYmd(start);
  const b = parseYmd(end);
  const step = toUtcDate(a) <= toUtcDate(b) ? 1 : -1;
  let count = 0;

  // Exclusive of start, inclusive of end (common SLA "within N business days" style).
  while (formatYmd(a) !== formatYmd(b)) {
    a = addDays(a, step);
    const key = formatYmd(a);
    const holidays = holidaySet(country, a.y);
    if (isWeekend(a)) {
      skipped.push({ date: key, reason: "weekend" });
      continue;
    }
    if (extras.has(key)) {
      skipped.push({ date: key, reason: "extra" });
      continue;
    }
    if (holidays.has(key)) {
      skipped.push({ date: key, reason: "holiday" });
      continue;
    }
    count += 1;
  }

  return { count: step < 0 ? -count : count, skipped, country };
}
