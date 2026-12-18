# T244 영어 서재

- 담당: Claude (구현·콘텐츠) · 리뷰: Codex (`@codex review`)
- 근거: Claude Doc "DOI STUDY CAFE 영어 학습 구성 계획 (초5~중3)" 추천 아이템 ④ 영어 서재(학년마다 6편), `docs/curriculum/en-sequence.md` 작업 번호
- 요청: 보호자 (2026-12-18) "남은 건도 진행하자?" (영어 40단원 뒤 추가 아이템)
- 관련 성취기준: 매체·태도 성취기준([6영01-08], [6영01-10], [9영01-08]~[9영01-10])을 단원 밖 자유 읽기로 되풀이한다.
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 목적

단원 순서와 상관없이 아이가 골라 읽는 영어 읽을거리. 저작권이 끝난 고전·동화를 Claude 가 쉬운 영어로 새로 써서 학년마다 6편, 모두 30편을 둔다.
작품마다 **이야기 듣고 읽기 → 낱말 익히기 → 한 장면 읽기 → 내 생각 영어로 쓰기 → 다른 인물 되어 쓰기 → (더 해 보기) 대사 따라 말하기** 순서다.
국어 고전 서재(T197)에도 있는 작품은 "🔁 영어로 다시 만나기" 표시를 단다.

## 2. 작품 목록

| 학년 | 작품 (🔁 = 국어 서재에도 있음) |
| --- | --- |
| 초5 | The Tortoise and the Hare · The Ugly Duckling · Pinocchio 🔁 · The Wizard of Oz 🔁 · The Elves and the Shoemaker · The Secret Garden 🔁 |
| 초6 | Robinson Crusoe 🔁 · Tom Sawyer 🔁 · Around the World in Eighty Days 🔁 · Alice in Wonderland · Heidi · The Jungle Book |
| 중1 | Treasure Island 🔁 · A Study in Scarlet 🔁 · Little Women 🔁 · A Christmas Carol · The Happy Prince · Anne of Green Gables |
| 중2 | Frankenstein 🔁 · Don Quixote 🔁 · Twenty Thousand Leagues Under the Seas · The Call of the Wild · Black Beauty · The Gift of the Magi |
| 중3 | Pride and Prejudice 🔁 · Les Misérables 🔁 · Romeo and Juliet · Jane Eyre · The Time Machine · The Last Leaf |

- 국어 서재의 『노인과 바다』(헤밍웨이, 미국에서 아직 보호 기간)와 『데미안』은 영어 서재에 넣지 않았다. 모든 작가는 1963년 전에 세상을 떠났고 작품은 1929년 전에 나왔다.
- 저작권: 시중 번역본·쉬운 영어판(graded reader)을 옮기지 않는다. 이야기와 장면은 모두 원작을 바탕으로 새로 쓰고, 지문 `source` 에 "원작 『…』(작가, 연도)의 줄거리를/한 장면을 공부용으로 쉬운 영어로 새로 풀어/옮겨 썼어요"라고 밝힌다.
- 수준: 초5는 짧은 현재·과거 문장, 학년이 오를수록 although·even though·관계사 같은 그 학년까지 배운 형식을 쓴다. 지문마다 단어 상자(뜻은 짧게, T242 단어 복습 보기로 쓰임).

## 3. 콘텐츠 형식

- 위치: `content/english/<학교급>/<학년>/library/en.<학년>.lib.<이름>.json`
- 영어 월드 테마와 같은 형식(`kind: "theme"`, `domain: "reading"`, `prerequisites: []`), 2/2/2/1/1/1문항:
  - concept: 이야기 지문 + 사실 확인(고르기, 확인 문제라 이야기를 문제 글에 다시 넣음)·받아쓰기 빈칸
  - principle: 낱말 짝짓기 + 문장 뜻 고르기
  - reallife: 장면(대본) 지문 + 장면 이해 고르기·대사 고르기(근거 고르기)
  - apply: 내 생각 영어로 쓰기(문장 틀), creative: 다른 인물이 되어 쓰기(한국어도 됨). 둘 다 이야기·장면 지문을 다시 보여 준다.
  - deepen(선택): 장면 대사 따라 말하기
- 긴 글 최소 글자 수: 초5 30/20, 초6 40/30, 중1 60/40, 중2 80/60, 중3 100/80 (내 생각/다른 인물)
- 생성기: /mnt/project-files/gen/en_library.py

## 4. 화면·코드

- `/library` 는 기본이 국어 고전 서재, `/library?subject=english` 면 영어 서재(제목 📗 영어 서재, 학년 책장 5개). `src/lib/library/shelves.ts` 의 `librarySubject`.
- 홈 영어 탭에 "📗 영어 서재" 카드(`englishLibraryCard`, 다 읽은 수), 국어 탭 고전 서재 카드는 국어 작품만 센다.
- 불러오기·학습 화면·포인트·보호자 "글 모아 보기"는 T197 의 서재 처리를 그대로 쓴다(`loadLibraryNodes` 가 과목 상관없이 `library` 폴더를 읽음).
- DB 변경 없음.

## 5. 완료 기준

- [x] 30편이 계획 목록 그대로 있고 형식 검사 통과
- [x] 테마 노드 기준 검사(node-standards)가 영어 서재에도 적용되어 통과
- [x] `tests/content/en-library.test.ts`: 학년마다 6편, 출처·단어 상자, 다시 만나기 표시, 단원 목록과 분리, 학습 화면에서 열림
- [x] `tests/unit/library-shelves.test.ts`: 과목 고르기, 영어 서재 홈 카드
- [x] e2e: `/library?subject=english` 책장 5개·30편, 책을 누르면 이야기부터
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 통과 (CI)
