const ALPHA3_TO_ALPHA2: Record<string, string> = {
  usa: "US",
  gbr: "GB",
  deu: "DE",
  fra: "FR",
  esp: "ES",
  ita: "IT",
  nld: "NL",
  bel: "BE",
  che: "CH",
  aut: "AT",
  swe: "SE",
  nor: "NO",
  dnk: "DK",
  fin: "FI",
  pol: "PL",
  cze: "CZ",
  rou: "RO",
  hun: "HU",
  grc: "GR",
  prt: "PT",
  irl: "IE",
  can: "CA",
  aus: "AU",
  nzl: "NZ",
  ind: "IN",
  jpn: "JP",
  kor: "KR",
  chn: "CN",
  hkg: "HK",
  twn: "TW",
  sgp: "SG",
  mys: "MY",
  tha: "TH",
  idn: "ID",
  phl: "PH",
  vnm: "VN",
  bra: "BR",
  mex: "MX",
  arg: "AR",
  col: "CO",
  chl: "CL",
  zaf: "ZA",
  egy: "EG",
  nga: "NG",
  ken: "KE",
  mar: "MA",
  dza: "DZ",
  tur: "TR",
  sau: "SA",
  are: "AE",
  isr: "IL",
  rus: "RU",
  ukr: "UA",
  pak: "PK",
  bgd: "BD",
  lka: "LK",
  per: "PE",
  ven: "VE",
};

const displayNames =
  typeof Intl !== "undefined"
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

export function gscCountryLabel(code: string): string {
  const normalized = code.trim().toLowerCase();
  const alpha2 = ALPHA3_TO_ALPHA2[normalized];
  if (alpha2 && displayNames) {
    return displayNames.of(alpha2) ?? code.toUpperCase();
  }
  return code.toUpperCase();
}

export function gscDeviceLabel(key: string): string {
  const lower = key.trim().toLowerCase();
  if (lower === "desktop") return "Desktop";
  if (lower === "mobile") return "Mobile";
  if (lower === "tablet") return "Tablet";
  return key.charAt(0).toUpperCase() + key.slice(1).toLowerCase();
}
