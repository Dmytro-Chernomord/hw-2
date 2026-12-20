/* global SwaggerUIBundle */

// The description has no `servers` list, so "Try it out" sends requests to
// the server that serves this page and the page shows no server picker.
SwaggerUIBundle({
  url: "/docs/openapi.yaml",
  dom_id: "#swagger-ui",
  deepLinking: true,
  presets: [SwaggerUIBundle.presets.apis],
  layout: "BaseLayout",
  // The default validator badge calls validator.swagger.io.
  validatorUrl: null,
});
