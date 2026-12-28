# Changelog

All notable changes to the ExpiryAlert backend are documented in this file. 

## [Unreleased]
- Planned: Organizations & employees module
- Planned: Renewal request workflow, activity log, file uploads, and WebSockets
- Planned: Frontend API integration replacing localStorage 

## [1.0.0] - 2026-12-28
### Added
- Spring Boot 3.5.7 / Java 17 backend with MySQL 8 schema auto-initialization
- Stateless JWT authentication (/api/auth/register, /api/auth/login) and BCrypt hashing
- Role-based access control (individual, hr, dmin) and seeded admin bootstrap
- Document CRUD API (/api/documents) with ownership checks
- Category API (/api/categories) with 6 seeded categories
- Notification API (/api/notifications) and scheduled ReminderJob with optional Gmail SMTP
