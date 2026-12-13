# T46 중1 7단원 작도와 합동

- 담당: Claude · 리뷰: Codex
- 선행 작업: T45(중1 기본 도형)
- 요청: 보호자 (2026-12-13) "중1 진행하자"
- 브랜치: `feat/T46-m1-construction-congruence`

## 1. 범위

폴더 `content/math/m1/w07-construction-congruence/`, 영역 geometry-measurement. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m1.cong.construct | 간단한 도형의 작도 | m.m1.fig.angles | ruler-measure, construct-order-wrong |
| m.m1.cong.triangle | 삼각형의 작도 | 1 | triangle-side-check, ssa-determines, aaa-congruence |
| m.m1.cong.congruence | 삼각형의 합동 조건 | 2, m.e5.sym.congruent-parts | correspond-order-wrong (+aaa-congruence, ssa-determines) |

- 새 오개념 6개의 아이 문장을 feedback.json 에 더한다.
- 작도 순서 문제는 ㉠~㉤ 단계를 문장에 모두 적는다(문제 화면에 소개 글이 보이지 않음).
- 합동 조건을 묻는 보기 문제는 문장에 쓴 사실(변·각)만으로 조건이 하나로 정해지게 쓴다.
- 쉬어가기: 각의 삼등분·탈레스(역사, 출처), 트러스 다리(현장), 퍼즐 3장.

## 2. 검증

- `tests/content/m1-congruence-answers.test.ts`: 삼각형 개수(둘레·막대·가장 긴 변 조건)는 완전 탐색, 합동 문제는 좌표로 도형을 그려 각과 길이를 다시 잰다(정사각형 속 정삼각형, 회전한 정삼각형, 45° 반각 문제).
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [ ] 3개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [ ] m1-sequence.md 에 7단원 노드 표가 있다.
