# Exam Assistant — Frontend

Frontend for the Exam Assistant web application, built with Vite, React, TypeScript, Tailwind CSS, React Router, Zustand, and Axios.

## Getting started

```bash
cd frontend
npm install
npm run dev
```

## Scripts

| Command             | Description                      |
| ------------------- | -------------------------------- |
| `npm run dev`       | Start the Vite dev server        |
| `npm run build`     | Type-check and build for production |
| `npm run preview`   | Preview the production build     |
| `npm run lint`      | Run oxlint                       |
| `npm test`          | Run tests with Vitest            |
| `npm run test:run`  | Run tests once                   |

## Environment variables

Copy `.env.example` to `.env` and update `VITE_API_BASE_URL` as needed.

## Path alias

`@/` points to `src/` (configured in `vite.config.ts` and `tsconfig.app.json`).
