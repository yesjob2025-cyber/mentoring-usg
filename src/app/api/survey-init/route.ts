import { NextResponse } from "next/server";
import { sendInviteLms } from "@/lib/messaging";
import { initSurveys, getSurvey } from "@/lib/surveys";

// 멘토 연말 감사 인사 + 설문 링크 발송
//  /api/survey-init?secret=<SEED_SECRET>            → 미리보기(dry-run)
//  /api/survey-init?secret=<SEED_SECRET>&send=1     → 실제 발송
//  &reset=1  설문행 초기화   &force=1  이미 응답한 멘토에게도 재발송   &name=홍길동
const SITE = "https://mentoring-usg.kr";

function buildMsg(name: string, token: string): string {
  return (
    `[부울경 연합 현직자 멘토링] 2026년 감사 인사\n\n` +
    `${name} 멘토님, 한 해 동안 소중한 현직 경험과 조언을 학생들에게 나눠주셔서 진심으로 감사드립니다.\n\n` +
    `올해는 첫 시범 운영이라 미흡하고 부족한 점이 많았습니다. 너그러이 함께해 주셔서 감사드리며, ` +
    `내년에는 더 나은 모습으로 업그레이드해 찾아뵙겠습니다.\n\n` +
    `멘토님의 의견이 큰 도움이 됩니다. 1분이면 끝나는 짧은 설문에 참여해 주시면 내년 운영에 꼭 반영하겠습니다.\n` +
    `· 설문: ${SITE}/survey/${token}\n\n` +
    `따뜻한 연말 보내시고, 새해 복 많이 받으세요. 감사합니다.`
  );
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get("secret");
  if (!process.env.SEED_SECRET || secret !== process.env.SEED_SECRET) {
    return NextResponse.json({ error: "unauthorized (SEED_SECRET 필요)" }, { status: 401 });
  }
  const doSend = url.searchParams.get("send") === "1";
  const reset = url.searchParams.get("reset") === "1";
  const force = url.searchParams.get("force") === "1";
  const nameFilter = (url.searchParams.get("name") || "").trim();

  const init = await initSurveys({ reset, nameFilter: nameFilter || undefined });
  const targets = init.rows.filter((r) => r.token && (force || !r.submitted));

  if (!doSend) {
    return NextResponse.json({
      dryRun: true,
      note: "미리보기입니다. 실제 발송은 &send=1.",
      eligibleMentors: init.eligible,
      alreadySubmitted: init.rows.filter((r) => r.submitted).length,
      willSend: targets.length,
      sampleMessage: buildMsg("홍길동", "SAMPLE_TOKEN"),
      preview: init.rows.slice(0, 20).map((r) => ({ mentor: r.mentorName, phone: r.phone, submitted: r.submitted })),
    });
  }

  let sent = 0;
  const failures: { mentor: string; detail?: string }[] = [];
  for (const r of targets) {
    const s = await getSurvey(r.token!);
    if (!s) continue;
    const res = await sendInviteLms(s.phone, "[부울경 멘토링] 2026년 감사 인사", buildMsg(s.mentorName, s.token));
    if (res.ok) sent += 1;
    else failures.push({ mentor: s.mentorName, detail: res.detail });
  }
  return NextResponse.json({ dryRun: false, candidates: targets.length, sent, failed: failures.length, failures: failures.slice(0, 20) });
}
