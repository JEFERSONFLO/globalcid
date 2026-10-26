# Context Folder Reorganization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganize DTOs, interfaces, use cases, repository contracts, and Prisma implementations under the established `admin`, `app`, and `panelbus` contexts without changing application behavior or DTO internals.

**Architecture:** Preserve the existing layered architecture and functional subfolders. Move only files whose consumers establish a single context; leave multi-context and not-yet-defined areas in place. Keep domain repository contracts separate from Prisma implementations while aligning their contextual paths.

**Tech Stack:** NestJS, TypeScript, Prisma, Jest, pnpm, PowerShell

## Global Constraints

- Only `admin`, `app`, and `panelbus` are defined contexts in this migration.
- Do not create final structures for `drivers`, `common`, `public`, `shared`, or `sunat`.
- Do not modify business logic, endpoints, Prisma schema, or migrations.
- Do not change any property, type, default value, decorator, optionality, nullability, inheritance, constructor, or method inside a DTO class.
- Prefer folder and filename renames; rename exported DTO classes only for objective ambiguity and update every consumer.
- Do not duplicate files used by multiple contexts.
- Keep multi-context files in their current neutral location.
- Use lowercase `kebab-case` for renamed folders and filenames.
- Do not run the repository's `lint` script because it includes `--fix`; invoke ESLint directly without `--fix`.
- The checkout currently has `.git__` instead of an active `.git`; skip commit steps unless Git is restored by the user.

---

### Task 1: Capture the baseline and migration evidence

**Files:**
- Reference: `docs/superpowers/specs/2026-07-25-context-folder-reorganization-design.md`
- Create: `docs/superpowers/reports/2026-07-25-context-folder-migration-map.md`
- Verify: `package.json`
- Verify: `tsconfig.json`

**Interfaces:**
- Consumes: Current import graph under `src/`.
- Produces: An explicit source-to-destination migration table and a list of intentionally unmoved multi-context files.

- [ ] **Step 1: Record the current compilation result**

Run:

```powershell
pnpm exec tsc --noEmit --incremental false
```

Expected: record the exit code and all pre-existing diagnostics in the migration report. Do not treat a pre-existing diagnostic as caused by later file moves.

- [ ] **Step 2: Record DTO source hashes**

Run:

```powershell
Get-ChildItem src\aplication\dtos -Recurse -File -Filter *.ts |
  ForEach-Object {
    $relative = [IO.Path]::GetRelativePath((Get-Location).Path, $_.FullName)
    $hash = (Get-FileHash -Algorithm SHA256 -LiteralPath $_.FullName).Hash
    "$relative`t$hash"
  } | Sort-Object
