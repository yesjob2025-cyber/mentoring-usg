"use client";

import { useState, useTransition } from "react";
import { submitSurveyAction } from "@/app/actions/survey";

const NEXT = ["예", "고민 중", "아니오"];

export function SurveyForm({
  token,
  submitted,
  initial,
}: {
  token: string;
  submitted: boolean;
  initial: { rating?: number; good?: string; improve?: string; nextYear?: string; comment?: string };
}) {
  const [done, setDone] = useState(submitted);
  const [rating, setRating] = useState<number>(initial.rating ?? 0);
  const [good, setGood] = useState(initial.good ?? "");
  const [improve, setImprove] = useState(initial.improve ?? "");
  const [nextYear, setNextYear] = useState(initial.nextYear ?? "");
  const [comment, setComment] = useState(initial.comment ?? "");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit() {
    if (!rating) { setErr("전반적 만족도를 선택해 주세요."); return; }
    setErr(null);
    start(async () => {
      const res = await submitSurveyAction({ token, rating, good, improve, nextYear, comment });
      if (res.error) setErr(res.error);
      else setDone(true);
    });
  }

  if (done) {
    return (
      <div className="rounded-xl bg-emerald-50 p-6 text-center">
        <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-emerald-100 text-2xl">🙏</div>
        <p className="mt-2 font-extrabold text-emerald-800">설문 참여 감사합니다!</p>
        <p className="mt-1 text-sm text-emerald-700">소중한 의견은 내년 운영에 꼭 반영하겠습니다. 새해 복 많이 받으세요.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="field-label">1. 전반적인 만족도 <span className="text-red-500">*</span></p>
        <div className="mt-1 flex gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              className={`grid h-11 flex-1 place-items-center rounded-lg text-lg transition ${
                rating >= n ? "bg-brand-400 text-white" : "bg-cream-100 text-ink-muted hover:bg-cream-200"
              }`}
              aria-label={`${n}점`}
            >
              ★
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-ink-muted">{rating ? `${rating}점` : "별을 선택해 주세요 (1~5)"}</p>
      </div>

      <div>
        <label className="field-label">2. 운영하면서 좋았던 점</label>
        <textarea value={good} onChange={(e) => setGood(e.target.value)} rows={2} className="field-input resize-none" placeholder="자유롭게 적어주세요" />
      </div>

      <div>
        <label className="field-label">3. 아쉬웠거나 개선했으면 하는 점</label>
        <textarea value={improve} onChange={(e) => setImprove(e.target.value)} rows={2} className="field-input resize-none" placeholder="솔직한 의견이 큰 도움이 됩니다" />
      </div>

      <div>
        <p className="field-label">4. 내년에도 멘토로 참여하실 의향이 있으신가요?</p>
        <div className="mt-1 flex gap-2">
          {NEXT.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setNextYear(v)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                nextYear === v ? "border-brand-400 bg-brand-50 text-brand-600" : "border-ink-line bg-white text-ink-soft hover:bg-cream-100"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="field-label">5. 운영진에게 한마디 <span className="text-ink-muted">(선택)</span></label>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} className="field-input resize-none" placeholder="응원·제안·건의 무엇이든" />
      </div>

      <button onClick={submit} disabled={pending} className="btn-brand w-full py-3 text-base">
        {pending ? "제출 중…" : "설문 제출하기"}
      </button>
      {err && <p className="text-center text-sm text-red-600">{err}</p>}
    </div>
  );
}
