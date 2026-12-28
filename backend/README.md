# ExpiryAlert backend (Java 17, Spring Boot, MySQL 8)

## Run
Set environment variables, then `mvn spring-boot:run` (http://localhost:8080).
PowerShell:

    $env:DB_PASSWORD="your mysql password"
    $env:JWT_SECRET="any random text of at least 32 characters"
    $env:ADMIN_PASSWORD="choose an admin password"
    mvn spring-boot:run

The database and tables are created automatically (src/main/resources/schema.sql).
Email: set app.mail.enabled=true, MAIL_USER and MAIL_PASSWORD (Gmail app password).

## APIs (send `Authorization: Bearer <token>` except for auth)
- POST /api/auth/register {name,email,password}; POST /api/auth/login {email,password}
- GET, POST /api/documents; PUT, DELETE /api/documents/{id}
  body: {title,documentNumber,categoryId,issuer,issueDate,expiryDate,reminderDays,notes,renewal}
- GET /api/categories; POST, DELETE (admin)
- GET /api/notifications; PUT /api/notifications/{id}/read
- GET /api/users; PUT /api/users/{id}/role {role} (admin)

## Not yet included
Employees, organizations, renewal requests, activity log, file upload, WebSocket,
and the React connection (frontend still uses localStorage).
