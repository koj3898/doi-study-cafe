# T353 고2 과학(물리학) 1단원 힘의 평형과 운동 법칙 (개념 노드·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`, 한도가 차 있으면 별도 Claude 리뷰어)
- 선행: T352, `docs/curriculum/h-science-sequence.md` 고2 1단원
- 요청: 보호자 (2026-12-25) "고등 과학 과정 작업 시작하자.", "36단원과 진로선택까지", "자동 병합"
- 병합: 자동 검사와 리뷰에서 지적이 없으면 Claude 가 병합. DB 변경 없음.

## 1. 범위

성취기준 12물리01-01, 02, 03. 폴더 `content/science/high/h2/w01-force-motion/`. 고2 일반 선택 과목의 첫 단원이다.

| 노드 ID | 이름 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- |
| s.h2.mech.equilibrium | 알짜힘과 돌림힘의 평형 | s.h1.future.ethics, s.h1.mech.inertia | 3층 |
| s.h2.mech.newton | 뉴턴 운동 법칙과 가속도 | equilibrium, s.h1.mech.gravity | 3층 |
| s.h2.mech.accel | 등가속도 운동과 교통안전 | newton, s.h1.mech.impulse | 3층 + 🌟 4층 |
| s.h2.mech.momentum | 작용 반작용과 운동량 보존 | accel, s.h1.mech.inertia | 3층 |

- 노드마다 기본 개념·원리·탐구·추리·창의 사고·더 생각해 보기 3·3·3·5·2·2문항, 영재 3층 × 3문항, 장면 그림 5개 이상(넘겨 보는 그림 포함).
- 내용: 알짜힘과 힘의 평형, 돌림힘(힘 × 거리)과 회전 평형, 시소·지렛대·손수레·크레인 평형추, 무게중심과 받침면, 두 줄로 매단 간판, 가속도 법칙(알짜힘 = 질량 × 가속도), 무게와 질량, 붙어 움직이는 물체, 마찰력, 엘리베이터, 등가속도 운동의 세 식과 속도-시간 그래프 넓이, 공주 거리·제동 거리·정지 거리(제동 거리 ∝ 속력²), 안전거리, 작용 반작용과 평형의 구별, 운동량 보존(충돌·분리·반동·로켓), 충돌 종류와 운동 에너지.
- 지어낸 수치는 "가상 자료"로 밝힌다.
- 흥미 카드: 이야기(피사의 사탑 보강, 잠김 방지 브레이크, 고더드와 신문 정정), 인물(아르키메데스, 뉴턴, 출처 Britannica), 현장(자동차 안전 시험 연구원, 교통사고 조사 분석 전문가, 로켓 추진 기관 엔지니어).
- 단원 평가 `s.h2.ut.force-motion`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2).
- 생성기: `/mnt/project-files/gen/sh/units/h2_w01_force_motion.py`(도우미 `shlib.py`).

## 2. 검증

- `tests/content/s-h2-force-motion-answers.test.ts`: 수 문제는 지문의 수로 다시 계산하고, 모두 고르기는 사실 표로, 고르기·순서·짝은 정답 글로 확인한다.
- 과학 공통 기준(`science-standards.test.ts`), 노드 기준, 전역 피드백, 연결표.

## 3. 완료 기준

- [x] 개념 노드 4개와 단원 평가 75문항을 만든다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, E2E 가 통과한다 (CI).
