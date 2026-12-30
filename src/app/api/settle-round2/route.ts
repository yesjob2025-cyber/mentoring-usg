import { NextResponse } from "next/server";
import { all } from "@/lib/data";
import { answerCountsAsOf } from "@/lib/settlements";
import type { Mentor, SettlementConfirmation } from "@/lib/types";

// 오늘까지 누적 Q&A 강사료 - 1차 지급분 차감한 2차 지급 리스트 (읽기 전용)
//  /api/settle-round2?secret=<SEED_SECRET>
//  &asof=2026-12-30  기준일(기본 오늘까지)  &rate=5000  건당 단가
const COMMON = "01085536027";
const digits = (s?: string) => (s || "").replace(/[^0-9]/g, "");

export async function GET(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get("secret");
  if (!process.env.SEED_SECRET || secret !== process.env.SEED_SECRET) {
    return NextResponse.json({ error: "unauthorized (SEED_SECRET 필요)" }, { status: 401 });
  }
  const asOf = (url.searchParams.get("asof") || "2026-12-30").trim();
  const rate = Number(url.searchParams.get("rate") || "5000") || 5000;

  const [counts, mentors, settlements] = await Promise.all([
    answerCountsAsOf(asOf), // Map<mentorId,{count,lastAt}>
    all<Mentor>("mentors"),
    all<SettlementConfirmation>("settlements"), // 1차 지급 내역
  ]);
  const mentorById = new Map(mentors.map((m) => [m.id, m]));

  // 1차 지급액: 전화번호/이름 기준으로 매핑
  const paidByPhone = new Map<string, number>();
  const paidByName = new Map<string, number>();
  for (const s of settlements) {
    const amt = s.payAmount ?? 0;
    if (digits(s.phone)) paidByPhone.set(digits(s.phone), (paidByPhone.get(digits(s.phone)) ?? 0) + amt);
    paidByName.set(s.mentorName, (paidByName.get(s.mentorName) ?? 0) + amt);
  }

  const rows = [...counts.entries()]
    .map(([mentorId, { count }]) => {
      const m = mentorById.get(mentorId);
      const phoneRaw = digits(m?.kakaoPhone);
      const approved = Boolean(phoneRaw) && phoneRaw !== COMMON;
      const totalDue = count * rate; // 누적 전체 강사료
      const alreadyPaid = paidByPhone.get(phoneRaw) ?? paidByName.get(m?.name ?? "") ?? 0;
      const round2 = Math.max(0, totalDue - alreadyPaid); // 2차 지급액
      return {
        mentor: m?.name ?? mentorId,
        company: m?.company ?? "",
        phone: approved ? m!.kakaoPhone! : "(미승인)",
        approved,
        cumulativeCount: count, // 오늘까지 누적 답변
        totalDue, // 누적 강사료 전체
        alreadyPaid, // 1차 지급분
        round2Due: round2, // 이번(2차) 지급액
      };
    })
    .sort((a, b) => b.round2Due - a.round2Due || b.cumulativeCount - a.cumulativeCount);

  const payable = rows.filter((r) => r.round2Due > 0);
  const sum = (arr: typeof rows, k: "totalDue" | "alreadyPaid" | "round2Due") =>
    arr.reduce((s, r) => s + r[k], 0);

  return NextResponse.json({
    asOf,
    rate,
    mentorsWithAnswers: rows.length,
    mentorsToPay: payable.length, // 2차 지급 대상(차감 후 잔액>0)
    totalCumulativeAnswers: rows.reduce((s, r) => s + r.cumulativeCount, 0),
    totalDueAll: sum(rows, "totalDue"), // 누적 전체 강사료
    alreadyPaidAll: sum(rows, "alreadyPaid"), // 1차 지급 합계
    round2DueAll: sum(rows, "round2Due"), // 2차 지급 합계
    rows,
  });
}
