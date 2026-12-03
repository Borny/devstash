# Auth Security Review

**Last audit:** 2026-12-03
**Auditor:** auth-auditor subagent
**Scope:** `src/auth.ts`, `src/auth.config.ts`, `src/proxy.ts`, `src/actions/{auth,profile}.ts`, `src/app/api/auth/{register,verify}/route.ts`, `src/app/(auth)/**`, `src/app/profile/page.tsx`, `src/components/{auth,profile}/**`, `src/lib/{rate-limit,password,tokens,verification,password-reset,email,email-verification,app-url,auth-errors}.ts`, `src/lib/validations/auth.ts`, `src/lib/db/users.ts`, `src/app/dashboard/{layout,page}.tsx`, `prisma/schema.prisma`, `.env.example`. Includes the uncommitted rate-limiting and timing changes on `feature/auth-rate-limiting`. `.env` and `.env.production` were not read.

## Summary

The previous High (no rate limiting on password checks) and the previous rate-limit and timing Mediums are resolved. Sign-in is throttled inside `authorize` before any database or bcrypt work, so it also covers direct POSTs to `/api/auth/callback/credentials`. Register, forgot password, reset password, resend verification and change password are all limited, and `verifyPasswordOrDummy` closes the unknown-email timing gap. The audit found one Medium (no per-IP-only cap, so password spraying across many emails was unthrottled) and three Low items. The Medium was fixed after the audit, before merging (see the note on that finding). Open findings: 0 Critical, 0 High, 0 Medium, 3 Low.

| Severity | Count |
|----------|-------|
| Critical | 0 |
| High | 0 |
| Medium | 0 (1 fixed after audit) |
| Low | 3 |

### Status of previous findings

| Previous finding | Status |
|------------------|--------|
| High: no rate limiting on password checks | Resolved. Sign-in 5/15 min on IP + email (`src/auth.ts:25-27`), change password 5/15 min per user id (`src/actions/profile.ts:50`), reset password 5/15 min per IP. A residual gap is the new Medium below. |
| Medium: no limit on register, forgot password and resend | Largely resolved. Register 3/h and forgot password 3/h per IP. Resend is keyed on IP + email, see the Low on cross-email volume. |
| Medium: enumeration via sign-in timing | Resolved. `verifyPasswordOrDummy` runs a bcrypt compare for unknown and passwordless accounts. |
| Medium: enumeration via register 409 | Accepted trade-off, now bounded to 3 attempts per hour per IP. Remains as a Low. |
| Low: sessions survive password change/reset | Unchanged. Known trade-off. |
| Low: dashboard scoped to demo user | Unchanged. Known interim state. |

## Findings

### [MEDIUM, FIXED AFTER AUDIT] No per-IP cap across emails on sign-in, so password spraying is unthrottled

> **Fixed after this audit, before merging:** added a `signInIp` limiter (30 per 15 min per IP) checked alongside `signIn` in `authorize`. Tested on the dev server against Upstash: 30 failed attempts across 30 different emails from one IP went through, the 31st was blocked with `code=rate_limited`, and a different IP was unaffected. Not re-audited.

- **Location:** `src/auth.ts:25-27`, `src/lib/rate-limit.ts:9` (`signIn` keyed `ip:email`)
- **Issue:** The sign-in limiter key is `IP:email`, so each (IP, email) pair gets its own 5-attempt budget. Nothing limits the total number of sign-in attempts from one IP across different emails. The previous report suggested an additional per-IP limit (about 20 per 15 minutes) and it was not added.
- **Attack scenario:** An attacker with a list of emails (for example from a breach) tries one or two very common passwords against each email from a single IP. Every pair stays under its limit, so nothing is blocked. Each attempt also costs a bcrypt cost-12 compare (including the new dummy compare), so the same traffic works as a CPU drain on the server. Per-account protection is intact, so a targeted attack on one account is stopped.
- **Fix:** Add a second limiter in `authorize` keyed on IP alone, for example 30 to 50 per 15 minutes, checked alongside the existing one.
```ts
// rate-limit.ts LIMITS
signInIp: { requests: 30, window: "15 m" },
// auth.ts, before the existing check
const ipLimit = await checkRateLimit("signInIp", ip);
if (!ipLimit.success) throw new RateLimitedError(ipLimit.reset);
```
- **Reference:** OWASP Authentication Cheat Sheet, "Protect Against Automated Attacks" (credential stuffing and password spraying)

