# Snip Backend

Tiny URL shortener backend using Bun with zero npm dependencies.

## Run

```bash
bun run server.js
```

Or:

```bash
bun run start
```

## Environment

- `PORT` (default `3000`)
- `BASE_URL` (origin used to build `shortUrl`)
- `RAILWAY_PUBLIC_DOMAIN` (fallback for `BASE_URL` as `https://$RAILWAY_PUBLIC_DOMAIN`)
- `PUBLIC_DIR` (optional static folder served before short-code lookup)

## API

- `POST /api/links` with `{ "url": "https://example.com" }`
- `GET /api/links`
- `GET /:code` (302 redirect and increments hits)
