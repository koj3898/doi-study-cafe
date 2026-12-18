# T237 중3 영어 4단원 Around the World (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 중3 4단원
- 요청: 보호자 (2026-12-18) "Claude가 진행하던 영어 과정 확인 후 이어서 진행해줘." (원래 세션 T218~T236 다음)
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-02, 9영01-09, 9영01-10. 폴더 `content/english/middle/m3/w04-world/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.m3.world.words | 나라·문화 단어 | vocab | 없음 | 3층 |
| en.m3.world.where | 관계부사 where, when, so ~ that | form | words, en.m3.express.what | 3층 |
| en.m3.world.listen | 문화 소개 듣고 세부 정보 비교하기 | listening | where | 3층 + 🌟 4층 |
| en.m3.world.theme | 월드 테마: 문화재는 어디에 있어야 할까? | writing | listen | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(feedback.json).
- 나라·문화 단어: culture·tradition·custom·festival·heritage 같은 문화 낱말과 greet·bow·shake hands 같은 인사 표현을 익히고, tradition → traditional처럼 낱말 가족으로 뜻을 넓혀.
- 관계부사 where, when, so ~ that: 장소 낱말 뒤에는 where, 때 낱말 뒤에는 when을 써서 두 문장을 잇고, so + 꾸미는 말 + that으로 까닭과 결과를 한 문장에 담아.
- 문화 소개 듣고 세부 정보 비교하기: 문화 소개 방송이나 대화를 들으며 무엇·언제·하는 일·먹는 것을 메모하고, both·like(같은 점)와 but·unlike·instead(다른 점) 신호로 나라마다의 같은 점과 다른 점을 견줘.
- 올림피아드 4층: 문화 소개 듣고 세부 정보 비교하기 노드.
- 월드 테마: 해외에 있는 문화재 이야기를 영어 글로 읽고, 고향으로 돌아가야 한다는 생각과 해외 박물관이 지키며 나눌 수 있다는 생각을 견준 뒤, 문화재가 있어야 할 곳에 대한 내 의견을 까닭과 예를 들어 영어로 써 본다. (세계 문화)
- 단원 평가 `en.m3.ut.world`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_m3_world.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-m3-world-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
