# Spec: Rate Limiting & Audit Logging (Planned)

## Auth Rate Limiting
- Apply per-IP + per-email sliding window limits to POST /api/auth/login and POST /api/auth/register.
- Example starting limits: 10 login attempts / minute / IP, 5 registrations / hour / IP.
- Return 429 Too Many Requests with a Retry-After header when exceeded.

## Audit Log Table (udit_logs)
Track security-sensitive actions:
- id, ctor_user_id, ction, 	arget_type, 	arget_id, metadata_json, created_at

Events to log:
- User role changes (PUT /api/users/{id}/role)
- Category creation and deletion
- Document deletion
- Repeated failed login attempts