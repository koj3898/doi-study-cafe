# T436 고2 국어(독서와 작문) 8단원 인문·예술과 사회·문화 글 (개념 노드·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`, 한도가 차 있으면 별도 Claude 리뷰어)
- 선행: T420, `docs/curriculum/k-high-sequence.md` 고2 8단원
- 요청: 보호자 (2026-12-25) "고등 국어 과정 작업도 시작하자.", "24단원, 자동 병합"
- 병합: 자동 검사와 리뷰에서 지적이 없으면 Claude 가 병합. DB 변경 없음.

## 1. 범위

성취기준 12독작01-07, 12독작01-08. 폴더 `content/korean/high/h2/w08-humanities/`.

| 노드 ID | 이름 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- |
| k.h2.humanities.humanities | 인문 글 읽고 삶에 대한 생각 쓰기 | k.h2.revise.theme | 3층 |
| k.h2.humanities.art | 예술 글 읽고 감상 쓰기 | k.h2.humanities.humanities | 3층 |
| k.h2.humanities.society | 사회·역사 글 읽고 관점 쓰기 | k.h2.humanities.art | 3층 |
| k.h2.humanities.theme | 해외에 있는 문화유산, 어떻게 하는 것이 좋을까? (예술) | k.h2.humanities.society | 생각 테마 |

- 개념 노드마다 기본 개념·원리·실생활·적용·창작·심화 3·3·3·5·2·2문항, 영재 3층 × 3문항(태그·풀이), 흥미 카드 2장, 오개념 3개.
사회·문화 글
- 내용: 인문 글의 핵심 개념 정의·관점 비교·성찰과 삶에 대한 글 쓰기, 예술 글의 형식·내용·맥락과 기술-분석-해석-판단 감상문 쓰기, 사회·역사 글의 사실과 해석 구별·시대 맥락·업적과 한계·여러 관점과 관점 글 쓰기.
- 지문: 칼럼 「느림에 대하여」, 해설 「행복은 어디에서 오는가」, 지어낸 그림 해설 「창가의 오후」, 지어낸 곡 감상문 「비 오는 날의 첼로」, 가상 역사 해설 「마을 저수지를 만든 사람」(지어낸 인물), 칼럼 「혼자 밥 먹는 사람들」(모두 새로 지은 글).
- 생각 테마: 해외에 있는 문화유산, 어떻게 하는 것이 좋을까? (반환 주장과 신중론, 장기 대여·공동 연구·디지털 복원 같은 여러 방법을 균형 있게 다룸).
- 흥미 카드: 같은 낱말 다른 뜻, 철학 카페, 기술일까 해석일까, 미술관 도슨트, 사실일까 해석일까, 박물관 학예사.
- 단원 평가 `k.h2.ut.humanities`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2, 복합 이상은 풀이).
- 생성기: `/mnt/project-files/gen/kh/units/h2_w08_humanities.py`(도우미 `khlib.py`, 점검 `check.py`, 마무리 `finish.py`).

## 2. 검증

- `tests/content/k-h2-humanities-answers.test.ts`: 고르기·순서·짝·근거 고르기는 정답 글로, 짧은 답은 받아 주는 답 목록으로 확인한다.
- 국어 공통 기준(`korean-standards.test.ts`), 노드 기준(`node-standards.test.ts`), 전역 피드백, 연결표.

## 3. 완료 기준

- [x] 노드 4개와 단원 평가 75문항을 만든다.
- [x] 새 오개념 9개가 전역 피드백에 연결된다.
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, E2E 가 통과한다 (CI).
