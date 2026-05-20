# BHU E-Learning

A full-stack university e-learning system for Bingham University, Karu, Nigeria.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, served at /api)
- `pnpm --filter @workspace/bhu-elearning run dev` — run the frontend (served at /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — session secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS (BHU green theme), TanStack Query, wouter
- API: Express 5, JWT auth (7-day tokens)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/api-server/src/routes/` — all API route handlers
- `artifacts/api-server/src/middlewares/auth.ts` — JWT middleware + role guards
- `artifacts/bhu-elearning/src/pages/` — all frontend pages (admin/, lecturer/, student/)
- `artifacts/bhu-elearning/src/hooks/useAuth.tsx` — auth context
- `artifacts/bhu-elearning/src/components/layout/` — Sidebar, Topbar, AppLayout
- `lib/db/src/schema/` — Drizzle DB schema (users, courses, enrollments, materials, assignments, submissions, results, announcements)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/api-client-react/src/generated/` — auto-generated React Query hooks

## Architecture decisions

- JWT stored in localStorage as `bhu_token`, user as `bhu_user`
- Auth token attached via `setAuthTokenGetter` in the generated `customFetch` function
- Role-based routing: admin → /admin/*, lecturer → /lecturer/*, student → /student/*
- All API routes prefixed with `/api` (handled by the proxy)
- Orval generates typed React Query hooks + mutation hooks from OpenAPI spec

## Product

**BHU E-Learning** provides a complete university learning management system with:
- **Admin**: manage users (create/activate/deactivate), view all courses and announcements
- **Lecturer**: create courses, upload materials, set assignments, grade submissions, enter results, post announcements
- **Student**: enroll in courses, download materials, submit assignments, view grades/results, read announcements

## Demo Credentials

| Role     | Email                         | Password     |
|----------|-------------------------------|--------------|
| Admin    | admin@bhu.edu.ng              | admin123     |
| Lecturer | dr.abubakar@bhu.edu.ng        | lecturer123  |
| Lecturer | prof.ibrahim@bhu.edu.ng       | lecturer123  |
| Student  | john.doe@bhu.edu.ng           | student123   |
| Student  | amina.bello@bhu.edu.ng        | student123   |
| Student  | chidi.okonkwo@bhu.edu.ng      | student123   |

## User preferences

- Replit PostgreSQL (not Supabase)
- BHU green color scheme (--primary: 140 60% 30%)
- JWT auth with three roles: admin, lecturer, student

## Gotchas

- JWT_SECRET defaults to "bhu-elearning-secret-2024" (set env var for production)
- Import from `@workspace/api-client-react` (root), not deep paths like `/src/custom-fetch`
- Run `pnpm --filter @workspace/db run push` after schema changes before seeding

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
