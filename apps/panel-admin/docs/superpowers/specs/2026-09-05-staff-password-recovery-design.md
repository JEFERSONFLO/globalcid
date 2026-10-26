# Staff Password Recovery Design

## Goal

Implement the public password-recovery flow for Staff administrators in `reservas-admin-panel` using the existing backend endpoints under `auth/recover-password`.

## User Flow

1. `/recover` accepts an email address and sends `POST auth/recover-password`.
2. `/reset-password` accepts a six-digit code and a new password. It first sends `POST auth/recover-password/validate-code`, then sends `POST auth/recover-password/reset-password` with `{ code, password }`.
3. A successful reset redirects to `/login`. Errors and rate limiting remain visible in the page without leaking account existence.

## Architecture

Recovery code is isolated under `src/features/auth/recover`. A small contract module owns input checks and API-error copy; a service owns the three HTTP calls. Both routes use the existing `PublicRoute`, existing Axios instance, and current light/dark login styling. No Bus endpoints or Bus frontend files are used.

## Constraints

- Use only `auth/recover-password`, `auth/recover-password/validate-code`, and `auth/recover-password/reset-password`.
- Keep `withCredentials` through the existing Axios instance.
- Code must be exactly six numeric digits; the new password must be at least eight characters and match confirmation.
- Do not expose whether an email belongs to a Staff account.

## Verification

Node contract tests cover validation and normalized errors. The project test suite and TypeScript/Vite build validate integration.
