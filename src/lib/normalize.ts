import crypto from "crypto";
import { RawJobRow } from "./parse";

export type NormalizedJob = {
  _id: string; // sha1(company|role|apply_url)
  company: string;
  role: string;
  apply_url: string | null;
  location_raw: string;
  flags: {
    no_sponsorship: boolean;
    us_citizenship: boolean;
    closed: boolean;
    faang: boolean;
    advanced_degree: boolean;
  };
  country: "CA" | "US" | "OTHER";
  posted_age_text: string; // original age like "3d"
  posted_at: string; // ISO date string
  first_seen_at: string; // set when inserted
  last_seen_at: string; // updated every sync
  category: string; // from RawJobRow
  source: "pitt-simplify-se";
};

/**
 * Create a deterministic ID for each job.
 */
function makeId(company: string, role: string, apply_url: string | null) {
  const base = `${company}|${role}|${apply_url || ""}`;
  return crypto.createHash("sha1").update(base).digest("hex");
}

/**
 * Parse emoji flags from role string.
 */
function extractFlags(role: string) {
  return {
    no_sponsorship: role.includes("🛂"),
    us_citizenship: role.includes("🇺🇸"),
    closed: role.includes("🔒"),
    faang: role.includes("🔥"),
    advanced_degree: role.includes("🎓"),
  };
}

/**
 * Infer country from raw location string.
 */
function inferCountry(location: string): "CA" | "US" | "OTHER" {
  const loc = location.trim().toLowerCase();

  // 1) Explicit remote tags first
  if (/\bremote\s*\(\s*canada\s*\)/i.test(location)) return "CA";
  if (/\bremote\s*\(\s*us|usa|united\s*states\s*\)/i.test(location)) return "US";

  // 2) Explicit country words
  if (/\bcanada\b/i.test(location) || /\bcanadian\b/i.test(location)) return "CA";
  if (/\b(united\s*states|usa|u\.s\.a?\.?)\b/i.test(location)) return "US";

  // 3) Province / State abbreviation tokens (match as trailing tokens like ", ON", " BC",
  //    or separators "/", "-" and end of string). Avoid substring matches like "Reston".
  const caProvAbbr = ["AB","BC","MB","NB","NL","NS","NT","NU","ON","PE","QC","SK","YT"];
  const usStateAbbr = [
    "AL","AK","AZ","AR","CA","CO","CT","DC","DE","FL","GA","HI","IA","ID","IL","IN","KS","KY","LA",
    "MA","MD","ME","MI","MN","MO","MS","MT","NC","ND","NE","NH","NJ","NM","NV","NY","OH","OK","OR",
    "PA","RI","SC","SD","TN","TX","UT","VA","VT","WA","WI","WV"
  ];

  // build boundary-aware regex for ", XX" or " XX" at end or before delimiter
  const mkTokenRegex = (codes: string[]) =>
    new RegExp(String.raw`(?:,|\s|\/|-|\()(?:${codes.join("|")})(?=(?:\s|,|\/|-|\)|$))`, "i");

  const caAbbrRe = mkTokenRegex(caProvAbbr);
  const usAbbrRe = mkTokenRegex(usStateAbbr);

  if (caAbbrRe.test(location)) return "CA";
  if (usAbbrRe.test(location)) return "US";

  // 4) Common city heuristics (optional but helpful)
  const caCities = /\b(toronto|vancouver|montreal|ottawa|calgary|edmonton|waterloo|victoria|winnipeg|halifax)\b/i;
  const usCities = /\b(new york|san francisco|seattle|los angeles|austin|boston|chicago|atlanta|dallas|denver|miami|houston|palo alto|menlo park|redmond)\b/i;

  if (caCities.test(location)) return "CA";
  if (usCities.test(location)) return "US";

  // 5) Remote (no hint) or international → OTHER
  return "OTHER";
}

/**
 * Convert posted_age_text (e.g. "3d") into an ISO timestamp.
 */
function derivePostedAt(posted_age_text: string, now: Date): string {
  const match = posted_age_text.match(/(\d+)([dh])/);
  if (!match) return now.toISOString();

  const value = parseInt(match[1], 10);
  const unit = match[2];

  const postedAt = new Date(now);
  if (unit === "d") {
    postedAt.setUTCDate(now.getUTCDate() - value);
  } else if (unit === "h") {
    postedAt.setUTCHours(now.getUTCHours() - value);
  }
  return postedAt.toISOString();
}

/**
 * Normalize a raw row into a Mongo-ready job document.
 */
export function normalizeRow(row: RawJobRow, now: Date): NormalizedJob {
  const _id = makeId(row.company, row.role, row.apply_url);
  const flags = extractFlags(row.role);
  const country = inferCountry(row.location_raw);
  const posted_at = derivePostedAt(row.posted_age_text, now);

  return {
    _id,
    company: row.company,
    role: row.role,
    apply_url: row.apply_url,
    location_raw: row.location_raw,
    flags,
    country,
    posted_age_text: row.posted_age_text,
    posted_at,
    first_seen_at: now.toISOString(), // will be overridden on update if exists
    last_seen_at: now.toISOString(),
    category: row.category,
    source: "pitt-simplify-se",
  };
}