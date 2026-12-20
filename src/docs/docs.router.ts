import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Router } from "express";

const require = createRequire(import.meta.url);

const SWAGGER_UI_DIR = path.dirname(
  require.resolve("swagger-ui-dist/package.json"),
);
const PUBLIC_DIR = fileURLToPath(new URL("public", import.meta.url));
const OPENAPI_FILE = fileURLToPath(
  new URL("../../docs/openapi.yaml", import.meta.url),
);

// Only the files the page needs: swagger-ui-dist also ships a demo page that
// loads its API description from the internet.
const SWAGGER_UI_FILES = [
  "swagger-ui.css",
  "index.css",
  "swagger-ui-bundle.js",
  "favicon-16x16.png",
  "favicon-32x32.png",
];

export const docsRouter = Router();

// Matches both /docs and /docs/.
docsRouter.get("/", (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

docsRouter.get("/openapi.yaml", (_req, res) => {
  res.type("text/yaml").sendFile(OPENAPI_FILE);
});

docsRouter.get("/init.js", (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "init.js"));
});

for (const file of SWAGGER_UI_FILES) {
  docsRouter.get(`/${file}`, (_req, res) => {
    res.sendFile(path.join(SWAGGER_UI_DIR, file));
  });
}
