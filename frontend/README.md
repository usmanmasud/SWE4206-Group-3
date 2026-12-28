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

## Design system

Design tokens from the Exam Assistant Design System are configured in `src/index.css`
using Tailwind CSS v4 `@theme`. Fonts (Inter and JetBrains Mono) are bundled via
`@fontsource` packages.

Quick reference:

| Token group | Examples |
| ----------- | -------- |
| Colors | `bg-light-surface`, `bg-light-surface-container-lowest`, `text-light-on-surface`, `text-light-on-surface-variant`, `bg-light-primary`, `text-light-on-primary`, `bg-accent-container`, `text-on-accent-container`, `bg-success-container`, `bg-warning-container`, `bg-light-error-container` |
| Typography | `font-headline`, `font-body`, `font-label`, `font-mono`; `text-headline-lg`, `text-headline-md`, `text-headline-sm`, `text-title-md`, `text-body-lg`, `text-body-md`, `text-body-sm`, `text-label-lg`, `text-label-md`, `text-label-sm`, `text-mono-sm` |
| Spacing | `p-gutter-xl`, `gap-gutter-md`, `px-page-margin`, `py-section` (`gutter-xs` 4px through `gutter-xl` 24px) |
| Radii | `rounded-sm` 10px, `rounded-md` 12px, `rounded-lg` 14px, `rounded-full` 9999px |
| Elevation | `shadow-sm` / `shadow-ambient` |
| Motion | `duration-state-change` (120ms), `ease-state-change`, `ease-surface-enter`, `ease-surface-exit`, `animate-surface-enter`, `animate-surface-exit` |

Light theme is the default; dark color tokens (`dark-*`) are defined for future use.
Reduced-motion preferences are respected globally in the base layer.
