import * as cheerio from "cheerio";
import { marked } from "marked";

// Fetch the FULL raw markdown (not the truncated rendered HTML)
const RAW_README_URL =
  "https://raw.githubusercontent.com/SimplifyJobs/Summer2026-Internships/dev/README.md";

export type CategoryName =
  | "Software Engineering"
  | "Product Management"
  | "Data Science, AI & Machine Learning"
  | "Quantitative Finance"
  | "Hardware Engineering"
  | "Other";

export type RawJobRow = {
  category: CategoryName;
  company: string;
  role: string;
  location_raw: string;
  apply_url: string | null;
  posted_age_text: string; // e.g. "0d", "3d"
};

type CategorySelector = {
  name: CategoryName;
  matchers: string[];
};

const CATEGORIES: CategorySelector[] = [
  { name: "Software Engineering", matchers: ["💻", "software engineering"] },
  { name: "Product Management", matchers: ["📱", "product management"] },
  {
    name: "Data Science, AI & Machine Learning",
    matchers: ["🤖", "data science", "machine learning", "ai"],
  },
  { name: "Quantitative Finance", matchers: ["📈", "quantitative finance", "quant"] },
  { name: "Hardware Engineering", matchers: ["🔧", "hardware engineering"] },
  { name: "Other", matchers: ["💼", "other"] },
];

function headingMatches($: cheerio.CheerioAPI, el: cheerio.Element, tokens: string[]) {
  const text = $(el).text().trim().toLowerCase();
  return tokens.some((t) => text.includes(t.toLowerCase()));
}

function findTableAfterHeading($: cheerio.CheerioAPI, headingEl: cheerio.Element) {
  const nextTable = $(headingEl).nextAll("table").first();
  if (nextTable && nextTable.length > 0) return nextTable;
  return null;
}

/**
 * Fetch raw markdown, convert to HTML locally, then parse all category tables.
 */
export async function fetchAndParse(): Promise<RawJobRow[]> {
  // 1) Fetch RAW markdown (full content)
  const res = await fetch(RAW_README_URL, {
    headers: {
      "User-Agent": "SimplifyJobs-Canada-Friendly/1.0",
      Accept: "text/plain",
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to fetch RAW README: ${res.status}`);

  const markdown = await res.text();

  // 2) Convert markdown → HTML locally so we control the whole document
  const html = marked.parse(markdown) as string;
  const $ = cheerio.load(html);

  const allRows: RawJobRow[] = [];

  // 3) For each category, find its heading and the first table after it
  for (const cat of CATEGORIES) {
    const heading = $("h1,h2,h3,h4,h5,h6")
      .filter((_, el) => headingMatches($, el, cat.matchers))
      .first();

    if (!heading || heading.length === 0) {
      continue; // Heading not found (structure may have changed); skip gracefully
    }

    const headingElement = heading.get(0);
    if (!headingElement) continue;
    
    const table = findTableAfterHeading($, headingElement);
    if (!table) continue;

    // 4) Parse table rows
    let lastCompany = "";
    table.find("tbody tr").each((_, row) => {
      const cells = $(row).find("td");
      if (cells.length < 4) return; // expect at least Company, Role, Location, Application (Age may be 5th)

      // The Simplify tables are usually 5 columns, but handle 4+ defensively
      let company = $(cells[0]).text().trim();
      const role = $(cells[1]).text().trim();
      const location_raw = $(cells[2]).text().trim();

      // Application link: prefer <a href>, else plaintext URL
      let apply_url: string | null = null;
      const link = $(cells[3]).find("a").attr("href");
      if (link) {
        apply_url = link.trim();
      } else {
        const txt = $(cells[3]).text().trim();
        apply_url = txt.startsWith("http") ? txt : null;
      }

      // Age column (if present)
      const posted_age_text = cells[4] ? $(cells[4]).text().trim() : "";

      // Handle continuation rows where company is "↳" or empty
      if (!company || company === "↳") {
        company = lastCompany;
      } else {
        lastCompany = company;
      }

      if (company && role) {
        allRows.push({
          category: cat.name,
          company,
          role,
          location_raw,
          apply_url,
          posted_age_text,
        });
      }
    });
  }

  return allRows;
}