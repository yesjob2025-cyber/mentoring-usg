// ─────────────────────────────────────────────────────────────
// 도메인 타입
// ─────────────────────────────────────────────────────────────

export type ThemeKind = "industry" | "job" | "company" | "type" | "major";

/** 테마 항목 (산업/직무/기업/유형/전공 공통) */
export interface ThemeItem {
  id: string;
  name: string;
  kind: ThemeKind;
  /** 선택형 그룹핑(예: 전공 계열) */
  group?: string;
}

/** 멘토 태그: 어떤 테마에 답변 가능한지 */
export interface MentorTags {
  industry: string[]; // industry item ids
  job: string[];
  company: string[]; // 기업 item id (본인 소속 포함)
  type: string[]; // 기업유형
  major: string[]; // 전공 계열
}

export interface Mentor {
  id: string;
  name: string;
  company: string; // 소속 기업 표기
  title: string; // 직책/직무
  years: number; // 경력 연차 (startYear 있으면 자동 계산으로 대체)
  startYear?: number; // 최초 입사연도 — 있으면 매년 연차 자동 증가
  education: string; // 학력
  summary: string; // 한 줄 소개
  career: string[]; // 주요 경력사항
  mentoringAreas: string[]; // 주요 멘토링 영역
  tags: MentorTags;
  kakaoPhone?: string; // 알림톡 수신 번호 (마스킹 저장 권장)
  answerCount: number;
  avgResponseHours: number;
  participationScore: number; // 답변 참여도 0-100
  active: boolean;
  featured?: boolean; // 토크콘서트 대표 멘토 여부
}

export interface School {
  id: string;
  name: string;
  code: string; // 회원가입 접속 코드
  region?: string;
  adminUsername: string;
  adminPasswordHash: string;
  createdAt: string;
}

export type UserRole = "student" | "admin";

export interface User {
  id: string;
  role: UserRole;
  schoolId: string;
  name: string;
  studentNo?: string;
  department?: string;
  grade?: string; // 학년 (선택)
  gender?: string; // 성별 (선택)
  phone?: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  lastActiveAt: string;
  questionCount: number;
}

export type QuestionScope = "individual" | "broadcast";

export interface QuestionThemeRefs {
  industry?: string;
  job?: string;
  company?: string;
  type?: string;
  major?: string;
}

export interface Question {
  id: string;
  authorUserId: string;
  authorName: string; // 표시용(익명 옵션 대비)
  schoolId: string;
  scope: QuestionScope; // 개별 / 전체(broadcast)
  category: ThemeKind | "mentor"; // 게시판 분류
  themeRefs: QuestionThemeRefs;
  title: string;
  body: string;
  targetMentorIds: string[]; // 발송 대상 멘토
  isPublic: boolean; // 작성자 이름 공개 여부 (질문/답변 본문은 항상 게시판 공개)
  status: "open" | "answered" | "closed";
  likes: number;
  createdAt: string;
}

export interface Answer {
  id: string;
  questionId: string;
  mentorId: string;
  mentorName: string;
  body: string;
  createdAt: string;
  likes: number;
  adopted: boolean; // 채택 여부
  payoutAmount: number; // 채택 시 차등 지급액(내부 정산 기록)
}

/** 답변에 대한 학생의 카카오식 반응 + 짧은 코멘트(≤20자) */
export interface AnswerReaction {
  id: string;
  answerId: string;
  questionId: string;
  userId: string;
  userName: string; // 스냅샷(표시 시 마스킹)
  emoji: string; // 반응 이모지
  comment: string; // 짧은 코멘트 (최대 20자, 선택)
  createdAt: string;
}

/** 멘토 연말 설문 응답 (토큰 링크 기반) */
export interface SurveyResponse {
  token: string;
  mentorId: string;
  mentorName: string;
  phone: string; // 스냅샷(승인 멘토)
  rating?: number; // 전반적 만족도 1~5
  good?: string; // 좋았던 점
  improve?: string; // 개선 희망
  nextYear?: string; // 내년 참여 의향: 예 / 고민 / 아니오
  comment?: string; // 자유 의견
  submittedAt?: string;
  createdAt: string;
}

/** 멘토가 로그인 없이 답변할 수 있는 토큰 링크 */
export interface AnswerToken {
  token: string;
  questionId: string;
  mentorId: string;
  used: boolean;
  createdAt: string;
  reassigned?: boolean; // 유사 분야 멘토 재배정(대신 답변) 토큰 여부
  reassignedFrom?: string; // 원래 질문받은 멘토명 (표시용)
}

/** 내부 정산 원장 (실 송금 없음) */
export interface PayoutRecord {
  id: string;
  mentorId: string;
  mentorName: string;
  answerId: string;
  questionId: string;
  amount: number;
  reason: string;
  createdAt: string;
}

/** 멘토별 질의응답 답변 건수 정산 확인 (멘토가 확인 → 비용 지급 근거) */
export interface SettlementConfirmation {
  token: string; // 멘토 확인용 링크 토큰 (id 역할)
  mentorId: string;
  mentorName: string;
  company: string; // 스냅샷
  phone: string; // 스냅샷 (승인 멘토 실번호)
  asOf: string; // 기준일 YYYY-MM-DD (예: 2026-09-30)
  answerCount: number; // 기준일까지 답변 완료 건수 스냅샷
  payAmount?: number; // 지급액(원) — 확정 명단 반영 시
  confirmedAt?: string; // 멘토가 '확인' 누른 시각 (ISO)
  paidAt?: string; // 지급 완료 처리 시각 (ISO) — 운영자 체크
  createdAt: string;
}

/** 접속/활동 이벤트 (관리자 대시보드용) */
export interface ActivityEvent {
  id: string;
  schoolId: string;
  userId: string;
  type: "login" | "signup" | "question" | "like";
  at: string;
}

export type TalkTrack = "IT분야" | "공학" | "인문상경" | "보건복지" | "디자인" | "기타" | "공공";

export interface TalkSession {
  id: string;
  date: string; // YYYY-MM-DD
  slot: number; // 1..5
  track: TalkTrack;
  topic: string; // 세부 주제(직무)
  mentorName?: string; // 섭외 확정 시 입력
  company?: string;
  zoomUrl?: string; // Zoom 연동 후 세팅
  capacity: number;
  applicantUserIds: string[];
  status: "planned" | "confirmed" | "done";
}

/** 화상 교육장 출석/참여 로그 (입장~퇴장) */
export interface TalkAttendance {
  id: string;
  sessionId: string; // TalkSession.id
  userId: string;
  userName: string;
  schoolId: string;
  joinedAt: string;
  leftAt?: string; // 퇴장 시 기록 (미기록이면 아직 참여 중)
}

/** 토크콘서트 시간대 예약 (날짜 → 희망 멘토링 → 시간, 1시간 단위, 하루 3개) */
export interface TalkReservation {
  id: string;
  userId: string;
  userName: string;
  studentNo?: string;
  schoolId: string;
  date: string; // YYYY-MM-DD
  time: string; // "19:00" (1시간 단위)
  track: TalkTrack;
  topic: string;
  createdAt: string;
}

export interface Database {
  schools: School[];
  users: User[];
  mentors: Mentor[];
  questions: Question[];
  answers: Answer[];
  answerTokens: AnswerToken[];
  payouts: PayoutRecord[];
  activity: ActivityEvent[];
  talkSessions: TalkSession[];
  talkAttendance: TalkAttendance[];
  talkReservations: TalkReservation[];
  settlements: SettlementConfirmation[];
  reactions: AnswerReaction[];
  surveys: SurveyResponse[];
}
