import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { fetchAndParse } from "@/lib/parse";
import { normalizeRow } from "@/lib/normalize";

export const dynamic = "force-dynamic"; // ensure Vercel runs fresh each call

export async function GET() {
  try {
    const db = await getDb();
    const jobs = db.collection("jobs");

    const now = new Date();
    const rawRows = await fetchAndParse();

    let inserted = 0;
    let updated = 0;

    for (const row of rawRows) {
      const normalized = normalizeRow(row, now);

      // Try update first
      const result = await jobs.updateOne(
        { _id: normalized._id as any },
        {
          $set: {
            company: normalized.company,
            role: normalized.role,
            apply_url: normalized.apply_url,
            location_raw: normalized.location_raw,
            flags: normalized.flags,
            country: normalized.country,
            posted_age_text: normalized.posted_age_text,
            posted_at: normalized.posted_at,
            last_seen_at: now.toISOString(),
            category: normalized.category,
            source: normalized.source,
          },
          $setOnInsert: { first_seen_at: now.toISOString() },
        },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        inserted++;
      } else if (result.modifiedCount > 0) {
        updated++;
      }
    }

    return NextResponse.json({
      ok: true,
      totalRows: rawRows.length,
      inserted,
      updated,
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}