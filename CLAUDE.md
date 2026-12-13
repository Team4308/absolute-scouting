# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Absolute Scouting is an FRC (FIRST Robotics Competition) scouting app, built as a pnpm + Turborepo monorepo.

| Path              | What it is                                                | Deployed to |
| ----------------- | --------------------------------------------------------- | ----------- |
| `apps/server`     | Hono API server                                           | Railway     |
| `apps/dashboard`  | Next.js web dashboard                                     | Railway     |
| `apps/mobile`     | Expo app (iOS and Android)                                | EAS builds  |
| `packages/db`     | Drizzle schema, client and migrations for Postgres        |             |
| `packages/api`    | tRPC routers and procedures (not built yet)               |             |
| `packages/shared` | Anything else shared, such as zod schemas (not built yet) |             |

The project is at an early stage. The three apps are still close to their starter templates, so don't treat their current code as established conventions; template content can be replaced freely. `packages/api` and `packages/shared` have no `package.json` yet, so set them up as workspace packages when first needed. `packages/db` is the only part with real project code.

Where code belongs:

- All code that touches the database through Drizzle goes in `packages/db`. Apps and other packages don't use `drizzle-orm` or `postgres` directly.
- tRPC routers and procedures go in `packages/api`, not in `apps/server`.
- Other code used by more than one part of the repo goes in `packages/shared`.

Packages are named `@scouting/<dir>`. Versions shared across the workspace (TypeScript, tsx, zod, tRPC, `@types/node`) are pinned in the `catalog` in `pnpm-workspace.yaml`; reference them as `"catalog:"`.

Read `apps/dashboard/AGENTS.md` before changing the dashboard and `apps/mobile/AGENTS.md` before changing the mobile app. Both use framework versions with breaking changes and say where to find the matching docs.

## Commands

Run from the repo root. Node and pnpm versions are pinned in `mise.toml`.

```bash
pnpm dev                # all apps; or dev:server, dev:dashboard, dev:mobile
pnpm build:server       # or build:dashboard
pnpm start:server       # run the built output; or start:dashboard
pnpm typecheck          # all workspaces
pnpm lint               # all apps (packages/db has no lint script)
pnpm exec prettier --write <path>

pnpm --filter=@scouting/server typecheck   # one workspace

pnpm db:up              # start local Postgres in Docker
pnpm db:generate        # create a migration from changes to schema.ts
pnpm db:migrate         # apply migrations
pnpm db:studio
```

There is no test framework set up yet.

In `apps/mobile`, add dependencies with `npx expo install <package>` so versions match the Expo SDK. `dev:mobile` runs in Expo Go, so libraries with native code outside Expo Go need a development build.

Railway uses custom start commands for the server and dashboard that bypass pnpm, so changes to the `start` scripts in `package.json` don't affect production.

## Environment variables

`apps/server` and `packages/db` each have their own gitignored `.env` and an `environment.d.ts` that types `process.env`. Update both when adding a variable. The types are not checked at runtime.

| Workspace     | Variables              |
| ------------- | ---------------------- |
| `apps/server` | `DATABASE_URL`, `PORT` |
| `packages/db` | `DATABASE_URL`         |

The local database credentials are in `docker-compose.yml`. In scripts, `--env-file` must come before the entry file, otherwise Node and tsx pass it to the program and ignore it.

## Database

- `packages/db/src/schema.ts` is the source of truth. After changing it, run `db:generate` and commit the new folder in `packages/db/drizzle`.
- `createDb(databaseUrl)` takes the URL as an argument; the package's client code doesn't read `process.env`.
- Drizzle is on a 1.0 release candidate, so its APIs can differ from the 0.x docs.
- Tables use `camelCase.table(...)`: table names are snake_case, but column names are camelCase and must be quoted in raw SQL (`"eventKey"`).
- `matchEntries` holds scouting submissions. Its `id` has no default, so the caller must supply the UUID. `clientCreatedAt` is also supplied by the caller, while `receivedAt` is set by the database. It has no foreign keys, so the database does not check its event, match or team references. Scouted fields go in the untyped `data` JSON column.

## Module resolution between workspaces

Workspace packages export their TypeScript source directly, with no build step, and use `Bundler` resolution (extensionless relative imports such as `./schema`). Each consumer compiles them itself: Next.js and Metro already bundle, and `apps/server` bundles with esbuild into a single self-contained `dist/index.js`, including its npm dependencies. Because of that, every workspace typechecks with `moduleResolution: "Bundler"`, not `NodeNext`. esbuild doesn't typecheck, so the server's `build` runs `tsc --noEmit` first and stops on type errors.
