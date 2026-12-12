# T02 디자인 시스템과 공통 UI

- 담당: Antigravity
- 선행 작업: T01
- 브랜치: `feat/T02-design-system`

## 목표

초5 아이가 태블릿에서 쓰기 편한 일관된 화면 부품을 만든다. AGENTS.md 5절(아이 화면 원칙)을 반드시 따른다.

## 할 일

1. Tailwind 테마 토큰: 색(영역별 4색 — 수와 연산, 변화와 관계, 도형과 측정, 자료와 가능성 — + 중립·성공·주의), 글자 크기(본문 18px 이상), 둥근 모서리, 간격.
2. 공통 부품 (`src/components/ui/`):
   - `BigButton` (화면당 하나인 주 행동 버튼, 높이 64px 이상)
   - `Card`, `ProgressBar`, `StageStepper` (5단계 진행 표시: 개념·원리·실생활·응용·심화)
   - `ListenButton` (브라우저 음성 읽기 Web Speech API, 한국어)
   - `FeedbackBubble` (정답·다시 해 보기 메시지. 빨간 X 금지, 부드러운 문구)
   - `MathText` (마크다운 + KaTeX 렌더링)
   - `FractionInput` (분자·분모 두 칸 숫자 패드 입력, 펜·터치 친화)
3. `/dev/ui` 페이지에 모든 부품 견본을 모아 보여 준다(배포 시 보호자만 접근하도록 T08에서 처리).
4. 레이아웃 기준 화면: 태블릿 가로 1180×820, 노트북 1440×900.

## 완료 기준

- [ ] 모든 터치 대상 48×48px 이상
- [ ] `/dev/ui` 를 두 해상도에서 찍은 스크린샷을 PR에 첨부 (Antigravity 브라우저로 확인)
- [ ] `MathText` 가 `$\frac{3}{4}$` 를 올바르게 표시
- [ ] lint·typecheck 통과
