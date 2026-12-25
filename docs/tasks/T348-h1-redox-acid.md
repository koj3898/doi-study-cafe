# T348 고1 과학(통합과학2) 2단원 산화·환원과 산·염기 (개념 노드·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`, 한도가 차 있으면 별도 Claude 리뷰어)
- 선행: T347, `docs/curriculum/h-science-sequence.md` 고1 8단원
- 요청: 보호자 (2026-12-25) "고등 과학 과정 작업 시작하자.", "36단원과 진로선택까지", "자동 병합"
- 병합: 자동 검사와 리뷰에서 지적이 없으면 Claude 가 병합. DB 변경 없음.

## 1. 범위

성취기준 10통과2-01-03, 04, 05. 폴더 `content/science/high/h1/w08-redox-acid/`.

| 노드 ID | 이름 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- |
| s.h1.react.redox | 산화와 환원 | s.h1.evol.diversity, s.m3.react.change, s.m2.matter.ion | 3층 |
| s.h1.react.acid | 산과 염기 | redox | 3층 |
| s.h1.react.neutral | 중화 반응 | acid | 3층 + 🌟 4층 |
| s.h1.react.energy | 에너지의 흡수와 방출 | neutral, s.m3.react.energy | 3층 |

- 노드마다 기본 개념·원리·탐구·추리·창의 사고·더 생각해 보기 3·3·3·5·2·2문항, 영재 3층 × 3문항, 장면 그림 5개 이상(마그네슘 연소, 아연판과 황산 구리 수용액, 중화 이온 모형은 넘겨 보는 그림).
- 내용: 산소·전자의 이동으로 본 산화·환원과 동시성, 광합성·호흡·연소·철의 제련, 화학식 질량(Fe₂O₃ 160, 철 112 g), 금속의 반응성, 산(H⁺)·염기(OH⁻)의 성질, 리트머스·페놀프탈레인·BTB·자주색 양배추 지시약, pH(1 차이 = 10배), 산성비, 중화 반응(H⁺ + OH⁻ → H₂O, 1 : 1), 염, 중화점과 중화열, 이온 수 모형 계산, 황산의 H⁺ 2개, 생활 속 중화, 발열·흡열 반응과 에너지 그림, 손난로·발열 도시락·냉찜질 팩, 열량 = 질량 × 온도 변화 × 4.2 J.
- 이온 수는 "모형"으로 밝히고, 몰 농도는 쓰지 않는다.
- 흥미 카드: 인물(스반테 아레니우스, 출처 Britannica), 이야기(철기 시대), 현장(수질 환경 연구원, 화학 공학자).
- 단원 평가 `s.h1.ut.redoxacid`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2).
- 생성기: `/mnt/project-files/gen/sh/units/h1_w08_redox_acid.py`(도우미 `shlib.py`).

## 2. 검증

- `tests/content/s-h1-redoxacid-answers.test.ts`: 수 문제는 지문의 수로 다시 계산하고, 모두 고르기는 사실 표로, 고르기·순서·짝은 정답 글로 확인한다.
- 과학 공통 기준(`science-standards.test.ts`), 노드 기준, 전역 피드백, 연결표.

## 3. 완료 기준

- [x] 개념 노드 4개와 단원 평가 75문항을 만든다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, E2E 가 통과한다 (CI).
