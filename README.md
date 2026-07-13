# Snip Aggregator

Snip is split into one backend and two clients:

- `backend`: Bun HTTP API + redirect service
- `frontend`: Angular web UI
- `cli`: Node command-line client
- `bundle`: generated deployable output (backend + built frontend + CLI)

This `main` branch is an aggregator. It does not hold implementation code directly; it pins each layer as a submodule that tracks its own branch.

## API Contract

All clients target the backend base URL (default: `http://localhost:3000`).

| Method | Path | Request Body | Success Response | Notes |
|---|---|---|---|---|
| `POST` | `/api/links` | `{ "url": "https://..." }` | `201` + link object `{ code, url, shortUrl, hits, createdAt }` | URL must be http/https |
| `GET` | `/api/links` | none | `200` + array of link objects | Used by frontend and CLI list |
| `GET` | `/:code` | none | `302` redirect to original URL | Increments `hits`; `404` if unknown |

## Branch-Per-Layer Layout

- `backend` submodule tracks branch `backend`
- `frontend` submodule tracks branch `frontend`
- `cli` submodule tracks branch `cli`

Superproject tree:

- `backend/` (submodule)
- `frontend/` (submodule)
- `cli/` (submodule)
- `bundle/` (generated submodule tracking `bundle`)

## Clone Correctly

Use recursive clone so submodule folders are populated:

```bash
git clone --recurse-submodules https://github.com/malcolmst123/nus-iss-submod-test.git
```

A plain `git clone` leaves `backend/`, `frontend/`, and `cli/` empty until you initialize submodules.

## Run All Three Pieces

1. Start backend:

```bash
cd backend
bun install
bun run server.js
```

2. Start frontend (new terminal):

```bash
cd frontend
npm install
npm start
```

3. Use CLI (new terminal):

```bash
cd cli
npm install
node cli.js list
node cli.js create https://example.com
```

## Update Workflow

When you change one layer, update in two places:

1. Inside the submodule folder (for example `frontend/`):
   - commit + push on that layer branch
2. In the superproject root:

```bash
git submodule update --remote <path>
git add <path>
git commit -m "Bump <path> submodule pointer"
```

This records the new submodule commit pointer in `main`.

## Generated Bundle

Use `scripts/build-bundle.mjs` to generate and commit the deployable `bundle/` submodule output.

```bash
node scripts/build-bundle.mjs
```

Optional publish mode pushes both the bundle branch and main branch pointer updates:

```bash
node scripts/build-bundle.mjs --push
```

The script is safe to rerun: if no files changed, it reports a no-op and skips empty commits.