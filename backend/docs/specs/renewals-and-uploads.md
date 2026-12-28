# Spec: Renewals, File Uploads & WebSockets (Planned)

## Renewal Requests
- POST /api/documents/{id}/renewals to request renewal review.
- PUT /api/renewals/{id} (hr/dmin) to approve/reject and update expiryDate.

## File Attachments
- Store files in object storage (S3/local dev folder) with metadata table document_files.
- Validate MIME type (PDF/PNG/JPG) and max file size (e.g., 10 MB).

## Real-time Notifications
- Add spring-boot-starter-websocket (STOMP) to push new Notification rows to active users.