### [LOW] Rate limiting silently disabled when Upstash env vars are missing in production

- **Location:** `src/lib/rate-limit.ts:31-41`, `:67-68`
- **Issue:** If `UPSTASH_REDIS_REST_URL` or `UPSTASH_REDIS_REST_TOKEN` is missing, `getRedis` logs one line and every check returns allowed. Failing open on a Redis outage is a documented choice. A missing configuration in production is a different case, because the app keeps running with no throttling and nobody is alerted beyond a log line.
- **Attack scenario:** A deploy or environment change drops the variables. All the limits above turn off and nothing visibly breaks, so the Medium and High protections are gone unnoticed.
- **Fix:** In production (`NODE_ENV === "production"`), throw at startup or on first use when the variables are missing, and keep the fail-open behaviour only for runtime Redis errors. Alternatively, add a deploy checklist item.

### [LOW] Resend verification and register 409 allow some volume and enumeration (bounded)

- **Location:** `src/actions/auth.ts:119-123`, `src/app/api/auth/register/route.ts:46-48`
- **Issue:** Resend is keyed on IP + email, so one IP can request resends for unlimited different unverified addresses. Each address is still held to the 60-second cooldown and to accounts that exist and are unverified, so the attacker cannot mail arbitrary addresses (forgot password is limited per IP alone). Register still answers 409 for an existing email, a documented UX trade-off, now capped at 3 attempts per hour per IP.
- **Attack scenario:** An attacker who already knows many unverified account emails triggers one verification email to each from a single IP. Impact is small email spam. Separately, the register 409 lets a patient attacker confirm a few emails per hour per IP.
- **Fix:** Add an IP-only limit to resend (for example 10 per 15 minutes) next to the IP + email limit. Revisit the register 409 before launch if an account list is sensitive.

### [LOW] Existing sessions survive password change and reset (known trade-off)

- **Location:** `src/actions/profile.ts:64-67`, `src/lib/password-reset.ts`
- **Issue:** JWT sessions are not invalidated after a password change or reset. This is a documented decision and the profile page tells the user so.
- **Attack scenario:** A user resets their password after a suspected compromise. An attacker holding a stolen session cookie stays signed in until the JWT expires (30 days by default).
- **Fix:** Add a `passwordChangedAt` column and compare it with `token.iat` in the `jwt` callback. Revisit before launch.

### [LOW] Dashboard data is not scoped to the signed-in user (known interim state)

- **Location:** `src/app/dashboard/layout.tsx:16`, `src/app/dashboard/page.tsx:23`, `src/lib/db/users.ts:9`
- **Issue:** `getDemoUserId()` still supplies the user id for dashboard queries, so any signed-in user sees the demo user's items. `/dashboard` itself is protected. The feature history documents this as temporary.
- **Attack scenario:** A newly registered user sees the demo account's data. Harmless with seed data, a leak if real data lands under that account.
- **Fix:** Use `session.user.id` before real users store data, and remove `getDemoUserId`.

## Needs Manual Verification

