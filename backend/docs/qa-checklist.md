# Manual QA Checklist

- [ ] Register returns JWT + user without password field.
- [ ] Duplicate registration (different letter case) returns 409 Conflict.
- [ ] Login rejects wrong password with 401 Unauthorized.
- [ ] Non-admin user receives 403 Forbidden on POST /api/categories and GET /api/users.
- [ ] Document with expiryDate before issueDate returns 400 Bad Request.
- [ ] User A cannot update or delete User B's document (404 Not Found).
- [ ] ReminderJob creates a notification once per (documentId, expiryDate, stage).
- [ ] Marking a notification read sets ead = true.