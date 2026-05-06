# Team-Tasks 아키텍처

```
  [Browser]
      │  HTTPS
      ▼
[Vercel] Next.js (Pages + API Routes)
      │  SQL over HTTPS          │  OAuth 2.0
      ▼                          ▼
[Supabase] Postgres + Auth ◄── [Google OAuth]
```
