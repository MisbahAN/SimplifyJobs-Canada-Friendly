import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic"; // ensure fresh data every request

function parseRange(range: string | null): Date {
  const now = new Date();
  if (!range) return new Date(0); // default: no cutoff (everything)

  switch (range) {
    case "24h":
      return new Date(now.getTime() - 24 * 60 * 60 * 1000);
    case "3d":
      return new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    case "7d":
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case "30d":
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    default:
      return new Date(0);
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const loc = searchParams.get("loc"); // "CA" | "US_SPONSOR"
    const range = searchParams.get("range"); // "24h" | "3d" | "7d" | "30d"

    const cutoff = parseRange(range);

    const db = await getDb();
    const jobs = db.collection("jobs");

    const query: any = {
      posted_at: { $gte: cutoff.toISOString() },
    };

    if (loc === "CA") {
      query.country = "CA";
    } else if (loc === "US_SPONSOR") {
      query.country = "US";
      query["flags.no_sponsorship"] = false;
      query["flags.us_citizenship"] = false;
    }

    const docs = await jobs
      .find(query, { projection: { _id: 0 } }) // don't return _id
      .sort({ posted_at: -1 })
      .toArray();

    return NextResponse.json({ ok: true, count: docs.length, jobs: docs });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}