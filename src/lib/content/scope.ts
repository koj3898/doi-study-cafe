import { SCHOOL_LEVELS, SUBJECTS, schoolOf, type SchoolLevel } from "./catalog";
import type { ConceptNode, Grade, Subject } from "./types";

/**
 * 화면에서 고른 과목 · 학교급 (T112). 화면과 서버가 함께 쓴다(파일 읽기 없음).
 * 주소 ?subject=math&school=middle, 쿠키 doi_scope=math.middle
 */
export type Scope = { subject: Subject; school: SchoolLevel };

export const SCOPE_COOKIE = "doi_scope";

export const SUBJECT_ICON: Record<Subject, string> = { math: "🔢", science: "🔬", english: "🔤", korean: "📖" };
export const SCHOOL_ICON: Record<SchoolLevel, string> = { elementary: "🎒", middle: "🏫", high: "🎓" };

export const scopeCookieValue = (s: Scope) => `${s.subject}.${s.school}`;
export const scopeQuery = (s: Scope) => `subject=${s.subject}&school=${s.school}`;

/** 브라우저에서만: 이 기기에 고른 것을 1년 동안 기억한다 */
export function rememberScope(s: Scope): void {
  document.cookie = `${SCOPE_COOKIE}=${scopeCookieValue(s)}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

const isSubject = (v: unknown): v is Subject => SUBJECTS.some((s) => s.id === v);
const isSchool = (v: unknown): v is SchoolLevel => SCHOOL_LEVELS.some((s) => s.id === v);

/** 주소의 subject·school 값 (둘 다 맞아야) */
export function scopeFromQuery(q: Record<string, string | string[] | undefined>): Scope | undefined {
  const subject = q.subject;
  const school = q.school;
  return isSubject(subject) && isSchool(school) ? { subject, school } : undefined;
}

/** 쿠키 값 "math.middle" */
export function scopeFromCookie(v: string | undefined): Scope | undefined {
  const [subject, school] = (v ?? "").split(".");
  return isSubject(subject) && isSchool(school) ? { subject, school } : undefined;
}

export const inScope = (n: { subject: Subject; grade: Grade }, s: Scope) => n.subject === s.subject && schoolOf(n.grade) === s.school;

const hasContent = (nodes: ConceptNode[], s: Scope) => nodes.some((n) => inScope(n, s));

export type ScopeTab<T extends string> = { id: T; label: string; icon: string; enabled: boolean };
/** subjects 의 school: 그 과목 탭을 누르면 열 학교급(콘텐츠가 있는 첫 학교급, T114) */
export type ScopeTabs = { current: Scope; subjects: (ScopeTab<Subject> & { school: SchoolLevel })[]; schools: ScopeTab<SchoolLevel>[] };

/** 탭 목록: 콘텐츠가 있는 과목·학교급만 누를 수 있다 */
export function scopeTabs(nodes: ConceptNode[], current: Scope): ScopeTabs {
  return {
    current,
    subjects: SUBJECTS.map((s) => ({
      id: s.id,
      label: s.label,
      icon: SUBJECT_ICON[s.id],
      enabled: s.active && nodes.some((n) => n.subject === s.id),
      school: SCHOOL_LEVELS.find((l) => hasContent(nodes, { subject: s.id, school: l.id }))?.id ?? "elementary",
    })),
    schools: SCHOOL_LEVELS.map((l) => ({
      id: l.id,
      label: l.label,
      icon: SCHOOL_ICON[l.id],
      enabled: hasContent(nodes, { subject: current.subject, school: l.id }),
    })),
  };
}

/**
 * 고른 적이 없을 때 여는 곳: 학습 순서에서 처음 나오는 "배우는 중" 개념의 과목·학교급.
 * 배우는 중이 없으면(다 익혔거나 잠김) 학습 순서의 첫 개념.
 */
export function autoScope(progress: { nodeId: string; status: string }[], nodes: ConceptNode[], order: string[]): Scope {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const status = new Map(progress.map((p) => [p.nodeId, p.status]));
  const learning = order.find((id) => status.get(id) === "learning" && byId.has(id));
  const node = byId.get(learning ?? order[0] ?? "") ?? nodes[0];
  return node ? { subject: node.subject, school: schoolOf(node.grade) } : { subject: "math", school: "elementary" };
}

/** 주소 → 쿠키 → 지금 배우는 곳 순서로, 콘텐츠가 있는 첫 선택 */
export function resolveScope(nodes: ConceptNode[], candidates: (Scope | undefined)[], fallback: () => Scope): Scope {
  return candidates.find((c): c is Scope => c !== undefined && hasContent(nodes, c) && SUBJECTS.some((s) => s.id === c.subject && s.active)) ?? fallback();
}
