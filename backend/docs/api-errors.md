# API HTTP Status Codes & Error Reference

| Status | Endpoint(s) | Reason |
| --- | --- | --- |
| 200 OK | All endpoints | Request succeeded |
| 400 Bad Request | /api/documents, /api/auth/*, /api/users/{id}/role | Bean validation failure, expiry date before issue date, or unknown categoryId |
| 401 Unauthorized | Protected endpoints, /api/auth/login | Missing/invalid/expired JWT or invalid login credentials |
| 403 Forbidden | /api/categories (POST/DELETE), /api/users/** | Authenticated user does not have ROLE_admin |
| 404 Not Found | /api/documents/{id}, /api/notifications/{id}/read, /api/users/{id}/role | Resource missing or belongs to another user |
| 409 Conflict | /api/auth/register | Normalized email already exists |