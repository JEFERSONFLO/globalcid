# Task 3 fix round 1 review package

Open findings:

1. Prisma `P2002` from concurrent email creation must map to
   `409 STAFF_EMAIL_ALREADY_EXISTS`.
2. Optional DTO string fields must reject `null` while allowing `undefined`.

Review current fix in:

- `src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts`
- `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`
- `src/admin-staff-administrators-write.spec.ts`
- `task-3-report.md`

Baseline before fix: no catch around transactional create and `@IsOptional()`
on optional strings. Verdict each finding ADDRESSED/NOT ADDRESSED and report
only new Critical/Important breakage from this fix.
