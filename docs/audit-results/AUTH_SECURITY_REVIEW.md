# Auth Security Review

**Last audit:** 2026-12-03
**Auditor:** auth-auditor subagent
**Scope:** `src/auth.ts`, `src/auth.config.ts`, `src/proxy.ts`, `src/actions/auth.ts`, `src/actions/profile.ts` (uncommitted), `src/app/api/auth/{register,verify}/route.ts`, `src/app/(auth)/**`, `src/app/profile/page.tsx`, `src/components/{auth,profile}/**`, `src/lib/{password,tokens,verification,password-reset,email,email-verification,app-url,auth-errors}.ts`, `src/lib/validations/auth.ts`, `src/lib/db/users.ts`, `src/app/dashboard/{layout,page}.tsx`, `prisma/schema.prisma`, `.env.example`. `.env` was not read.

## Summary

The core credential and token handling is solid. Passwords use bcrypt cost 12 with a 72-character cap. Verification and reset tokens are CSPRNG-generated, stored hashed, expiring and single-use, and the two purposes are separated. Profile actions re-check the session themselves. The main gap is that no auth endpoint has rate limiting. Findings: 0 Critical, 1 High, 2 Medium, 2 Low.

| Severity | Count |
|----------|-------|
| Critical | 0 |
| High | 1 |
| Medium | 2 |
| Low | 2 |

## Findings

### [HIGH] No rate limiting or lockout on password checks

- **Location:** `src/auth.ts:17-31` (Credentials `authorize`), `src/actions/auth.ts:48` (`signInWithCredentials`), `src/actions/profile.ts:53` (change password current-password check)
- **Issue:** Nothing throttles failed sign-ins, per account or per IP. A repo-wide search found no rate-limit code. The only throttles are the 60-second cooldowns on verification resend and reset email. The minimum password length is 8, so weak passwords are likely.
- **Attack scenario:** An attacker scripts POSTs to the sign-in server action, or to `/api/auth/callback/credentials`, with a list of common passwords against a known email. Nothing stops them. Each attempt also costs about 250 ms or more of CPU for bcryptjs at cost 12, so the same traffic can exhaust the server. The change-password check has the same weakness for anyone holding a hijacked session, who can use it to recover the plaintext password.
- **Fix:** Add a limiter such as Upstash Redis (the project overview already lists it) keyed on IP and on normalised email. A sliding window of about 5 failures per 15 minutes per email and 20 per IP would do. Apply it in `authorize` and `signInWithCredentials`, and also to `changePassword` and `resetPasswordWithToken`.
- **Reference:** OWASP Authentication Cheat Sheet, "Protect Against Automated Attacks"

### [MEDIUM] No rate limiting on register, forgot password and resend (email abuse)

- **Location:** `src/app/api/auth/register/route.ts:18`, `src/actions/auth.ts:90` and `src/actions/auth.ts:113`
- **Issue:** The per-address 60-second cooldown does not limit total volume. `register` has no throttle at all.
- **Attack scenario:** An attacker loops over thousands of victim addresses. Each address gets one verification email, or one reset email per minute, sent from the project's Resend domain. This spams third parties, burns the Resend quota and can damage the sender's reputation. It also fills the database with unverified accounts.
- **Fix:** Use the same IP-based limiter, with a global daily cap on outbound email.

### [MEDIUM] Account enumeration through register and sign-in timing

- **Location:** `src/app/api/auth/register/route.ts:33-36` and `:46-47`, `src/auth.ts:22-23`
- **Issue:** Register returns an explicit 409 "An account with this email already exists". In `authorize`, an unknown email or a user with no password returns before bcrypt runs, while a real account pays the bcrypt cost, so response time also reveals which emails have accounts. Forgot-password, resend and sign-in errors are otherwise uniform.
- **Attack scenario:** An attacker checks a list of emails against the register endpoint to find which ones have DevStash accounts. This feeds credential stuffing and phishing, and is much more effective without rate limits.
- **Fix:** Pair this with the rate limits above. The 409 is a common usability trade-off, so rate it by how sensitive an account list is for this product. For the timing difference, run `verifyPassword` against a dummy hash when the user is missing. A fully non-enumerating register would reply "check your email" in every case.

### [LOW] Existing sessions survive password change and reset (known trade-off)

- **Location:** `src/actions/profile.ts:57-60`, `src/lib/password-reset.ts:76-86`
- **Issue:** JWT sessions are not invalidated after a password change or reset. This is a documented decision, and the profile page tells the user: "Other signed-in devices stay signed in."
- **Attack scenario:** A user resets their password because they suspect a compromise. An attacker with a stolen session cookie stays signed in until the JWT expires, which is 30 days by default.
- **Fix:** Add a `passwordChangedAt` column and have the `jwt` callback compare it with `token.iat`. Revisit this before launch.

