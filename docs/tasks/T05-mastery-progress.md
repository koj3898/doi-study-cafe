# T05 숙달도 계산과 진도 저장

- 담당: Codex
- 선행 작업: T03
- 브랜치: `feat/T05-mastery`

## 목표

문제 풀이 기록을 저장하고, 노드별 숙달도와 다음에 할 일(추천)을 계산한다.

## 데이터 (Supabase)

- `profiles`: id, nickname, role(`child` | `parent`), created_at — 실명·학교 저장 금지
- `attempts`: id, child_id, node_id, stage, problem_id, response(jsonb), result(`correct`|`wrong`|`invalid`|`self`), hint_level(0~5), duration_ms, confidence(1~5, nullable), created_at
- `node_progress`: child_id, node_id, mastery(0~100), status(`locked`|`learning`|`mastered`|`review`), current_stage, consecutive_passes, last_studied_at, next_review_at
- Row Level Security: 아이는 자기 행만, 보호자는 연결된 아이 행 읽기만
- 마이그레이션 SQL은 `supabase/migrations/` 에

## 계산 규칙 (v0.1, 값은 `src/lib/engine/config.ts` 상수로)

- 정답 가중치: 힌트 0단계 +12, 1~2단계 +8, 3~5단계 +4, 오답 −6, invalid 0. 범위 0~100.
- 단계 통과는 콘텐츠의 `pass` 기준. 5단계 중 deepen 은 선택.
- mastered: mastery ≥ 80 이고 apply 단계를 연속 2회 통과. (T252 에서 apply 1회 통과로 바뀜)
- 선수 노드가 모두 mastered 이면 다음 노드 `locked` → `learning`. 콘텐츠에 없는 선수 ID는 충족된 것으로 본다.
- 복습: mastered 시점부터 1·3·7·21일 뒤 `next_review_at`. 복습에서 오답이면 간격을 1일로 되돌림. 하루 지날 때마다 mastered 노드 mastery −1(최저 60), 70 미만이면 `review` 로.
- `recommendToday(childId)`: 새 개념 1(learning 중 가장 앞), 복습 1(next_review_at 지난 것 중 가장 오래된), 도전 1(mastered 노드의 deepen 미완료) — 없으면 그 칸은 비움.

## 완료 기준

- [ ] 계산 규칙 각각 단위 테스트 (시간은 주입 가능하게 해서 테스트)
- [ ] 마이그레이션이 빈 Supabase 프로젝트에 적용됨(로컬 Supabase CLI 또는 문서화된 절차)
- [ ] RLS 정책 테스트: 다른 아이 기록 접근 불가
