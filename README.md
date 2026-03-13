# MusicLog (Frontend + Backend)

## 1. Setup

1. Copy `.env.example` to `.env`.
2. Fill values in `.env` (`DATABASE_URL`, `JWT_SECRET`, etc.).

## 2. Seed songs

```bash
npm run seed
```

## 3. Start backend

```bash
npm run dev
```

Backend runs on `http://localhost:4000`.

## 4. Start frontend

Serve this folder with any static server (for example VS Code Live Server) and open `index.html`.

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/songs`
- `GET /api/diary`
- `PUT /api/ratings/:songId`
- `DELETE /api/ratings/:songId`
