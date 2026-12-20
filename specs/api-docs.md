# API documentation

## Goal

A person who runs the API locally can read every endpoint and try it from a browser page, without reading the code. The description stays true to the code: an endpoint change and its description change ship together.

## Behavior

Done when:

1. `GET /docs` returns the Swagger UI page, which shows the API description.
2. `GET /docs/openapi.yaml` returns the raw API description in OpenAPI YAML, and the page shows this same file.
3. Both answer 200 without a session cookie, in every `NODE_ENV` (`development`, `test`, `production`).
4. The page works fully without internet access: every script and style it needs comes from this server, none from a CDN or other external host.
5. The description covers every endpoint under `/auth` and `/media`: method, path, path and query parameters, request body, success response, and the rules from `PRD.md` that apply to it.
6. "Try it out" sends real requests to the server that serves the page. The page has no server picker.
7. The description marks `GET /auth/me` and every `/media` endpoint as requiring the `session` cookie, and marks `POST /auth/register`, `POST /auth/login` and `POST /auth/logout` as open.
8. The example body of `POST /auth/login` is the demo user from the seed: `{"email": "demo@example.com", "password": "password123"}`. Sending it unchanged logs in, and the `/media` requests on the page then succeed with the cookie the browser saved.
9. The example body of `POST /auth/register` is a neutral new user: `{"email": "new.user@example.com", "password": "password123"}`.
10. The `/media` examples use neutral values, not tied to the seed data.
11. Each endpoint lists every error status it can return, with the exact message the API sends:
    - 400 validation error, shape `{ "message": ..., "errors": { "<field>": [...] } }`, with at least one example per endpoint that takes a body or query. The `/media` create and update examples include `rating` on a non-completed item: `Rating is allowed only for completed items`.
    - 401 `Unauthorized` on protected endpoints; 401 `Invalid email or password` on login.
    - 404 `Media item not found` on `/media/{id}`.
    - 409 `Email is already taken` on register.
12. 500 `Internal server error` is described once as a shared response, not repeated on each endpoint.
13. Behavior that `PRD.md` lists as an open question is described as the current behavior, stated as fact, with no "undecided" or "may change" marks. Examples: `rating` is optional when an item becomes completed; a page past the last one returns 200 with an empty `items` array; register answers 409 for a taken email.
14. Media item responses show exactly the public fields (`id`, `title`, `type`, `status`, `rating`, `completedAt`, `createdAt`, `updatedAt`); no owner id.
15. Requests to `/docs`, `/docs/openapi.yaml` and the page's assets appear in the request log the same way as any other request.
16. Tests confirm that `GET /docs`, `GET /docs/` and `GET /docs/openapi.yaml` answer 200.
17. `README.md` has an "API documentation" section that links to `/docs`.
18. `CLAUDE.md`, section "Docs", has this line:
    > - `docs/openapi.yaml`: the API description, served at `/docs`. Update it in the same change when an endpoint is added or removed, or its parameters, validation, responses, status codes, error messages or login requirement change.

## Edge cases

- `GET /docs/` (with a trailing slash) shows the same page as `GET /docs`.
- The demo user exists only after `npm run db:reset`. On a database without it, the example login answers 401 `Invalid email or password`, as for any unknown email.
- The register example answers 409 `Email is already taken` once `new.user@example.com` has been registered.
- After `POST /auth/logout` from the page, the cookie is cleared and protected requests on the page answer 401 until the next login.
- A request to another user's item from the page answers 404, never 403, and the description shows only 404.
- Unknown query parameters on `GET /media` are ignored; unknown body fields answer 400. The description states both.
- `PATCH /media/{id}` with an empty body answers 400 `At least one field is required`.
- An unknown path answers 404 `Route not found`; the description does not list it, because it belongs to no endpoint.
- When an endpoint change does not touch requests or responses (refactoring, logging, service internals), the description stays as is.

## Out of scope

- Changes to endpoint behavior, status codes or messages. A mismatch between code and `PRD.md` found while writing the description is reported to the user, not fixed in this task.
- Logging in from the page with `NODE_ENV=production` over plain `http://`: the project runs only locally.
- An automatic check that the description matches the routes and schemas.
- API versioning and a changelog of the description.
- Descriptions in languages other than English.
