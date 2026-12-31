# 2027 — The Year of Becoming

A private, local-first personal command centre for career, spiritual, and yearly reflection goals.

## Run

```bash
npm install
npm run dev
```

## Features

- Asia/Kolkata live date and countdown
- Quarterly career roadmap
- Eight manifestations with actual progress controls
- Daily study, Japa, temple, and Shambhavi records
- Sunday weekly reviews
- LocalStorage persistence
- Confirmed JSON import/export
- Locked year-end reflection until December 31, 2027

Data is stored only in browser localStorage unless exported manually.

## Public deployment protection

Set `BASIC_AUTH_PASSWORD` in Vercel environment variables. Optionally set `BASIC_AUTH_USER` (default: `2027`). Basic authentication is then required for the entire site.
