# DOI STUDY CAFE

초등 5학년부터 중학교 3학년까지, 아이가 스스로 계획하고 배우는 자기주도 수학 학습 웹입니다.

- 구축 플랜: [docs/plan.md](docs/plan.md)
- AI 도구 공통 규칙: [AGENTS.md](AGENTS.md)
- 학습 콘텐츠 형식: [docs/content-schema.md](docs/content-schema.md)
- 1단계 작업 명세: [docs/tasks/](docs/tasks/)

## 작업 방식

1. Claude가 `docs/tasks/` 에 작업 명세(T-번호)를 올립니다.
2. 담당 도구(Codex 또는 Antigravity)에 "docs/tasks/T01-....md 명세대로 구현하고 PR을 열어 줘"라고 요청합니다.
3. Claude가 PR을 리뷰하고, 보호자가 병합을 승인합니다.

## 1단계 작업 순서

| 순서 | 명세 | 담당 | 먼저 끝나야 하는 작업 |
| --- | --- | --- | --- |
| 1 | T01 프로젝트 뼈대 | Codex | - |
| 2 | T02 디자인 시스템·공통 UI | Antigravity | T01 |
| 2 | T03 채점 엔진·콘텐츠 로더 | Codex | T01 |
| 3 | T04 시각 도구 3종 | Antigravity | T02 |
| 3 | T05 숙달도·진도 저장 | Codex | T03 |
| 4 | T06 5단계 학습 화면 | Antigravity | T03, T04 |
| 5 | T07 홈(오늘) 화면 | Antigravity | T05, T06 |
| 6 | T08 통합 테스트·화면 검증 | Codex · Antigravity | T07 |

T02와 T03, T04와 T05는 동시에 진행할 수 있습니다.
