# Task 8 review package

No Git diff. Review Task 8 brief/report and current frontend:

- AdminPage and canonical Staff types/contracts/hooks
- three new dialogs
- route permission
- contract tests/package test script

Baseline: AdminPage used local arrays and simulated actions; dialogs absent.

Critical context: `/admin/my/access` returns role+permissions but not accountId.
Existing frontend profile endpoint/hook may expose current StaffAccount `id`.
Implementation reportedly hides all lifecycle actions if access.accountId is
missing. Determine whether this satisfies the required usable action flow or is
a spec gap, and whether the current ID should be composed from existing
profile/session data without backend scope expansion.

Review exact functionality, authorization, self-action safety, filters/page
preservation, dialog accessibility, error behavior and test honesty.
