# JWT Authentication & Security Flow

## Token Issuance
- Security.token(User) issues an HS256-signed JWT using pp.jwt.secret (JWT_SECRET).
- Subject (sub) is set to the user's lowercase email address.
- Token expiration is 86_400_000 ms (24 hours).

## Request Verification
1. A stateless OncePerRequestFilter reads Authorization: Bearer <token>.
2. Jwts.parser().verifyWith(key) validates the signature and expiration.
3. UserRepo.findByEmail(email) loads the current user and attaches ROLE_<role>.
4. Invalid or expired tokens are ignored so Spring Security returns 401 Unauthorized.

## Password Storage & Admin Bootstrap
- Passwords are hashed with BCryptPasswordEncoder (@JsonIgnore prevents exposure in JSON responses).
- On startup, a CommandLineRunner seeds the admin user (ADMIN_EMAIL / ADMIN_PASSWORD) only if it does not already exist.