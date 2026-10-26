# Task 8 fix round 2 review package

Open finding: cached profile identity `['user']` survives logout/global 401,
allowing old actor ID to combine with new permissions.

Required: centralized private query keys; clear profile/session/access/
permission on completed logout and global non-auth 401; preserve cache on
logout network/5xx/403; real QueryClient regression tests.

Review current query client, axios interceptor, logout service, auth/access/
profile hooks, tests and appended report. Verdict ADDRESSED/NOT and only new
Critical/Important breakage.
