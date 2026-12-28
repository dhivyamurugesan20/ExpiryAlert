# Unit & Integration Test Plan

## Unit Tests (planned with JUnit 5 + Mockito)
- Security.token() creates a parseable JWT matching the user email.
- Document.getDaysRemaining() handles future, today, and past expiry dates.
- ReminderJob.run() skips documents outside eminderDays and avoids duplicate dedupeKey.

## Integration Tests (planned with @SpringBootTest + MockMvc / Testcontainers MySQL)
- Auth register/login/duplicate email flow.
- Document CRUD + ownership isolation between two users.
- Admin-only endpoints reject individual and hr roles with 403.
- Notification read endpoint updates persistence and enforces ownership.