- **Client IP source in production.** `getClientIp` trusts the first `x-forwarded-for` entry and falls back to the shared `"unknown"` bucket. On Vercel the platform sets this header, so the limits hold. If the app is ever hosted elsewhere or behind a proxy that appends rather than overwrites the header, a client can rotate the header value to bypass every IP-based limit. Confirm the production host overwrites `x-forwarded-for`, and check Vercel's current documentation for the exact behaviour.
- **Production env.** Confirm `APP_URL` or `AUTH_URL` is set (`getAppUrl` throws if not), `EMAIL_VERIFICATION_ENABLED` is unset or `"true"` (with `"false"` anyone can register under any email, which allows account squatting but not takeover), and both Upstash variables are set.
- **Cooldown races.** `wasRecentlySent` and `wasResetRecentlySent` read, then send, without a lock, so concurrent requests can send a few extra emails. Minor, and bounded by the rate limits.

## Passed Checks

**Password handling**
- bcryptjs with 12 rounds, and `bcrypt.compare` for checks (`src/lib/password.ts`).
- Passwords are at least 8 and at most 72 characters on register, reset and change (`src/lib/validations/auth.ts`).
- `verifyPasswordOrDummy` hashes a random unknown value once per instance and compares against it for unknown and passwordless accounts, so response times match (`src/lib/password.ts`).
- The hash never reaches the client: `getAccountDetails` returns only `hasPassword`, and `authorize` returns only id, email, name and image (`src/lib/db/users.ts`, `src/auth.ts`). Logs record error objects only.

**Rate limiting**
- Sign-in is limited inside `authorize`, before the DB lookup and bcrypt, so the form and the raw callback endpoint are both covered (`src/auth.ts`).
- The counter is cleared only after a correct password, and only for that IP + email key, so a successful login cannot reset a victim's counter.
- Register, forgot password, reset password and resend are limited before any email or hash work. Register returns 429 with `Retry-After`. Change password is keyed on the session user id (`src/actions/*.ts`, `src/app/api/auth/register/route.ts`).
- Limited and non-limited responses on resend and forgot-password do not depend on whether the account exists (the key does not involve account state).
- Keys are lowercased and prefixed per environment (`src/lib/rate-limit.ts`).

**Email verification**
- Tokens are `randomBytes(32)` and only the SHA-256 hash is stored (`src/lib/tokens.ts`).
- Expiry is enforced, tokens are deleted on use, and `sendVerification` replaces older tokens in a transaction (`src/lib/verification.ts`).
- Verification ignores the `password-reset:` prefix, and `z.email` rejects a colon, so a user email cannot start with it.
- Resend returns the same reply for every outcome. The "unverified" error appears only after the password is correct (`src/actions/auth.ts`, `src/auth.ts`).
- The flag defaults to on unless set to exactly `"false"` (`src/lib/email-verification.ts`).

**Password reset**
- Same hashing, replacement and expiry as verification, with a 1-hour TTL and the prefix scope on lookup (`src/lib/password-reset.ts`).
- Single use under concurrent submits is enforced by an atomic `deleteMany` claim before the password update.
- Links are built from `APP_URL` or `AUTH_URL`, never the Host header (`src/lib/app-url.ts`). The reset page sets `referrer: "no-referrer"`.
- The forgot-password reply is uniform and OAuth-only accounts are skipped silently.

**Profile and account actions**
- Both actions call `auth()` themselves and take the user id from the session, never from form data (`src/actions/profile.ts`).
- Change password verifies the current password first, is rate limited, and handles OAuth-only users.
- Delete account requires a typed-email match checked on the server, removes items, tokens and the user in one transaction (cascades cover the rest), and signs the user out.

**Session and routing**
- `src/proxy.ts` covers `/dashboard/*` and `/profile`, and the pages and actions also check the session.
- `getSafeRedirect` accepts only paths starting with `/` and not `//`.
- GitHub is configured without `allowDangerousEmailAccountLinking`.
- No secrets, tokens or hashes appear in logs or error messages. The rate limit messages reveal only a wait time.

## Out of Scope

NextAuth v5 already handles CSRF on its routes, Next.js server action origin checks, session cookie flags and prefixes, JWT signing and encryption, OAuth state, PKCE and nonce, and session token rotation and expiry defaults. None of these were reviewed. The generated Prisma client in `src/generated/**` and style or refactoring concerns were also left out.
