import type { Metadata } from "next";
import { getSurvey } from "@/lib/surveys";
import { SurveyForm } from "./survey-form";

export const metadata: Metadata = { title: "2026 멘토 설문", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SurveyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const s = await getSurvey(token);

  if (!s) {
    return (
      <div className="container-page max-w-lg py-16">
        <div className="card p-8 text-center">
          <p className="text-lg font-extrabold">유효하지 않은 링크입니다</p>
          <p className="mt-2 text-sm text-ink-soft">링크를 다시 확인해 주세요. 문의: 010-8553-6027</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page max-w-lg py-14">
      <div className="card overflow-hidden">
        <div className="bg-ink px-6 py-8 text-cream-50">
          <p className="text-sm font-semibold text-brand-300">부울경 연합 현직자 멘토링</p>
          <h1 className="mt-2 text-2xl font-black">2026년 운영 설문</h1>
          <p className="mt-1 text-cream-200/80">{s.mentorName} 멘토님, 한 해 동안 감사했습니다 🙏</p>
        </div>
        <div className="p-6">
          <p className="text-sm leading-relaxed text-ink-soft">
            올해는 첫 시범 운영이라 부족한 점이 많았습니다. 멘토님의 솔직한 의견이 내년 운영을
            더 좋게 만드는 데 큰 힘이 됩니다. 1분이면 충분합니다.
          </p>
          <div className="mt-6">
            <SurveyForm
              token={s.token}
              submitted={Boolean(s.submittedAt)}
              initial={{ rating: s.rating, good: s.good, improve: s.improve, nextYear: s.nextYear, comment: s.comment }}
            />
          </div>
          <p className="mt-6 text-center text-xs text-ink-muted">문의: 010-8553-6027</p>
        </div>
      </div>
    </div>
  );
}
