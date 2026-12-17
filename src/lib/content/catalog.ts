import type { Grade, Subject } from "./types";

/**
 * 과목 · 학교급 · 학년 목록 (T111).
 * 콘텐츠 폴더는 content/<과목>/<학교급>/<학년>/ 이고, 이 목록의 순서가 곧 학습 순서다.
 * 새 과목은 SUBJECTS 에서 active 를 true 로 바꾸고 폴더를 만들면 코드 수정 없이 읽힌다.
 */
export type SchoolLevel = "elementary" | "middle" | "high";

export const SUBJECTS: readonly {
  id: Subject;
  label: string;
  active: boolean;
}[] = [
  { id: "math", label: "수학", active: true },
  { id: "science", label: "과학", active: true },
  { id: "english", label: "영어", active: true },
  { id: "korean", label: "국어", active: true },
];

export const SCHOOL_LEVELS: readonly {
  id: SchoolLevel;
  label: string;
  grades: readonly Grade[];
}[] = [
  { id: "elementary", label: "초등", grades: ["e4", "e5", "e6"] },
  { id: "middle", label: "중등", grades: ["m1", "m2", "m3"] },
  { id: "high", label: "고등", grades: ["h1", "h2", "h3"] },
];

export const GRADE_LABEL: Record<Grade, string> = {
  e4: "초4",
  e5: "초5",
  e6: "초6",
  m1: "중1",
  m2: "중2",
  m3: "중3",
  h1: "고1",
  h2: "고2",
  h3: "고3",
};

export function schoolOf(grade: Grade): SchoolLevel {
  const s = SCHOOL_LEVELS.find((l) => l.grades.includes(grade));
  if (!s) throw new Error(`학교급을 알 수 없는 학년: ${grade}`);
  return s.id;
}

export const subjectLabel = (subject: Subject) =>
  SUBJECTS.find((s) => s.id === subject)?.label ?? subject;
export const schoolLabel = (school: SchoolLevel) =>
  SCHOOL_LEVELS.find((s) => s.id === school)?.label ?? school;

/** 화면 제목용 묶음: 과목 + 학교급. 예) { key: "math:middle", label: "중등 수학" } */
export function sectionOf(
  subject: Subject,
  grade: Grade,
): { key: string; label: string } {
  const school = schoolOf(grade);
  return {
    key: `${subject}:${school}`,
    label: `${schoolLabel(school)} ${subjectLabel(subject)}`,
  };
}

/** 노드·단원 평가·단원 도전 id 의 첫 칸으로 과목을 안다 (m. 수학, s. 과학, k. 국어, en. 영어). 모르면 undefined (T200 듣기 목소리용) */
export function subjectOfId(id: string): Subject | undefined {
  const head = id.split(".")[0];
  return head === "m" ? "math" : head === "s" ? "science" : head === "k" ? "korean" : head === "en" ? "english" : undefined;
}
