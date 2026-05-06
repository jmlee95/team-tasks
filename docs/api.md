# Team-Tasks API

| METHOD | PATH | 설명 | 인증 |
|--------|------|------|------|
| GET | /api/auth/login | Google OAuth 로그인 시작 | 불필요 |
| GET | /api/auth/callback | OAuth 콜백 처리 및 세션 발급 | 불필요 |
| DELETE | /api/auth/logout | 세션 삭제 및 로그아웃 | 필요 |
| GET | /api/tasks | 전체 일감 목록 조회 (status 쿼리 파라미터로 필터) | 필요 |
| POST | /api/tasks | 새 일감 생성 (title · assignee_id) | 필요 |
| PATCH | /api/tasks/[id] | 일감 상태 또는 담당자 수정 | 필요 |
| DELETE | /api/tasks/[id] | 일감 삭제 (관리자 전용) | 필요 |
