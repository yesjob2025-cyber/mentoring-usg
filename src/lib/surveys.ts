import { all, one, insert, patch, remove } from "./data";
import { newToken } from "./crypto";
import type { Mentor, SurveyResponse } from "./types";

const COMMON = "01085536027";
const digits = (s?: string) => (s || "").replace(/[^0-9]/g, "");
const isApproved = (m?: Mentor) => Boolean(digits(m?.kakaoPhone)) && digits(m?.kakaoPhone) !== COMMON;

export async function listSurveys(): Promise<SurveyResponse[]> {
  return all<SurveyResponse>("surveys");
}

export async function getSurvey(token: string): Promise<SurveyResponse | undefined> {
  return one<SurveyResponse>("surveys", "token", token);
}

export async function submitSurvey(
  token: string,
  answers: { rating?: number; good?: string; improve?: string; nextYear?: string; comment?: string }
): Promise<{ ok: boolean; error?: string }> {
  const row = await getSurvey(token);
  if (!row) return { ok: false, error: "유효하지 않은 링크입니다." };
  await patch("surveys", "token", token, {
    rating: answers.rating ?? null,
    good: (answers.good ?? "").slice(0, 1000),
    improve: (answers.improve ?? "").slice(0, 1000),
    nextYear: answers.nextYear ?? null,
    comment: (answers.comment ?? "").slice(0, 1000),
    submittedAt: new Date().toISOString(),
  });
  return { ok: true };
}

export interface SurveyInitResult {
  eligible: number;
  withPhone: number;
  rows: { token?: string; mentorId: string; mentorName: string; phone: string; approved: boolean; created: boolean; submitted: boolean }[];
}

/** 활성·승인 멘토마다 설문 토큰 확보(없으면 생성). reset 시 기존 전체 삭제 후 재생성 */
export async function initSurveys(opts: { reset?: boolean; nameFilter?: string }): Promise<SurveyInitResult> {
  const [mentors, existing] = await Promise.all([all<Mentor>("mentors"), all<SurveyResponse>("surveys")]);
  if (opts.reset) {
    for (const r of existing) await remove("surveys", "token", r.token);
    existing.length = 0;
  }
  const byMentor = new Map(existing.map((r) => [r.mentorId, r]));

  const rows: SurveyInitResult["rows"] = [];
  for (const m of mentors) {
    if (!m.active) continue; // 숨김 멘토 제외
    if (!isApproved(m)) continue; // 승인(연락 가능) 멘토만
    if (opts.nameFilter && m.name !== opts.nameFilter) continue;
    const prior = byMentor.get(m.id);
    let token = prior?.token;
    let created = false;
    if (!prior) {
      token = newToken();
      await insert("surveys", {
        token,
        mentorId: m.id,
        mentorName: m.name,
        phone: m.kakaoPhone!,
        createdAt: new Date().toISOString(),
      });
      created = true;
    }
    rows.push({
      token,
      mentorId: m.id,
      mentorName: m.name,
      phone: m.kakaoPhone!,
      approved: true,
      created,
      submitted: Boolean(prior?.submittedAt),
    });
  }
  return { eligible: rows.length, withPhone: rows.length, rows };
}
