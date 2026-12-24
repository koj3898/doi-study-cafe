# T296 고3 영어(영어 독해와 작문) 3단원 Between the Lines (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고3 3단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영독01-03, 12영독01-05. 폴더 `content/english/high/h3/w03-lines/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h3.lines.words | 인물 성격·태도 단어 | vocab | en.h3.summary.theme | 3층 |
| en.h3.lines.seem | 추측·전달의 표현 | form | words, en.h2.present.tohave | 3층 |
| en.h3.lines.read | 소설·수필 읽고 필자의 심정과 함축 의미 추론하기 | reading | seem, en.h2.poems.read | 3층 + 🌟 4층 |
| en.h3.lines.theme | 월드 테마: 『오만과 편견』 첫인상은 믿을 만할까? | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(feedback.json).
- 인물 성격·태도 단어: proud·humble·shy·polite·rude·sincere·embarrassed·relieved·disappointed·impression·attitude·tone 같은 인물의 성격과 마음 낱말을 익히고, 사람이 느끼는 마음은 -ed(disappointed), 감정을 일으키는 것은 -ing(disappointing)로 가려 쓰며, 상황에서 인물의 마음을 짐작해.
- 추측·전달의 표현: seem to·appear to(~인 것 같다)와 be likely to(~할 것 같다)로 짐작하고, It is said that ~ = be said to ~(~라고들 한다)로 전해 들은 말을 옮기며, that절의 때가 앞서면 to have + 과거분사(seems to have been, is said to have been)로 바꿔 써.
- 소설·수필 읽고 필자의 심정과 함축 의미 추론하기: 수필·소설에서 심정 낱말과 말없는 행동에 동그라미를 치고, 처음 → 바뀌는 계기 → 마지막 흐름으로 필자의 심정 변화를 정리하며, 'every stitch', 'still warm'처럼 글자 그대로가 아닌 숨은 뜻을 글 전체와 이어 추론하고, 고전 소설의 반어도 알아봐.
- 올림피아드 4층: 소설·수필 읽고 필자의 심정과 함축 의미 추론하기 노드.
- 월드 테마: 『오만과 편견』에서 엘리자베스가 다아시의 무례한 한마디로 품은 첫인상이 나중에 뒤집히는 이야기를 읽고, 첫인상은 자주 틀린다는 생각과 무언가 사실을 보여 준다는 생각을 견준 뒤, 추측·전달 표현을 넣어 내 의견을 영어로 써 본다. (세계 문학)
- 단원 평가 `en.h3.ut.lines`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h3_lines.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h3-lines-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 343개 중 93.9%(쓰인 횟수 기준 97.4%)가 목록 안. 목록 밖 낱말(closet, knitted, unfriendly, sincere, knit, humble, universally, altitude)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
