# ExpiryAlert API â€” cURL Examples

## 1. Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"Password123"}'
```

## 2. Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"Password123"}'
```

## 3. List Categories
```bash
curl http://localhost:8080/api/categories \
  -H "Authorization: Bearer <TOKEN>"
```

## 4. Create Document
```bash
curl -X POST http://localhost:8080/api/documents \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Car Insurance",
    "documentNumber": "INS-2026-01",
    "categoryId": 3,
    "issuer": "Acme Insurer",
    "issueDate": "2026-01-01",
    "expiryDate": "2027-01-01",
    "reminderDays": 30,
    "notes": "Renew before year end",
    "renewal": true
  }'
```

## 5. List Notifications & Mark Read
```bash
curl http://localhost:8080/api/notifications -H "Authorization: Bearer <TOKEN>"
curl -X PUT http://localhost:8080/api/notifications/1/read -H "Authorization: Bearer <TOKEN>"
```