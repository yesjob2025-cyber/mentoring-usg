import { NextResponse } from "next/server";
import { listSurveys } from "@/lib/surveys";

// 멘토 설문 결과 집계 (읽기 전용)
//  /api/survey-results?secret=<SEED_SECRET>
export async function GET(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get("secret");
  if (!process.env.SEED_SECRET || secret !== process.env.SEED_SECRET) {
    return NextResponse.json({ error: "unauthorized (SEED_SECRET 필요)" }, { status: 401 });
  }
  const rows = await listSurveys();
  const done = rows.filter((r) => r.submittedAt);
  const ratings = done.map((r) => r.rating ?? 0).filter((n) => n > 0);
  const avg = ratings.length ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2)) : 0;
  const nextYear: Record<string, number> = {};
  for (const r of done) if (r.nextYear) nextYear[r.nextYear] = (nextYear[r.nextYear] ?? 0) + 1;

  return NextResponse.json({
    sentCount: rows.length,
    responded: done.length,
    responseRate: rows.length ? Math.round((done.length / rows.length) * 100) : 0,
    avgRating: avg,
    nextYear,
    responses: done
      .sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""))
      .map((r) => ({
        mentor: r.mentorName,
        rating: r.rating,
        good: r.good,
        improve: r.improve,
        nextYear: r.nextYear,
        comment: r.comment,
        at: r.submittedAt,
      })),
  });
}
