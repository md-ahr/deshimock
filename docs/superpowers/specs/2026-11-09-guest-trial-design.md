# Guest trial generation (design)

## Goal

Let visitors use **Try it** → `/generate` without signing in, with **5 total generation attempts** tracked server-side. After the cap, generation returns a sign-in prompt. Signed-in users keep the existing daily quota and history save flow.

## Approach (recommended)

**Signed HttpOnly cookie** (`dm_guest`) holding `{ id, used }` plus HMAC using `SUPABASE_SERVICE_ROLE_KEY`. Enforced only in `POST /api/generate` and `GET /api/quota`. Complements existing IP rate limits and Turnstile.

| Piece | Behavior |
| --- | --- |
| `proxy.ts` / `gate.ts` | `/generate` is public; history/profile/settings stay protected |
| `POST /api/generate` | No session → guest path: check cookie, 401 when exhausted, increment on successful LLM run |
| `GET /api/quota` | Returns guest or signed-in remaining runs for `QuotaStatus` |
| Workbench UI | Guests: no saved-schema picker, schema name optional, no auto-save; quota copy reflects trial |

## Out of scope

- Resetting guest tries without a new browser profile (acceptable for trial)
- Guest history or reuse (`findSavedRun` stays signed-in only)

## Security

- Cookie is HttpOnly, `SameSite=Lax`, `Secure` in production
- Tampering fails signature verification → treated as new guest (used=0) unless we want strict mode — we reset to new ticket on bad sig to avoid locking users out
- Turnstile + 10/min IP limit remain
