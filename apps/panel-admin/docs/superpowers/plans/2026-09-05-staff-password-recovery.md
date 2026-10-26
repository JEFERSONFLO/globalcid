# Staff Password Recovery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add public Staff administrator password recovery pages backed by the existing recovery API.

**Architecture:** A recovery contract and service live under `features/auth/recover`; two public pages consume them. `App.tsx` exposes `/recover` and `/reset-password` using the existing `PublicRoute`.

**Tech Stack:** React 19, TypeScript, React Router, Axios, Node test runner.

**Spec:** `docs/superpowers/specs/2026-09-05-staff-password-recovery-design.md`

## Global Constraints

- Use only the three Staff recovery endpoints defined in the spec.
- Do not modify the Bus frontend.
- Preserve Axios credential handling through `src/services/axiosInstance.ts`.

---

### Task 1: Recovery contract and API service

**Files:**
- Create: `src/features/auth/recover/services/recovery.contract.ts`
- Create: `src/features/auth/recover/services/recovery.contract.test.mjs`
- Create: `src/features/auth/recover/services/recovery.service.ts`

**Interfaces:**
- Produces `isRecoveryCodeValid(code)`, `getRecoveryError(error)`, and API functions `requestRecoveryCode`, `validateRecoveryCode`, `resetRecoveryPassword`.

- [ ] **Step 1: Write the failing contract tests**

```js
assert.equal(isRecoveryCodeValid("123456"), true);
assert.equal(isRecoveryCodeValid("12345a"), false);
```

- [ ] **Step 2: Run the test and confirm it fails because the module is absent.**

- [ ] **Step 3: Implement the validation helpers and API service using `api.post`.**

- [ ] **Step 4: Run the contract test and confirm it passes.**

### Task 2: Public pages and routing

**Files:**
- Create: `src/features/auth/recover/pages/RecoverPasswordPage.tsx`
- Create: `src/features/auth/recover/pages/ResetPasswordPage.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes the Task 1 service functions.
- Produces public `/recover` and `/reset-password` routes.

- [ ] **Step 1: Build the email request page with loading, generic success, and error states.**
- [ ] **Step 2: Build the code/password page with local validation and sequential validate/reset requests.**
- [ ] **Step 3: Register both public routes and preserve login page theme props.**
- [ ] **Step 4: Run the frontend test suite and build.**
