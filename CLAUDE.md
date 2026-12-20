# mediateka-api

REST API for a personal list of books, movies, series and games. Express 5, Prisma 7 with SQLite, Zod 4, Node 24 running `.ts` files directly (no build step).

## Docs

- `PRD.md`: read before you change behavior, validation, or API responses, and when a business rule is unclear. Its open questions are undecided: keep current behavior and ask the user.
- `ROADMAP.md`: read when you pick the next task or the user asks what is planned.
- `specs/`: one spec per feature. Read the feature's spec before you plan, build or change that feature.
- `docs/openapi.yaml`: the API description, served at `/docs`. Update it in the same change when an endpoint is added or removed, or its parameters, validation, responses, status codes, error messages or login requirement change.

## Reuse before you add

Request flow: router → `validate` → controller → service → Prisma. Extend these pieces:

- `validate({ body, query, params })` in `src/middleware/validate.ts`: the parsed body replaces `req.body`; parsed query and params go to `res.locals.query` / `res.locals.params`. Type them with `Response<unknown, { query: ... }>` as in `src/media/media.controller.ts`.
- `authenticate` and `getAuthUser(res)` in `src/middleware/authenticate.ts`: the current user. Cookie helpers `setSessionCookie`, `clearSessionCookie`, `readSessionToken` live in the same file.
- `hashToken` in `src/helpers/hash-token.ts`: SHA-256 of a session token.
- `applyCompletionRule` in `src/media/completion-rule.ts`: the single owner of `status`, `rating` and `completedAt`. Every create and update passes through it.
- `mediaSelect` in `src/media/media.service.ts`: the public shape of a media item (no `userId`). It is not exported: put every media query that returns data in this file and select with it. Other files use the exported `MediaItem` type.
- `prisma` in `src/db/prisma.ts`, `env` in `src/config/env.ts`, `logger` in `src/logger.ts`.
- Errors: `createError(status, message)` from `http-errors`; `errorHandler` in `src/middleware/error-handler.ts` turns them into JSON.
- Zod schemas: `src/auth/auth.schema.ts` (`registerSchema`, `loginSchema`) and `src/media/media.schema.ts` (`mediaTypeSchema`, `mediaStatusSchema`, `ratingSchema`, `createMediaSchema`, `updateMediaSchema`, `listMediaQuerySchema`, `mediaIdParamsSchema`). Build new fields from these; the enums come from the generated Prisma enums.

## Checks

Run after every change; each one must pass:

- `npm test`
- `npm run lint`
- `npm run typecheck`
- `npm run format:check`

## Pitfalls

- Import Prisma types and enums from `generated/prisma/` (e.g. `../../generated/prisma/client.ts`), not `@prisma/client`. After a change to `prisma/schema.prisma`, the client is stale until `prisma generate` runs.
- Relative imports end in `.ts`. `erasableSyntaxOnly` forbids TypeScript `enum`, `namespace` and constructor parameter properties.
- Scope every media query by `userId`. Another user's item answers 404, never 403.
- A field error must come out as 400 with `errors.<field>`: throw a `ZodError` with that `path`, as `completion-rule.ts` does. `createError(400, ...)` is reported under `errors.body` as if the JSON body were malformed.
- Request bodies use `z.strictObject` (unknown keys give 400). `listMediaQuerySchema` is a plain `z.object`, so unknown query params are ignored silently.
- Express 5 forwards rejected promises to `errorHandler`; async handlers need no try/catch wrapper.
- `npm test` deletes `test.db` and runs `prisma migrate deploy` on it; test files wipe all users in `beforeEach`. `npm run db:reset` deletes all data in `dev.db`.
- In the Claude Code sandbox, `format:check` exits 2 because Prettier cannot read `.env.example` (`EPERM`); every other file is checked. Outside the sandbox it passes. Treat that one error as environmental; any other output is a real failure.
- In the Claude Code sandbox, `npm test`, `prisma migrate` and `prisma db seed` fail because they cannot read `.env`. Then ask the user to run `npm test` in their own terminal.
