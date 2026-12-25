# T425 고1 국어(공통국어2) 5단원 발표와 협상 (개념 노드·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`, 한도가 차 있으면 별도 Claude 리뷰어)
- 선행: T420, `docs/curriculum/k-high-sequence.md` 고1 5단원
- 요청: 보호자 (2026-12-25) "고등 국어 과정 작업도 시작하자.", "24단원, 자동 병합"
- 병합: 자동 검사와 리뷰에서 지적이 없으면 Claude 가 병합. DB 변경 없음.

## 1. 범위

성취기준 10공국2-01-01, 10공국2-01-02, 10공국2-01-03. 폴더 `content/korean/high/h1/w05-presentation/`.

| 노드 ID | 이름 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- |
| k.h1.presentation.audience | 청중 분석과 질의응답 | k.h1.literature.theme | 3층 |
| k.h1.presentation.negotiate | 쟁점과 이해관계를 고려한 협상 | k.h1.presentation.audience | 3층 + 4층 |
| k.h1.presentation.responsibility | 말의 영향력과 책임 | k.h1.presentation.negotiate | 3층 |
| k.h1.presentation.theme | 놀이터 외부인 출입, 이웃끼리 어떻게 합의할까? (사회) | k.h1.presentation.responsibility | 생각 테마 |

- 개념 노드마다 기본 개념·원리·실생활·적용·창작·심화 3·3·3·5·2·2문항, 영재 3층 × 3문항(태그·풀이), 흥미 카드 2장, 오개념 3개.
- 내용: 청중 분석(배경지식·관심·요구)에 따른 발표 내용 구성(처음·가운데·끝, 핵심 메시지, 시각 자료)과 질의응답(끝까지 듣고 확인하기, 핵심부터 답하기, 모르면 솔직히 말하기, 반대 의견에 정중히 답하기). 협상의 쟁점·입장·이해관계, 시작·조정·해결 단계, 대안 탐색·맞교환·객관적 기준, 토론과의 차이, 합의문. 사회적 소통에서 말의 영향력, 사실 확인과 사실·의견 구별, 성급한 일반화, 비판적·공감적 듣기, 잘못된 말 바로잡기.
- 지문: 급식 잔반 발표의 질의응답, 운동장 사용 협상, 학교 축제 자리 협상, 학급 단체 대화방, 학교 신문 기사 초안(모두 새로 지은 글).
- 생각 테마: 해설 「놀이터의 문, 닫을까 열까」(새로 지은 글, 유엔 아동권리협약의 놀 권리)와 두 친구의 생각 → 이해관계를 함께 채우는 합의안 견해 글, 놀이터 함께 쓰기 합의문, 함께 쓰는 공간의 원칙.
- 흥미 카드: 현장(강연자의 리허설, 갈등 조정 전문가, 사실 확인 기자), 퍼즐(청중 맞히기), 이야기(오렌지 하나의 비밀, 한 번 올린 글은 남아요).
- 단원 평가 `k.h1.ut.presentation`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2, 복합 이상은 풀이).
- 생성기: `/mnt/project-files/gen/kh/units/h1_w05_presentation.py`(도우미 `khlib.py`, 점검 `check.py`, 마무리 `finish.py`).

## 2. 검증

- `tests/content/k-h1-presentation-answers.test.ts`: 고르기·순서·짝·근거 고르기는 정답 글로, 짧은 답은 받아 주는 답 목록으로 확인한다.
- 국어 공통 기준(`korean-standards.test.ts`), 노드 기준(`node-standards.test.ts`), 전역 피드백, 연결표.

## 3. 완료 기준

- [x] 노드 4개와 단원 평가 75문항을 만든다.
- [x] 새 오개념 9개가 전역 피드백에 연결된다.
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, E2E 가 통과한다 (CI).
