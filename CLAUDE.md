@AGENTS.md

## 기술 스택과 아키텍처

- **스택**: Next.js (Vercel) · Supabase (Postgres + Auth) · Google OAuth
- **API base path**: `/api` — 버전 prefix 금지
- **인증**: Google OAuth → Supabase 세션 발급, 미인증 요청은 401 반환
- **DB**: `tasks` 단일 테이블, status는 text check `'todo' | 'done'`
- **MVP 헌장**: 단일 테이블 · 기능 5개 이하 · 1일 안에 구현 가능한 분량
- **금지**: ENUM · 인덱스 · 트리거 · RLS · 메시지 큐 · 캐시 · WebSocket · 마이크로서비스

상세는 docs/architecture.md · docs/api.md · docs/db.md · docs/requirements.md 참조.

## 도메인 용어

- **일감**: `tasks` 테이블의 작업 단위 (= task)
- **담당자**: `assignee_id` — `auth.users`를 참조하는 배정된 사용자
- **상태**: `status` 컬럼 — `'todo'`(할당됨·진행 중) / `'done'`(완료) 두 값만 허용
