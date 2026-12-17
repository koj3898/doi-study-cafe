# T204 초5 영어 3단원 Where Is It? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: T203 초5 2단원, `docs/curriculum/en-sequence.md` 3단원
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행", 영어 작업 이어받기 (2026-12-17)
- 병합: Codex P0·P1 처리와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영01-06, 6영02-05. 폴더 `content/english/elementary/e5/w03-where/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e5.where.places | 장소 단어와 위치 전치사 | vocab | 없음 | 3층 |
| en.e5.where.prep | Where is ___? It's next to ___. | form | places | 3층 |
| en.e5.where.route | 길 안내 듣고 순서대로 따라가기 | listening | prep | 3층 + 🌟 4층 |
| en.e5.where.theme | 월드 테마: 어린이 보호 구역은 왜 필요할까? (시사) | writing | route | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(`en-where-*`, feedback.json).
- 지도 두 장은 목록으로 그린다(화면의 마크다운이 표를 그리지 않아서, Codex 지적): 동네 지도(윗줄 bank·bakery·library, 길 건너 아랫줄 hospital·park·school)와 길 안내 지도(⭐ 출발, 북쪽을 보고 왼쪽 toy store → ice cream shop → hospital, 오른쪽 bookstore → bank → post office). 왼쪽·오른쪽은 걷는 사람 기준이고, 뒤돌아 남쪽을 보는 문제(영재·올림피아드)로 기준이 바뀌는 것을 다룬다.
- 올림피아드 4층(route 노드): 두 블록 간 뒤 뒤돌아 오른쪽, 맞는 안내 모두 고르기, 단서로 장소 이름 쓰기.
- 월드 테마 지문의 "보통 시속 30킬로미터 이하"는 일반적인 어린이 보호 구역 제한 속도이며, 밤에 제한 속도를 달리하는 곳도 있다는 점은 두 친구의 의견으로만 다룬다.
- 단원 평가 `en.e5.ut.where`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e5_where.py (공통 도우미 engen.py). 멈춘 세션이 남긴 초안을 가져와, 답이 둘로 갈리던 1회 25번 자리 추리 단서를 하나로 정해지게 고쳤다.
- 오늘의 영어 5분(T242)에 쓰일 단어 상자 뜻은 짧게 적었다.

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e5-where-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 지도·길 안내 문제와 자리 추리(1·2·3회 25번, 영재 줄 서기)는 표의 칸과 ⭐ 기준 방향으로 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
