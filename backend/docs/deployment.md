# Build & Deployment Runbook

## Local Maven Run
```powershell
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="at_least_32_characters_random_secret"
$env:ADMIN_PASSWORD="strong_admin_password"
mvn spring-boot:run
```

## Docker Compose Run
```bash
cp .env.example .env
# edit .env with your secrets
docker compose up --build -d
```

## Production Checklist
1. Build JAR with mvn -B -DskipTests package.
2. Run with --spring.profiles.active=prod.
3. Provide DB_URL, DB_USER, DB_PASSWORD, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, and CORS_ORIGIN.
4. Verify logs show no schema or auth bootstrap errors.