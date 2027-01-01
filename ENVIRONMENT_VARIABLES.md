# Environment Variables

Copy `.env.example` to `.env` for local development. **Never commit `.env` files.**

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | MySQL 8+ connection string |
| `TEST_DATABASE_URL` | CI/Tests | Separate test MySQL database URL |
| `NEXT_PUBLIC_APP_URL` | Yes | Canonical app URL for QR codes, reset links, and CSRF origin checks |
| `NEXT_PUBLIC_DEMO_MODE` | No | Shows demo banner when `true` |
| `DEFAULT_PHARMACY_SLUG` | No | Pharmacy slug rendered at `/` |
| `SESSION_SECRET` | Yes | High-entropy secret for production security |
| `SESSION_TTL_HOURS` | No | Session lifetime in hours (default `24`) |
| `COOKIE_SECURE` | Prod | Set `true` behind HTTPS |
| `LOGIN_RATE_LIMIT_MAX` | No | Max attempts per window (default `10`) |
| `LOGIN_RATE_LIMIT_WINDOW_MS` | No | Rate limit window in ms (default `900000`) |
| `UPLOAD_DIR` | No | Local upload path for dev |
| `MAX_UPLOAD_BYTES` | No | Max upload size in bytes (default `2097152`) |
| `SMTP_*` | Optional | SMTP settings for password reset emails |
