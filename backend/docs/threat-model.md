# Threat Model Notes (Auth & Ownership)

## Horizontal Privilege Escalation (IDOR)
- **Mitigation:** DocumentController.owned(me, id) verifies d.owner.id.equals(me.id) unless me.role.equals("admin").
- **Mitigation:** NotificationController.read(me, id) verifies x.userId.equals(me.id).
- Missing and unauthorized resources both return 404 Not Found to avoid ID enumeration.

## Vertical Privilege Escalation
- Self-registration always assigns ole = "individual".
- Role changes (PUT /api/users/{id}/role) require ROLE_admin.

## Future Improvements
- Add login rate limiting and token revocation on logout/password reset.
- Add @Transactional ownership checks and audit logging for role updates.