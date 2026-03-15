# snip.ly — URL Shortener

A clean, fast URL shortener built with **Node.js + Express** and **Neon Postgres**.

## Stack

| Layer    | Technology               |
|----------|--------------------------|
| Runtime  | Node.js 18+              |
| Server   | Express 4                |
| Database | PostgreSQL (Neon)        |
| Frontend | Vanilla HTML/CSS/JS      |
| Hosting  | Render (or any Node host)|

---

## Local Development

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/urlshort.git
cd urlshort
npm install
```

### 2. Set up environment

```bash
cp .env.example .env
# Edit .env — add your DATABASE_URL and BASE_URL
```

### 3. Create the database table

```bash
npm run db:migrate
```

### 4. Run the dev server

```bash
npm run dev        # uses nodemon for auto-reload
# or
npm start          # plain node
```

App is live at **http://localhost:3000**

---

## Environment Variables

| Variable              | Required | Description                                   |
|-----------------------|----------|-----------------------------------------------|
| `DATABASE_URL`        | ✅       | Postgres connection string (Neon or local)    |
| `BASE_URL`            | ✅       | Public base URL, no trailing slash            |
| `PORT`                | optional | Defaults to `3000`                            |

---

## Pages

| Path          | Description                          |
|---------------|--------------------------------------|
| `/`           | Dashboard — list, add, delete links  |
| `/code/:code` | Stats page for a single link         |
| `/:code`      | 302 redirect to target URL           |
| `/health`     | Human-readable system health page    |
| `/healthz`    | JSON health endpoint                 |

---

## API

### `GET /api/links`
Returns all links as JSON array.

### `POST /api/links`
Create a new short link.

**Body** (JSON):
```json
{ "url": "https://example.com", "code": "mylink" }
```
- `url` — required, must be http/https
- `code` — optional, 6–8 alphanumeric chars; auto-generated if omitted

**Responses:**
- `201` — created, returns link object
- `400` — validation error
- `409` — code already exists

### `GET /api/links/:code`
Returns stats for one link, or `404` if not found.

### `DELETE /api/links/:code`
Deletes a link. Returns `{ "ok": true }` or `404`.

---

## Deploying to Render + Neon

1. **Create a Neon project** at [neon.tech](https://neon.tech) — copy the connection string.
2. **Push this repo to GitHub.**
3. **Create a new Web Service on Render:**
   - Build command: `npm install`
   - Start command: `npm start`
   - Add env vars: `DATABASE_URL`, `BASE_URL`, `NODE_ENV=production`
4. **Run migration once** (Render Shell or locally with prod `DATABASE_URL`):
   ```bash
   npm run db:migrate
   ```

---

## Short Code Rules

- Pattern: `[A-Za-z0-9]{6,8}`
- Auto-generated codes are 7 characters (nanoid)
- Custom codes must be 6–8 alphanumeric characters
- Codes are globally unique; duplicate returns `409 Conflict`

---

## Project Structure

```
src/
├── index.js              # Express app entry point
├── db/
│   ├── pool.js           # Postgres connection pool
│   ├── links.js          # Data-access layer (all SQL)
│   └── migrate.js        # Table creation script
├── middleware/
│   └── validate.js       # URL + code validation helpers
├── routes/
│   ├── api.js            # /api/links REST endpoints
│   └── pages.js          # Page routes + redirect + healthz
├── views/
│   ├── dashboard.html    # Main dashboard
│   ├── stats.html        # Single-link stats page
│   ├── healthz.html      # Health UI page
│   └── 404.html          # 404 page
└── public/
    ├── css/style.css     # All styles
    └── js/
        ├── utils.js      # Shared helpers (toast, copy, time)
        ├── dashboard.js  # Dashboard logic
        └── stats.js      # Stats page logic
```


