# Troubleshooting Guide

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Could not resolve placeholder 'DB_PASSWORD' | Missing env var | Set DB_PASSWORD, JWT_SECRET, and ADMIN_PASSWORD |
| WeakKeyException on startup | JWT_SECRET shorter than 32 bytes | Use a random secret of 32+ characters |
| Communications link failure | MySQL 8 not running or wrong port | Start MySQL on localhost:3306 |
| 401 on all protected calls | Missing/expired Bearer token | Re-login via POST /api/auth/login |
| CORS error from React dev server | Mismatched origin | Check pp.cors.origin matches frontend URL |
| Emails not sent | pp.mail.enabled=false or invalid SMTP password | Enable mail and use a Gmail App Password |