```

Copy the complete output into the report under `DTO hashes before migration`.
These hashes prove that moving and renaming DTO files did not alter their
contents.

- [ ] **Step 3: Build the consumer inventory**

Run:

```powershell
rg -n "aplication/dtos|aplication/interfaces|aplication/use-cases|domain/repositories|persistence/prisma" src -g "*.ts"
```

For every move listed in Tasks 2–6, add one row to the report with:
`source`, `destination`, `context`, and `consumer evidence`.

- [ ] **Step 4: Record the intentionally neutral groups**

List these as intentionally unmoved unless the inventory proves exclusive use:

```text
dtos/BusSubscriptionsPanel
dtos/CompanyTenant
dtos/devices
interfaces/BusSubscriptionsPanel
domain/repositories/auth
domain/repositories/BusSubscriptionsPanel
domain/repositories/CompanyTenant
domain/repositories/devices
infrastructure/persistence/prisma/selects
```

Expected: each neutral group has evidence of multiple contexts or an explicit
out-of-scope reason.

---

### Task 2: Reorganize application DTOs without changing DTO contents

**Files:**
- Move: `src/aplication/dtos/routes/**` → `src/aplication/dtos/admin/routes/**`
- Move: `src/aplication/dtos/company/**` → `src/aplication/dtos/admin/company/**`
- Move: `src/aplication/dtos/NotificationAdmin/**` → `src/aplication/dtos/admin/notification-admin/**`
- Move: `src/aplication/dtos/reset-password.dto.ts` → `src/aplication/dtos/admin/auth/reset-password.dto.ts`
- Move: `src/aplication/dtos/validateCode.dto.ts` → `src/aplication/dtos/admin/auth/validate-code.dto.ts`
- Move: `src/aplication/dtos/account/**` → `src/aplication/dtos/app/account/**`
- Move: `src/aplication/dtos/chat/**` → `src/aplication/dtos/app/chat/**`
- Move: `src/aplication/dtos/credits/**` → `src/aplication/dtos/app/credits/**`
- Move: `src/aplication/dtos/driver/**` → `src/aplication/dtos/app/driver/**`
- Move: `src/aplication/dtos/location/**` → `src/aplication/dtos/app/location/**`
- Move: `src/aplication/dtos/notification/**` → `src/aplication/dtos/app/notification/**`
- Move: `src/aplication/dtos/payments/**` → `src/aplication/dtos/app/payments/**`
- Move: `src/aplication/dtos/reservation/**` → `src/aplication/dtos/app/reservation/**`
- Move: `src/aplication/dtos/trip/**` → `src/aplication/dtos/app/trip/**`
- Move: `src/aplication/dtos/user/**` → `src/aplication/dtos/app/user/**`
- Move: `src/aplication/dtos/register.dto.ts` → `src/aplication/dtos/app/auth/register.dto.ts`
- Move: `src/aplication/dtos/CashRegister/**` → `src/aplication/dtos/panelbus/cash-register/**`
- Move: `src/aplication/dtos/CompanyPaymentGateway/**` → `src/aplication/dtos/panelbus/company-payment-gateway/**`
- Move: `src/aplication/dtos/DashaboardBus/**` → `src/aplication/dtos/panelbus/dashboard-bus/**`
- Move: `src/aplication/dtos/Facturacion/**` → `src/aplication/dtos/panelbus/facturacion/**`
- Move: `src/aplication/dtos/facturadorprovisor/**` → `src/aplication/dtos/panelbus/facturador-provisor/**`
- Move: `src/aplication/dtos/layout/**` → `src/aplication/dtos/panelbus/layout/**`
- Modify: every `src/**/*.ts` import of the moved DTOs
- Verify: every moved DTO against the hashes captured in Task 1

**Interfaces:**
- Consumes: Existing DTO exports with their current class bodies.
- Produces: The same exports at contextual paths; no DTO body changes.

- [ ] **Step 1: Confirm each proposed DTO group has one context**

Run `rg -n` for every source path above. If a source has consumers in multiple
contexts, remove that move from the migration map and leave the source in
place. Do not duplicate it.

- [ ] **Step 2: Move the approved DTO files**

Use filesystem moves that preserve file bytes. Merge into existing `admin`,
`app`, and `panelbus` directories without replacing existing files.

- [ ] **Step 3: Normalize only confusing DTO filenames**

Apply these rules without editing class bodies:

```text
validateCode.dto.ts                         -> validate-code.dto.ts
CompanyPaymentGateway.dto.ts                -> company-payment-gateway.dto.ts
Auth.DashboardBus.repository-like casing    -> lowercase kebab-case filename
files ending in .use-case.ts under dtos     -> descriptive *.dto.ts
files ending in .dt under dtos              -> descriptive *.dto.ts
DTO filenames without .dto.ts               -> descriptive *.dto.ts
```

Before each rename, inspect the exported class and select a filename that
describes that class. Do not rename properties, decorators, types, or values.

- [ ] **Step 4: Update all DTO imports**

Run:

```powershell
rg -n "aplication/dtos/(routes|company|NotificationAdmin|account|chat|credits|driver|location|notification|payments|reservation|trip|user|CashRegister|CompanyPaymentGateway|DashaboardBus|Facturacion|facturadorprovisor|layout)|aplication/dtos/(register|reset-password|validateCode)" src -g "*.ts"
```

Expected: no live imports remain for paths that were moved.

- [ ] **Step 5: Prove DTO content immutability**

Recompute SHA-256 for each destination and compare it with its source hash from
Task 1. A filename-only move must have the same hash. If a DTO hash differs,
restore its original content before continuing.

- [ ] **Step 6: Compile after DTO moves**

Run:

```powershell
pnpm exec tsc --noEmit --incremental false
```

Expected: no new missing-module, missing-export, or decorator/type diagnostics
relative to Task 1.

---

### Task 3: Reorganize application interfaces and remaining use cases

**Files:**
- Move: `src/aplication/interfaces/chat/**` → `src/aplication/interfaces/app/chat/**`
- Move: `src/aplication/interfaces/driver/**` → `src/aplication/interfaces/app/driver/**`
- Move: `src/aplication/interfaces/payments/**` → `src/aplication/interfaces/app/payments/**`
- Move: `src/aplication/interfaces/reservation/**` → `src/aplication/interfaces/app/reservation/**`
- Move: `src/aplication/interfaces/trips/**` → `src/aplication/interfaces/app/trips/**`
- Move: `src/aplication/interfaces/user/**` → `src/aplication/interfaces/app/user/**`
- Move: `src/aplication/interfaces/company/**` → `src/aplication/interfaces/admin/company/**`
- Move: `src/aplication/use-cases/auth/register-driver-account.use-case.ts` → `src/aplication/use-cases/app/auth/register-driver-account.use-case.ts`
- Move: `src/aplication/use-cases/Reservations/reservations.use-case.ts` → `src/aplication/use-cases/app/reservations/reservations.use-case.ts`
- Move: `src/aplication/use-cases/facturadorprovisor/facturadorprovisor.use-case.ts` → `src/aplication/use-cases/panelbus/facturador-provisor/facturador-provisor.use-case.ts`
- Modify: every `src/**/*.ts` import of these files
- Leave: `src/aplication/use-cases/files/**`
- Leave: `src/aplication/use-cases/sunat/**`

**Interfaces:**
- Consumes: Existing exported TypeScript interfaces and use-case classes.
- Produces: Identical exports at contextual paths.

- [ ] **Step 1: Verify exclusivity from consumers**

Run:

```powershell
rg -n "aplication/interfaces/(chat|driver|payments|reservation|trips|user|company)|aplication/use-cases/(auth/register-driver-account|Reservations|facturadorprovisor)" src -g "*.ts"
```

Expected: each move has consumers in only its target context. Leave any
multi-context interface in its current location.

- [ ] **Step 2: Move files and update imports**

Preserve exported symbols and internal logic. Normalize only the folder and
filename casing shown in the file list.

- [ ] **Step 3: Search for stale paths**

Run the command from Step 1 again.

Expected: zero results for every source path that was moved.

- [ ] **Step 4: Compile**

Run:

```powershell
pnpm exec tsc --noEmit --incremental false
```

Expected: no new diagnostics relative to the baseline.

---

### Task 4: Reorganize domain repository contracts

**Files:**
- Move: `src/domain/repositories/company/**` → `src/domain/repositories/admin/company/**`
- Move: `src/domain/repositories/notificationAdmin/**` → `src/domain/repositories/admin/notification-admin/**`
- Move: `src/domain/repositories/routes/**` → `src/domain/repositories/admin/routes/**`
- Move: `src/domain/repositories/account.repository.ts` → `src/domain/repositories/app/account/account.repository.ts`
- Move: `src/domain/repositories/chat/**` → `src/domain/repositories/app/chat/**`
- Move: `src/domain/repositories/credits/**` → `src/domain/repositories/app/credits/**`
- Move: `src/domain/repositories/driver/**` → `src/domain/repositories/app/driver/**`
- Move: `src/domain/repositories/location/**` → `src/domain/repositories/app/location/**`
- Move: `src/domain/repositories/notification/**` → `src/domain/repositories/app/notification/**`
- Move: `src/domain/repositories/Payments/**` → `src/domain/repositories/app/payments/**`
- Move: `src/domain/repositories/Reservations/**` → `src/domain/repositories/app/reservations/**`
- Move: `src/domain/repositories/score/**` → `src/domain/repositories/app/score/**`
- Move: `src/domain/repositories/trip/**` → `src/domain/repositories/app/trip/**`
- Move: `src/domain/repositories/user/**` → `src/domain/repositories/app/user/**`
- Move: `src/domain/repositories/vehicle/**` → `src/domain/repositories/app/vehicle/**`
- Move: `src/domain/repositories/DashaboardBus/**` → `src/domain/repositories/panelbus/dashboard-bus/**`
- Move: `src/domain/repositories/notificationsCompanyTenant/**` → `src/domain/repositories/panelbus/notifications-company-tenant/**`
- Modify: every `src/**/*.ts` import of the moved contracts

**Interfaces:**
- Consumes: Existing repository abstract classes/interfaces.
- Produces: The same contracts under contextual paths.

- [ ] **Step 1: Verify contract consumers and implementations**

For each contract, search both direct imports and `implements` clauses. A
contract used by more than one context stays neutral even if one implementation
already sits in a context folder.

- [ ] **Step 2: Move exclusive contracts**

Do not change method names, parameters, return types, abstract classes, tokens,
or exported symbols.

- [ ] **Step 3: Update imports and verify old paths are gone**

Run:

```powershell
rg -n "domain/repositories/(company|notificationAdmin|routes|account\.repository|chat|credits|driver|location|notification|Payments|Reservations|score|trip|user|vehicle|DashaboardBus|notificationsCompanyTenant)" src -g "*.ts"
```

Expected: no stale imports for moved contracts.

- [ ] **Step 4: Compile**

Run:

```powershell
pnpm exec tsc --noEmit --incremental false
```

Expected: no new diagnostics relative to the baseline.

---

### Task 5: Align Prisma implementations with repository contexts

**Files:**
- Move: `src/infrastructure/persistence/prisma/company/**` → `src/infrastructure/persistence/prisma/admin/company/**`
- Move: `src/infrastructure/persistence/prisma/notificationAdmin/**` → `src/infrastructure/persistence/prisma/admin/notification-admin/**`
- Move: `src/infrastructure/persistence/prisma/routes/**` → `src/infrastructure/persistence/prisma/admin/routes/**`
- Move: `src/infrastructure/persistence/prisma/account.repository.ts` → `src/infrastructure/persistence/prisma/app/account/account.repository.ts`
- Move: `src/infrastructure/persistence/prisma/Chat/**` → `src/infrastructure/persistence/prisma/app/chat/**`
- Move: `src/infrastructure/persistence/prisma/driver/**` → `src/infrastructure/persistence/prisma/app/driver/**`
- Move: `src/infrastructure/persistence/prisma/location/**` → `src/infrastructure/persistence/prisma/app/location/**`
- Move: `src/infrastructure/persistence/prisma/notification/**` → `src/infrastructure/persistence/prisma/app/notification/**`
- Move: `src/infrastructure/persistence/prisma/Payments/**` → `src/infrastructure/persistence/prisma/app/payments/**`
- Move: `src/infrastructure/persistence/prisma/Reservations/**` → `src/infrastructure/persistence/prisma/app/reservations/**`
- Move: `src/infrastructure/persistence/prisma/score/**` → `src/infrastructure/persistence/prisma/app/score/**`
- Move: `src/infrastructure/persistence/prisma/trip/**` → `src/infrastructure/persistence/prisma/app/trip/**`
- Move: `src/infrastructure/persistence/prisma/user/**` → `src/infrastructure/persistence/prisma/app/user/**`
- Move: `src/infrastructure/persistence/prisma/vehicle/**` → `src/infrastructure/persistence/prisma/app/vehicle/**`
- Move: `src/infrastructure/persistence/prisma/CashRegister/**` → `src/infrastructure/persistence/prisma/panelbus/cash-register/**`
- Move: `src/infrastructure/persistence/prisma/CompanyPaymentGateway/**` → `src/infrastructure/persistence/prisma/panelbus/company-payment-gateway/**`
- Move: `src/infrastructure/persistence/prisma/DashaboardBus/**` → `src/infrastructure/persistence/prisma/panelbus/dashboard-bus/**`
- Move: `src/infrastructure/persistence/prisma/facturadorprovisor/**` → `src/infrastructure/persistence/prisma/panelbus/facturador-provisor/**`
- Move: `src/infrastructure/persistence/prisma/layout/**` → `src/infrastructure/persistence/prisma/panelbus/layout/**`
- Move: `src/infrastructure/persistence/prisma/notificationsCompanyTenant/**` → `src/infrastructure/persistence/prisma/panelbus/notifications-company-tenant/**`
- Modify: `src/infrastructure/persistence/prisma/persistence.module.ts`
- Modify: every `src/**/*.ts` import of the moved implementations

**Interfaces:**
- Consumes: Repository contracts from Task 4 and the existing Prisma client.
- Produces: Identical NestJS providers and Prisma implementations at contextual paths.

- [ ] **Step 1: Verify every implementation's context**

Inspect its implemented repository contract, module provider registration, and
use-case injection. Leave multi-context implementations and `selects` neutral.

- [ ] **Step 2: Move exclusive Prisma implementations**

Do not modify query logic, transactions, Prisma calls, constructor injection,
or exported class names.

- [ ] **Step 3: Update provider and import paths**

Update `persistence.module.ts` and all direct imports. Preserve every existing
provider, token, `useClass`, export, and module dependency.

- [ ] **Step 4: Verify provider parity**

Compare the provider/export class-name lists before and after the edit:

```powershell
rg -n "providers:|exports:|provide:|useClass:" src/infrastructure/persistence/prisma/persistence.module.ts
```

Expected: only import paths differ; provider identities and counts are
unchanged.

- [ ] **Step 5: Compile**

Run:

```powershell
pnpm exec tsc --noEmit --incremental false
```

Expected: no new diagnostics relative to the baseline.

---

### Task 6: Split context-specific files from mixed legacy groups

**Files:**
- Inspect: `src/aplication/dtos/CompanyTenant/**`
- Inspect: `src/aplication/dtos/BusSubscriptionsPanel/**`
- Inspect: `src/aplication/dtos/devices/**`
- Inspect: `src/domain/repositories/CompanyTenant/**`
- Inspect: `src/domain/repositories/BusSubscriptionsPanel/**`
- Inspect: `src/domain/repositories/auth/**`
- Inspect: `src/domain/repositories/devices/**`
- Inspect: `src/infrastructure/persistence/prisma/CompanyTenant/**`
- Inspect: `src/infrastructure/persistence/prisma/BusSubscriptionsPanel/**`
- Inspect: `src/infrastructure/persistence/prisma/Auth/**`
- Inspect: `src/infrastructure/persistence/prisma/devices/**`

**Interfaces:**
- Consumes: Mixed groups deliberately excluded from bulk moves.
- Produces: Only provably exclusive individual files moved; genuinely shared files stay neutral.

- [ ] **Step 1: Classify every file individually**

Use:

```powershell
rg -n "CompanyTenant|BusSubscriptionsPanel|/Auth/|/auth/|/devices/" src -g "*.ts"
```

Record each file and all consumers in the migration report.

- [ ] **Step 2: Move only exclusive individual files**

Examples of valid evidence:

```text
only presentation/rest/panelbus consumers -> panelbus
only presentation/rest/admin consumers    -> admin
only presentation/rest/app consumers      -> app
two or more context consumers              -> remain neutral
```

Do not move a parent directory if it contains files with different context
classifications.

- [ ] **Step 3: Handle the shared login contract correctly**

Keep `src/domain/repositories/auth/login.repository.ts` neutral while its admin
and app Prisma implementations remain in their respective context folders.
Do not duplicate `LoginRepository`.

- [ ] **Step 4: Update imports and compile**

Run:

```powershell
pnpm exec tsc --noEmit --incremental false
```

Expected: no new diagnostics relative to the baseline.

---

### Task 7: Remove stale paths and verify the complete migration

**Files:**
- Modify: `docs/superpowers/reports/2026-07-25-context-folder-migration-map.md`
- Verify: all `src/**/*.ts`
- Test: `src/**/*.spec.ts`
- Test: `test/**/*.ts`

**Interfaces:**
- Consumes: All contextual moves from Tasks 2–6.
- Produces: Verified contextual structure and final migration report.

- [ ] **Step 1: Check the top-level structure**

Run:

```powershell
$layers = @(
  'src\aplication\dtos',
  'src\aplication\interfaces',
  'src\aplication\use-cases',
  'src\domain\repositories',
  'src\infrastructure\persistence\prisma'
)
foreach ($layer in $layers) {
  $missing = @('admin','app','panelbus') |
    Where-Object { -not (Test-Path (Join-Path $layer $_)) }
  if ($missing) { throw "$layer missing: $($missing -join ', ')" }
}
```

Expected: exit code 0.

- [ ] **Step 2: Search for all stale source paths**

Search all legacy roots included in the migration:

```powershell
rg -n "aplication/dtos/(routes|company|NotificationAdmin|account|chat|credits|driver|location|notification|payments|reservation|trip|user|CashRegister|CompanyPaymentGateway|DashaboardBus|Facturacion|facturadorprovisor|layout)|aplication/dtos/(register|reset-password|validateCode)|aplication/interfaces/(chat|driver|payments|reservation|trips|user|company)|aplication/use-cases/(auth/register-driver-account|Reservations|facturadorprovisor)|domain/repositories/(company|notificationAdmin|routes|account\.repository|chat|credits|driver|location|notification|Payments|Reservations|score|trip|user|vehicle|DashaboardBus|notificationsCompanyTenant)|persistence/prisma/(company|notificationAdmin|routes|account\.repository|Chat|driver|location|notification|Payments|Reservations|score|trip|user|vehicle|CashRegister|CompanyPaymentGateway|DashaboardBus|facturadorprovisor|layout|notificationsCompanyTenant)" src test -g "*.ts"
```

Expected: zero matches for every moved path.

- [ ] **Step 3: Confirm DTO content hashes**

For every DTO mapping, compare the destination SHA-256 with the source hash
captured in Task 1.

Expected: all hashes match. Class renames are not required by this plan; if one
was approved separately, document its expected hash difference and prove that
only the class identifier changed.

- [ ] **Step 4: Run a clean build**

Run:

```powershell
pnpm run build
```

Expected: exit code 0. If baseline compilation had diagnostics, demonstrate
that none are new and report the build as pre-existing failure rather than
claiming success.

- [ ] **Step 5: Run tests serially**

Run:

```powershell
pnpm test -- --runInBand
```

Expected: all existing tests pass, or only failures already reproduced before
the migration remain.

- [ ] **Step 6: Run ESLint without automatic fixes**

Run:

```powershell
pnpm exec eslint "{src,apps,libs,test}/**/*.ts"
```

Expected: no new errors caused by moved paths or imports. Do not invoke
`pnpm run lint`, because that script mutates files with `--fix`.

- [ ] **Step 7: Finalize the migration report**

Record:

- every completed source-to-destination move;
- every intentionally neutral file and why it stayed;
- every filename rename;
- DTO hash comparison result;
- build, test, and lint commands with exit codes;
- any pre-existing failure clearly separated from migration regressions.

- [ ] **Step 8: Commit when Git is available**

If the user restores `.git`, run:

```powershell
git add src docs/superpowers
git commit -m "refactor: organize backend layers by context"
```

If `.git` is still unavailable, skip this step and report that no commit was
created.
