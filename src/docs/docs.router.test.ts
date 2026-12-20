import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../app.ts";

describe("GET /docs", () => {
  it.each(["/docs", "/docs/"])(
    "returns the Swagger UI page at %s",
    async (path) => {
      const res = await request(app).get(path);

      expect(res.status).toBe(200);
      expect(res.type).toBe("text/html");
      expect(res.text).toContain('id="swagger-ui"');
    },
  );

  it("loads no script or style from another host", async () => {
    const res = await request(app).get("/docs");

    expect(res.text).not.toMatch(/(src|href)="(https?:)?\/\//);
  });

  it.each([
    "/docs/swagger-ui.css",
    "/docs/index.css",
    "/docs/swagger-ui-bundle.js",
    "/docs/init.js",
    "/docs/favicon-32x32.png",
    "/docs/favicon-16x16.png",
  ])("serves the page asset %s", async (path) => {
    const res = await request(app).get(path);

    expect(res.status).toBe(200);
  });

  it("does not serve the demo page of swagger-ui-dist", async () => {
    const res = await request(app).get("/docs/swagger-initializer.js");

    expect(res.status).toBe(404);
  });
});

describe("GET /docs/openapi.yaml", () => {
  it("returns the API description in OpenAPI YAML", async () => {
    const res = await request(app).get("/docs/openapi.yaml");

    expect(res.status).toBe(200);
    expect(res.type).toBe("text/yaml");
    expect(res.text).toMatch(/^openapi: 3\.1\.0$/m);
  });
});
