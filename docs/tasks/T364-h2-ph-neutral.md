# T364 고2 과학(화학) 12단원 pH와 중화 반응 (개념 노드·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`, 한도가 차 있으면 별도 Claude 리뷰어)
- 선행: T363, `docs/curriculum/h-science-sequence.md` 고2 12단원
- 요청: 보호자 (2026-12-25) "고등 과학 과정 작업 시작하자.", "36단원과 진로선택까지", "자동 병합"
- 병합: 자동 검사와 리뷰에서 지적이 없으면 Claude 가 병합. DB 변경 없음.

## 1. 범위

성취기준 12화학04-01~04. 폴더 `content/science/high/h2/w12-ph-neutral/`.

| 노드 ID | 이름 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- |
| s.h2.acid.water | 물의 자동 이온화와 pH | s.h2.shift.life, s.h1.react.acid | 3층 |
| s.h2.acid.molar | 몰 농도와 용액 만들기 | water, s.h2.mole.mole | 3층 |
| s.h2.acid.neutral | 중화 반응의 양적 관계 | molar, s.h1.react.neutral | 3층 |
| s.h2.acid.titration | 중화 적정 | neutral | 3층 + 🌟 4층 |

- 노드마다 기본 개념·원리·탐구·추리·창의 사고·더 생각해 보기 3·3·3·5·2·2문항, 영재 3층 × 3문항, 장면 그림 5개 이상(넘겨 보는 그림 포함).
- 내용: 물의 자동 이온화와 Kw, pH·pOH, pH 1 차이와 10배, 생활 속 물질의 pH, 묽힌 강산의 pH, 온도와 Kw(중성의 기준), 몰 농도의 뜻, 부피 플라스크로 용액 만들기, 용매와 용액의 부피, 묽히기(M₁V₁ = M₂V₂), 진한 산 묽히기 안전, 두 용액 섞기, H⁺ + OH⁻ → H₂O, 가수와 nMV = n′M′V′, 이온 수 변화, 중화열과 중화점, 남는 이온과 pH, 구경꾼 이온, 적정 기구(피펫·뷰렛·삼각 플라스크), 지시약(페놀프탈레인·BTB·메틸 오렌지), 식초 적정과 평균, 눈금 읽기, 실험 오차 판단, 적정 곡선, 역적정.
- 흥미 카드: 이야기(산성비의 기준, 수액의 농도, 제산제, 수영장 물의 pH), 인물(쇠렌센, 아레니우스, 출처 Britannica), 현장(제약 품질 관리 연구원, 식품 품질 분석원).
- 단원 평가 `s.h2.ut.acid`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2).
- 생성기: `/mnt/project-files/gen/sh/units/h2_w12_acid.py`(도우미 `shlib.py`).

## 2. 검증

- `tests/content/s-h2-acid-answers.test.ts`: 수 문제는 지문의 수로 다시 계산하고, 모두 고르기는 사실 표로, 고르기·순서·짝은 정답 글로 확인한다.
- 과학 공통 기준(`science-standards.test.ts`), 노드 기준, 전역 피드백, 연결표.

## 3. 완료 기준

- [x] 개념 노드 4개와 단원 평가 75문항을 만든다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, E2E 가 통과한다 (CI).
