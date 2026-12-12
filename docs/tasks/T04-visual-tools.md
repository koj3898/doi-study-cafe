# T04 시각 조작 도구 3종

- 담당: Antigravity
- 선행 작업: T02
- 브랜치: `feat/T04-visual-tools`

## 목표

콘텐츠 JSON의 `{ "type": "visual", "tool": ..., "config": ... }` 를 받아 그리는 조작형 도구 3종을 만든다. SVG + React, 외부 수학 라이브러리 없이.

## 도구와 config

1. `fraction-bar` (분수 막대)
   - `bars: [[분자, 분모], ...]` 여러 막대를 같은 길이로 위아래 정렬
   - `interactive: true` 면 조각을 눌러 색칠/해제
   - `groupable: true` 면 "묶기" 슬라이더로 n조각씩 묶어 보이기(경계선이 굵어짐). 약분·통분을 눈으로 보이는 핵심 기능
   - 현재 상태를 `onChange({ shaded, denominator })` 로 알림
2. `number-line` (수직선)
   - `min`, `max`, `divisions`(눈금 수), `marks: [[분자, 분모]]`, `draggable: true` 면 점을 끌어 놓기
   - 끌어 놓은 위치를 가장 가까운 눈금 분수로 알림
3. `area-model` (넓이 모형)
   - `rows`, `cols`, `shaded` 직사각형 격자. 분수의 곱셈·통분(가로·세로 분할 겹치기)에 사용
   - `overlay: { rows, cols }` 로 두 분할을 겹쳐 보이기

## 공통 요구

- 펜·손가락 모두로 조작, 조작 대상 48px 이상
- 색은 T02 토큰 사용, 색만으로 정보 전달 금지(무늬·굵기 병행)
- 각 도구에 `aria-label` 과 현재 값 텍스트 표시

## 완료 기준

- [ ] `/dev/ui` 에 세 도구 견본과 예시 노드의 visual config 그대로 렌더한 화면
- [ ] 6/8 막대를 2조각씩 묶으면 3/4로 보이는 것을 스크린샷 또는 짧은 녹화로 PR에 첨부
- [ ] Playwright로 각 도구 기본 조작 1개씩 테스트
