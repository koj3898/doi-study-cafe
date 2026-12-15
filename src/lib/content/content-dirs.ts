import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { SCHOOL_LEVELS, SUBJECTS, type SchoolLevel } from "./catalog";
import type { Grade, Subject } from "./types";

/** 서버 전용: 콘텐츠 폴더 찾기 (T111). 화면 코드에서는 catalog.ts 만 쓴다 */
export type GradeDir = {
  subject: Subject;
  school: SchoolLevel;
  grade: Grade;
  dir: string;
};

const isDir = (p: string) => existsSync(p) && statSync(p).isDirectory();

/**
 * 콘텐츠의 학년 폴더를 과목 → 학교급 → 학년 순서로 찾는다.
 * 목록에 없는 과목·학교급 폴더나, 학교급에 맞지 않는 학년 폴더가 있으면 오류.
 */
export function gradeDirs(root: string): GradeDir[] {
  if (!isDir(root)) return [];
  const known = new Set(["schema", "meta", ...SUBJECTS.map((s) => s.id)]);
  for (const name of readdirSync(root)) {
    if (isDir(join(root, name)) && !known.has(name))
      throw new Error(`알 수 없는 과목 폴더: content/${name}`);
  }
  const out: GradeDir[] = [];
  for (const subject of SUBJECTS) {
    const subjectDir = join(root, subject.id);
    if (!isDir(subjectDir)) continue;
    for (const name of readdirSync(subjectDir)) {
      if (
        isDir(join(subjectDir, name)) &&
        !SCHOOL_LEVELS.some((l) => l.id === name)
      )
        throw new Error(
          `알 수 없는 학교급 폴더: content/${subject.id}/${name} (elementary·middle·high 중 하나)`,
        );
    }
    for (const level of SCHOOL_LEVELS) {
      const levelDir = join(subjectDir, level.id);
      if (!isDir(levelDir)) continue;
      for (const name of readdirSync(levelDir)) {
        if (
          isDir(join(levelDir, name)) &&
          !level.grades.includes(name as Grade)
        )
          throw new Error(
            `${level.label} 폴더에 맞지 않는 학년 폴더: content/${subject.id}/${level.id}/${name}`,
          );
      }
      for (const grade of level.grades) {
        const dir = join(levelDir, grade);
        if (isDir(dir))
          out.push({ subject: subject.id, school: level.id, grade, dir });
      }
    }
  }
  return out;
}
