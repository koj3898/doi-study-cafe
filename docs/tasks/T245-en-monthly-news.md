# T245 이달의 영어 뉴스

- 담당: Claude (구현·콘텐츠, 매달 새 묶음을 PR 로 추가) · 리뷰: Codex (`@codex review`)
- 근거: Claude Doc "DOI STUDY CAFE 영어 학습 구성 계획 (초5~중3)" 추천 아이템 ⑤ 이달의 영어 뉴스(국어 "이달의 생각거리"와 같은 주제를 쉬운 영어 기사로, 매달 1편)
- 요청: 보호자 (2026-12-18) "남은 건도 진행하자?"
- 병합: 국어 생각거리(T198)와 같은 규칙. Codex 지적이 없고 CI 가 통과하면 보호자 승인으로 병합. DB 변경 없음.

## 1. 목적

국어에서 생각을 정리한 그달 쟁점을 쉬운 영어 기사로 다시 읽어, 영어 지문이 덜 어렵게 하고 두 과목이 서로 받쳐 주게 한다.

## 2. 콘텐츠 형식

- 위치: 초등 `content/english/elementary/e5/issues/en.e5.news.YYYY-MM.json`, 중등 `content/english/middle/m1/issues/en.m1.news.YYYY-MM.json`. 같은 달 국어 생각거리(`k.e5.issue.YYYY-MM`·`k.m1.issue.YYYY-MM`)와 짝.
- 영어 테마 형식(`kind: "theme"`, `domain: "reading"`, 2/2/2/1/1/1, `prerequisites: []`): 기사 읽고 확인 → 낱말·문장 → 두 친구의 생각 → 내 생각 영어로 쓰기 → 반대편 친구 되어 쓰기 → (더 해 보기) 예시 글 따라 말하기.
- 기사: 국어 생각거리 기사에 쓴 사실만 쉬운 영어로 새로 쓴다(새 숫자·주장을 더하지 않음). `source` 에 바탕 자료와 "작성일 YYYY-MM-DD". 두 친구의 생각·예시 글은 지어낸 글(`made: true`).
- 첫 묶음: 2027년 1월호(수업 중 스마트폰 제한 법, AI 기본법 1년)·2월호(아동수당 나이 확대, 지방 국립대 등록금 전액 지원).
- 생성기: /mnt/project-files/gen/en_news.py

## 3. 화면·코드

- `/issues` 는 기본이 국어 생각거리, `/issues?subject=english` 면 이달의 영어 뉴스(T244 의 `librarySubject` 를 같이 씀). 보이는 시기·1년 지난 안내는 국어와 같은 `issueBundles` 규칙.
- 홈 영어 탭에 "🗞️ 이달의 영어 뉴스 (YYYY년 M월)" 카드(`englishNewsCard`). 국어 탭 생각거리 카드는 국어 기사만 본다.
- 포인트·글 모아 보기는 T198 경로 그대로. DB 변경 없음.

## 4. 매달 추가하는 방법

1. 그달 국어 생각거리가 병합된 뒤, 그 기사의 사실만으로 영어 기사를 쓴다(생성기에 묶음 추가).
2. 검사(형식·번호 표현) 뒤 PR 제목 `[T245] 이달의 영어 뉴스 YYYY년 M월호`, Codex 리뷰 뒤 보호자 승인으로 병합.

## 5. 완료 기준

- [x] 2027년 1·2월호 네 편, 형식 검사 통과
- [x] 테마 노드 기준 검사(node-standards)가 영어 뉴스에도 적용
- [x] `tests/content/en-news.test.ts`: 달마다 초등 1·중등 1, 같은 달 국어 짝, id 형식, 출처·작성일·단어 상자, 단원 목록과 분리
- [x] `tests/unit/en-news-card.test.ts`: 홈 카드
- [x] e2e: `/issues?subject=english` 1월호 두 편, 누르면 기사(작성일)부터
- [ ] lint · typecheck · test 통과 (CI)
