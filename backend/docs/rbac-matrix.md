# Role-Based Access Control (RBAC) Matrix

| Endpoint | Method | Public | individual | hr | dmin |
| --- | --- | --- | --- | --- | --- |
| /api/auth/register | POST | Yes | Yes | Yes | Yes |
| /api/auth/login | POST | Yes | Yes | Yes | Yes |
| /api/categories | GET | No | Yes | Yes | Yes |
| /api/categories | POST | No | No | No | Yes |
| /api/categories/{id} | DELETE | No | No | No | Yes |
| /api/documents | GET | No | Own only | Own only | All |
| /api/documents | POST | No | Yes | Yes | Yes |
| /api/documents/{id} | PUT/DELETE | No | Own only | Own only | All |
| /api/notifications | GET | No | Own only | Own only | Own only |
| /api/notifications/{id}/read | PUT | No | Own only | Own only | Own only |
| /api/users | GET | No | No | No | Yes |
| /api/users/{id}/role | PUT | No | No | No | Yes |