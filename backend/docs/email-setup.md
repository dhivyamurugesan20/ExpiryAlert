# Gmail SMTP Setup Guide

1. Enable 2-Step Verification on your Google account.
2. Generate a 16-character App Password under **Security â†’ App passwords**.
3. Set environment variables:
```powershell
$env:MAIL_USER="your_email@gmail.com"
$env:MAIL_PASSWORD="your_16_char_app_password"
```
4. Enable mail in pplication.properties (or override via CLI/env):
```properties
app.mail.enabled=true
```
5. Restart the backend and wait ~30 seconds for the startup ReminderJob run.