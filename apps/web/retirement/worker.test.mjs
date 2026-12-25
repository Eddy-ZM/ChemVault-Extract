import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "./worker.mjs";

const host = "https://app.chemvault.science";
const lab = "https://lab.chemvault.science";
function send(path, method = "GET", body) {
  const request = new Request(host + path, {
    method, body, headers: { Authorization: "Bearer local-fixture", Cookie: "test=local-fixture" },
  });
  const result = worker.fetch(request, {
    PRODUCT_MODE: "legacy", NEXT_PUBLIC_PRODUCT_MODE: "legacy",
    CHEMVAULT_LAB_URL: "https://elsewhere.invalid", NEXT_PUBLIC_CHEMVAULT_LAB_URL: "https://elsewhere.invalid",
  });
  assert.equal(request.bodyUsed, false);
  assert.equal(result.headers.get("Deprecation"), "true");
  assert.equal(result.headers.get("Cache-Control"), "private, no-store");
  assert.equal(result.headers.get("Referrer-Policy"), "no-referrer");
  assert.equal(result.headers.get("Set-Cookie"), null);
  assert.doesNotMatch(JSON.stringify([...result.headers]), /local-fixture/);
  const link = result.headers.get("Link");
  assert.equal(new URL(link.slice(1, link.indexOf(">"))).origin, lab);
  if (method === "HEAD") assert.equal(result.body, null);
  return result;
}

test("old product pages keep their path, including deep links, on one fixed Lab origin", () => {
  for (const path of [
    "/", "/dashboard", "/documents/upload", "/documents/batch-upload", "/documents/ABC/review",
    "/batch/23", "/database", "/exports", "/projects/new", "/workspaces/4/members",
    "/docs/sdks/python", "/settings", "/login", "/register", "/account/billing",
  ]) {
    for (const method of ["GET", "HEAD"]) {
      const response = send(path, method);
      assert.equal(response.status, 307);
      assert.equal(response.headers.get("Location"), lab + path);
    }
  }
});

test("keeps only safe search filters and does not forward old login parameters", () => {
  const query = "/search?q=run%201&project_id=42&workspaceId=7&offset=5&token=private&code=old&next=abc&q=duplicate";
  const result = send(query);
  assert.equal(result.headers.get("Location"), lab + "/search?q=run+1&project_id=42&workspaceId=7&offset=5");
  assert.equal(send("/auth/callback?code=private&state=test").headers.get("Location"), lab + "/login#");
  assert.equal(send("/login?next=https://elsewhere.invalid").headers.get("Location"), lab + "/login");
  assert.equal(send("/search?q=Bearer%20local-fixture").headers.get("Location"), lab + "/search");
});

test("API roots, descendants and unsafe methods never replay a request", async () => {
  for (const path of ["/api", "/api/", "/api/projects", "/api/v1/jobs/23", "/v1", "/v1/documents"]) {
    for (const method of ["GET", "HEAD", "POST", "OPTIONS"]) {
      const result = send(path + "?password=private", method, method === "POST" ? "private" : undefined);
      assert.equal(result.status, 410);
      assert.equal(result.headers.get("Location"), null);
      if (method === "HEAD") continue;
      const { error } = await result.json();
      assert.equal(error.code, "extract_api_retired");
      assert.equal(error.details.successor, lab + path);
      assert.doesNotMatch(JSON.stringify(error), /private|local-fixture/);
    }
  }
  for (const method of ["PUT", "PATCH", "POST", "DELETE", "OPTIONS"]) {
    for (const path of ["/documents/upload", "/health", "/robots.txt", "/assets/old.svg"]) {
      const result = send(path, method, "local-fixture");
      assert.equal(result.status, 410);
      assert.equal(result.headers.get("Location"), null);
      assert.equal((await result.json()).error.details.successor, lab);
    }
  }
});

test("ambiguous paths cannot select a different redirect host", () => {
  for (const path of ["//elsewhere.invalid", "/%2Felsewhere.invalid", "/%5Celsewhere.invalid", "/bad%zz", "/a%0Ab"]) {
    const result = send(path);
    assert.equal(result.status, 410);
    assert.equal(result.headers.get("Location"), null);
  }
  assert.equal(send("/%61pi/records").status, 410);
});

test("retired assets cannot serve the legacy application", async () => {
  const health = send("/health");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok", service: "chemvault-extract-web", retired: true, successor: lab });
  assert.equal(await send("/robots.txt").text(), "User-agent: *\nDisallow: /\n");
  assert.equal(send("/favicon.ico").headers.get("Location"), lab + "/favicon.svg");
  for (const path of ["/_next/static/app.js", "/_next/image", "/assets/old.png", "/fonts/old.ttf", "/sitemap.xml", "/sw.js"]) {
    assert.equal(send(path).status, 410);
  }
  assert.equal(send("/health", "HEAD").status, 200);
  assert.equal(send("/robots.txt", "HEAD").status, 200);
});
