# React Frontend API Integration Guide

The frontend currently uses localStorage. To connect it to this Spring Boot backend (http://localhost:8080):

1. Configure pp.cors.origin to match the frontend dev server (default http://localhost:3000; Vite uses http://localhost:5173).
2. Store the returned JWT from POST /api/auth/login or POST /api/auth/register.
3. Send Authorization: Bearer <token> on every request except /api/auth/**.
4. Replace localStorage helpers with etch calls:
   - Categories: GET /api/categories
   - Documents: GET/POST /api/documents, PUT/DELETE /api/documents/{id}
   - Notifications: GET /api/notifications, PUT /api/notifications/{id}/read
   - Users (admin): GET /api/users, PUT /api/users/{id}/role
5. Clear stored token and redirect to login on HTTP 401.