# Security Hardening Checklist

- [ ] Generate a random JWT_SECRET of at least 32 characters (never reuse dev secrets).
- [ ] Set a strong ADMIN_PASSWORD before first startup.
- [ ] Restrict pp.cors.origin to the exact deployed frontend origin.
- [ ] Serve the API behind HTTPS so Bearer tokens are never sent in plaintext.
- [ ] Store database and Gmail app passwords in environment variables or a secret manager.
- [ ] Set spring.sql.init.mode=never in production after applying schema migrations.