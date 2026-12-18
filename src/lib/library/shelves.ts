import { GRADE_LABEL } from "@/lib/content/catalog";
import type { ConceptNode, Grade, StageName } from "@/lib/content/types";
import type { NodeProgress } from "@/lib/engine/mastery";
import { hasStarted } from "@/lib/learn/started";

/** 고전 서재 (T197) 책 한 권의 상태: 아직 안 펼침 · 읽는 중 · 다 읽음(내 생각 쓰기·반대편 생각까지 끝냄) */
export type BookState = "new" | "reading" | "done";

export type Book = { nodeId: string; title: string; summary: string; state: BookState; href: string };

export type Shelf = { grade: Grade; label: string; books: Book[] };

/** 서재 과목 (T244): 국어 고전 서재가 기본, 주소 ?subject=english 면 영어 서재 */
export type LibrarySubject = "korean" | "english";

export function librarySubject(q: string | string[] | undefined): LibrarySubject {
  return (Array.isArray(q) ? q[0] : q) === "english" ? "english" : "korean";
}

const GRADE_ORDER: Grade[] = ["e4", "e5", "e6", "m1", "m2", "m3", "h1", "h2", "h3"];

function hrefOf(nodeId: string, stage: StageName | undefined): string {
  return stage && stage !== "concept" ? `/learn/${nodeId}?stage=${stage}` : `/learn/${nodeId}`;
}

/**
 * 고전 서재 작품을 학년 책장으로 묶는다 (T197). 학년 순서, 책장 안에서는 콘텐츠 파일 순서.
 * 읽는 중이면 멈춘 단계부터 이어 읽는 주소를 준다.
 */
export function libraryShelves(books: ConceptNode[], progress: NodeProgress[] = []): Shelf[] {
  const byId = new Map(progress.map((p) => [p.nodeId, p]));
  const shelves: Shelf[] = [];
  for (const grade of GRADE_ORDER) {
    const onShelf = books.filter((n) => n.grade === grade);
    if (onShelf.length === 0) continue;
    shelves.push({
      grade,
      label: GRADE_LABEL[grade],
      books: onShelf.map((n) => {
        const p = byId.get(n.id);
        const state: BookState = p?.status === "mastered" || p?.status === "review" ? "done" : hasStarted(p, n) ? "reading" : "new";
        return { nodeId: n.id, title: n.title, summary: n.summary, state, href: state === "reading" ? hrefOf(n.id, p?.currentStage) : `/learn/${n.id}` };
      }),
    });
  }
  return shelves;
}
