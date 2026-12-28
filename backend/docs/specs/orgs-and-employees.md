# Spec: Organizations & Employees Module (Planned)

## Goals
Support multi-user HR teams managing compliance documents across employees.

## Planned Entities 
- Organization: id, 
ame, createdAt
- Employee: id, organizationId, userId (nullable), ullName, department, email

## Planned Endpoints
- GET/POST /api/organizations (dmin)
- GET/POST /api/employees (hr, dmin)
- GET /api/employees/{id}/documents (hr, dmin)