### [LOW] Dashboard data is not scoped to the signed-in user (known interim state)

- **Location:** `src/app/dashboard/layout.tsx:16`, `src/app/dashboard/page.tsx:23`, `src/lib/db/users.ts:9`
- **Issue:** `getDemoUserId()` still supplies the user id for dashboard queries. Any signed-in user sees the demo user's items and collections, and the stats are not their own. `/dashboard` itself is protected by the proxy and the layout's `auth()` check. The record of this feature in `context/current-feature.md` documents it as temporary.
- **Attack scenario:** Any newly registered user sees the demo user's data. This is harmless while the demo account only holds seed data, and it becomes a data leak if real data ever ends up under that account.
- **Fix:** Switch to `session.user.id` before real users store data. Remove `getDemoUserId`.

## Needs Manual Verification

- **Cooldown races.** The resend and reset cooldown checks (`wasRecentlySent`, `wasResetRecentlySent`) read, then send, without a lock. Concurrent requests can send a few extra emails. The impact is minor and is covered by the rate-limit finding.
- **Production env.** Confirm `APP_URL` or `AUTH_URL` is set in production (`getAppUrl` throws if not) and that `EMAIL_VERIFICATION_ENABLED` is unset or `"true"`. With it `"false"`, anyone can register under any email and use it unverified. Takeover is still blocked, because GitHub linking is not enabled and a reset needs inbox access. The risk is account squatting on someone else's email.

## Passed Checks

**Password handling**
- bcryptjs with 12 rounds, and `bcrypt.compare` for checks (`src/lib/password.ts`).
- Passwords capped at 72 characters and at least 8 on register, reset and change (`src/lib/validations/auth.ts`).
- The hash is never sent to the client. `getAccountDetails` strips it and returns only `hasPassword` (`src/lib/db/users.ts`). `authorize` returns only id, email, name and image. Logs record only error objects, never passwords.

**Email verification**
- Tokens are `randomBytes(32)` (256 bits) and only the SHA-256 hash is stored (`src/lib/tokens.ts`).
- Expiry is enforced, tokens are deleted on use, and `sendVerification` replaces older tokens in a transaction (`src/lib/verification.ts`).
- Verification excludes the `password-reset:` prefix. `z.email` rejects a colon, so no user email can start with that prefix.
- Resend returns the same reply for every outcome (`src/actions/auth.ts`).
- The "unverified" error appears only after the password has been checked (`src/auth.ts`).
- The flag defaults to on unless it is exactly `"false"` (`src/lib/email-verification.ts`).

**Password reset**
- The reset token has the same hashing, expiry and replacement as verification, plus a 1-hour TTL and the prefix scope on lookup (`src/lib/password-reset.ts`).
- Single use under concurrent submits is enforced by an atomic `deleteMany` claim before the password update.
- Links are built from `APP_URL` or `AUTH_URL`, never the Host header (`src/lib/app-url.ts`).
- The reset page sets `referrer: "no-referrer"` (`src/app/(auth)/reset-password/page.tsx`).
- The forgot-password reply is uniform, and OAuth-only accounts are skipped silently.

**Profile and account actions**
- Both actions call `auth()` themselves and take the user id from the session, never from form data (`src/actions/profile.ts`).
- Change password verifies the current password first and handles OAuth-only users.
- Delete account requires a typed-email match that is checked on the server. The transaction removes items, tokens and the user, and cascades cover accounts, sessions, collections, tags and activity.
- The user is signed out after deletion. The profile page and dashboard layout handle a deleted user with a stale JWT.

**Session and routing**
- `src/proxy.ts` covers `/dashboard/*` and `/profile`, and the pages and actions also check the session. `/items/[type]` and `/collections` are unprotected stubs that render no user data.
- `getSafeRedirect` accepts only paths starting with `/` and not `//`. NextAuth's default redirect callback prefixes the base URL, so `/\` tricks do not leave the site.
- GitHub is configured without `allowDangerousEmailAccountLinking`. The default `OAuthAccountNotLinked` handling is intact.
- No secrets, tokens or hashes appear in logs or error messages.

## Out of Scope

NextAuth v5 already handles CSRF on its routes, Next.js server action origin checks, session cookie flags and prefixes, JWT signing and encryption, OAuth state, PKCE and nonce, and session token rotation and expiry defaults. None of these were reviewed. The generated Prisma client in `src/generated/**` and style or refactoring concerns were also left out.
