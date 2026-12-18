# T208 초5 영어 7단원 Seasons and Weather (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 초5 7단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영01-02, 6영01-05, 6영02-06. 폴더 `content/english/elementary/e5/w07-weather/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e5.weather.words | 날씨·계절 단어 | vocab | 없음 | 3층 |
| en.e5.weather.like | What's the weather like? I like ___ because ___. | form | words | 3층 |
| en.e5.weather.read | 계절 글 소리 내어 읽고 중심 내용 찾기 | reading | like | 3층 + 🌟 4층 |
| en.e5.weather.theme | 월드 테마: 그림 속 계절 찾기 | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 날씨·계절 단어: spring·summer·fall·winter 계절 낱말과 sunny·rainy·cloudy·windy·snowy 날씨 낱말을 익혀. 날씨 낱말은 자연 낱말에 -y를 붙여 만들고 It's ___.로 말해.
- What's the weather like? I like ___ because ___.: What's the weather like?로 날씨를 묻고 It's ___.로 대답해. 좋아하는 계절을 I like ___ because ___.로 말하고, because 뒤에는 까닭을 문장으로 써.
- 계절 글 소리 내어 읽고 중심 내용 찾기: 계절을 소개하는 짧은 글을 소리 내어 읽고, 첫 문장과 마지막 문장에서 중심 내용을 찾아. 날씨·하는 일 같은 자세한 내용이 중심 내용을 어떻게 돕는지 나눠 봐.
- 올림피아드 4층: 계절 글 소리 내어 읽고 중심 내용 찾기 노드.
- 월드 테마: 브뤼헐의 「눈 속의 사냥꾼」과 고흐의 「사이프러스가 있는 밀밭」을 소개하는 영어 글을 읽고, 그림 속 계절과 색깔을 견준 뒤 교실에 걸고 싶은 그림과 까닭을 영어로 써 본다. (예술)
- 단원 평가 `en.e5.ut.weather`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e5_weather.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e5-weather-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
