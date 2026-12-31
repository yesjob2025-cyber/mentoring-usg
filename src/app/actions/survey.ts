"use server";

import { submitSurvey } from "@/lib/surveys";

export type SurveyState = { ok?: boolean; error?: string };

export async function submitSurveyAction(input: {
  token: string;
  rating?: number;
  good?: string;
  improve?: string;
  nextYear?: string;
  comment?: string;
}): Promise<SurveyState> {
  if (!input.token) return { error: "잘못된 접근입니다." };
  const r = await submitSurvey(input.token, input);
  if (!r.ok) return { error: r.error };
  return { ok: true };
}
