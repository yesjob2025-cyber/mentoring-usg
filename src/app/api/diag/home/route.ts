import { NextResponse } from "next/server";
import { listMentors, featuredMentors } from "@/lib/repo";
import { toPublicMentor } from "@/lib/view";

// 홈 페이지 데이터 경로 재현 — 실제 예외 메시지 노출
//  /api/diag/home?secret=<SEED_SECRET>
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get("secret");
  if (!process.env.SEED_SECRET || secret !== process.env.SEED_SECRET) {
    return NextResponse.json({ error: "unauthorized (SEED_SECRET 필요)" }, { status: 401 });
  }

  const steps: Record<string, string> = {};
  try {
    const mentors = await listMentors();
    steps.listMentors = `ok (${mentors.length})`;
  } catch (e) {
    steps.listMentors = `ERROR: ${(e as Error).message}`;
  }
  try {
    const feat = await featuredMentors(6);
    steps.featuredMentors = `ok (${feat.length})`;
    try {
      const pub = feat.map(toPublicMentor);
      steps.toPublicMentor = `ok (${pub.length})`;
    } catch (e) {
      steps.toPublicMentor = `ERROR: ${(e as Error).message}`;
    }
  } catch (e) {
    steps.featuredMentors = `ERROR: ${(e as Error).message}`;
  }

  return NextResponse.json({ steps });
}
