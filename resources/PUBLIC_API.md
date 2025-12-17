# Transcendence Public API

Public, API-key–protected endpoints for reading public data and performing limited admin operations.

- Base URL: `https://<host>:<port>/api/public`
  - In the dev setup: `https://localhost:1025/api/public`
- Docs (Swagger UI): `https://localhost:1025/api/public/redocs`
  - Click “Authorize” and enter your API key in `X-API-Key` to use Try it out.
- Authentication: HTTP header `X-API-Key: <YOUR_KEY>`
  - Two keys are supported via env:
    - `PUBLIC_API_KEY` (read access to public endpoints)
    - `PUBLIC_ADMIN_API_KEY` (read + admin-only write endpoints)
- Rate limits (per API key):
  - Reads: 60 requests per minute
  - Writes: 10 requests per minute

## Endpoints

All endpoints require the `X-API-Key` header. Admin-only routes require the admin key.

### GET /users
List users (public fields only).

Example:
```sh
curl -k \
  -H "X-API-Key: $PUBLIC_API_KEY" \
  https://localhost:1025/api/public/users
```

### GET /tournaments
List tournaments.

Example:
```sh
curl -k \
  -H "X-API-Key: $PUBLIC_API_KEY" \
  https://localhost:1025/api/public/tournaments
```

### GET /tournaments/:id/matches
List matches for a tournament.

Example:
```sh
curl -k \
  -H "X-API-Key: $PUBLIC_API_KEY" \
  https://localhost:1025/api/public/tournaments/1/matches
```

### POST /tournaments/register  (admin)
Create a tournament. Body requires `tournamentName` and `size` (4 or 8).

Example:
```sh
curl -k -X POST \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $PUBLIC_ADMIN_API_KEY" \
  -d '{"tournamentName":"Winter Cup","size":8}' \
  https://localhost:1025/api/public/tournaments/register
```

### PUT /users/:id/alias  (admin)
Set or clear a user alias (empty string clears the alias).

Example:
```sh
curl -k -X PUT \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $PUBLIC_ADMIN_API_KEY" \
  -d '{"alias":"New Alias"}' \
  https://localhost:1025/api/public/users/1/alias
```

### DELETE /users/:id/avatar  (admin)
Delete a user avatar if present.

Example:
```sh
curl -k -X DELETE \
  -H "X-API-Key: $PUBLIC_ADMIN_API_KEY" \
  https://localhost:1025/api/public/users/1/avatar
```

## Error Handling
- Validation errors: `400` with a body matching `ValidationErrorResponse`.
- Not found: `404` with a body matching `ErrorResponse`.
- Unauthorized: `401` when `X-API-Key` is missing/invalid.
- Rate limit exceeded: `429` if the per-key quota is exceeded.

## Notes
- CORS allows `X-API-Key`; the public API write routes are exempted from strict origin checks to support server-to-server use.
- The Swagger spec reflects runtime validation (`schema.params`, `schema.body`, `schema.response`) for accurate docs.
- Behind Nginx, `/api/*` proxies to the backend root; backend routes are defined without `/api` and exposed externally under `/api`.
