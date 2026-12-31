-- 멘토 연말 설문 응답
create table if not exists survey_responses (
  "token"       text primary key,
  "mentorId"    text not null,
  "mentorName"  text not null,
  "phone"       text,
  "rating"      int,
  "good"        text,
  "improve"     text,
  "nextYear"    text,
  "comment"     text,
  "submittedAt" text,
  "createdAt"   text not null
);
create index if not exists idx_survey_mentor on survey_responses ("mentorId");
