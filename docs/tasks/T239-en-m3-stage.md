# T239 중3 영어 6단원 Stage and Screen (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 중3 6단원
- 요청: 보호자 (2026-12-18) "Claude가 진행하던 영어 과정 확인 후 이어서 진행해줘." (원래 세션 T218~T236 다음)
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-05, 9영02-01, 9영02-11. 폴더 `content/english/middle/m3/w06-stage/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.m3.stage.words | 연극·대본 단어와 억양 | vocab | 없음 | 3층 |
| en.m3.stage.said | 간접화법, 사역동사 | form | words | 3층 |
| en.m3.stage.act | 대본 읽고 인물 감정 살려 연기하기 | speaking | said | 3층 + 🌟 4층 |
| en.m3.stage.theme | 월드 테마: 『햄릿』 망설임은 약점일까? | writing | act | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 연극·대본 단어와 억양: script·scene·line·actor·audience·director·rehearse·perform 같은 연극 낱말을 익히고, Yes/No 물음은 ↗, 의문사 물음과 평서문은 ↘로 읽는 억양으로 감정과 뜻을 살려.
- 간접화법, 사역동사: 남의 말을 said (that)·asked if로 옮기며 낱말을 한 칸 과거로 바꾸고(am → was, can → could), make·let·have + 사람 + 원래 꼴로 누구에게 ~하게 하는지 말해.
- 대본 읽고 인물 감정 살려 연기하기: 대본의 지시문·문장 부호·대사 내용에서 인물의 감정과 변화를 읽고, 목소리 크기·빠르기·억양을 바꿔 감정을 살려 대사를 말해.
- 올림피아드 4층: 대본 읽고 인물 감정 살려 연기하기 노드.
- 월드 테마: 셰익스피어의 『햄릿』 줄거리를 쉬운 영어 글로 읽고, 망설임이 약점이라는 생각과 확신을 위한 신중함이라는 생각을 견준 뒤, 햄릿의 망설임에 대한 내 의견을 까닭과 예를 들어 영어로 써 본다. (세계 문학)
- 단원 평가 `en.m3.ut.stage`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_m3_stage.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-m3-stage-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
