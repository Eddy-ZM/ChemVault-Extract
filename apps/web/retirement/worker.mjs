const lab = "https://lab.chemvault.science";
const filters = new Set([
  "q", "page", "limit", "offset", "status", "sort", "order", "type", "format",
  "projectId", "project_id", "workspaceId", "workspace_id", "documentId", "document_id",
  "recordType", "record_type", "reviewStatus", "review_status", "validationStatus", "validation_status",
]);
const apiTree = /^\/(?:api|v1)(?:\/|$)/i;
const oldAssets = /^\/(?:_next|assets|fonts|static|sitemap\.xml|sw\.js|service-worker\.js|manifest\.(?:json|webmanifest))(?:\/|$)/i;
const sensitive = /(?:^|[\s?&;])(?:bearer\s+|(?:access[_-]?token|token|code|password|session|authorization|api[_-]?key|secret)\s*[:=])/i;

function destination(pathname, params) {
  // Assign pathname on a pinned URL. Never resolve user input as a URL or authority.
  const result = new URL(lab);
  result.pathname = pathname;
  for (const [key, value] of params) {
    if (!filters.has(key) || result.searchParams.has(key)) continue;
    if (value.length > 512 || /[\p{Cc}]/u.test(value) || sensitive.test(value)) continue;
    result.searchParams.set(key, value);
  }
  return result.href;
}

function headers(successor) {
  return {
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
    Deprecation: "true",
    Link: `<${successor}>; rel="successor-version"`,
  };
}

function gone(method, successor, code) {
  const body = { error: {
    code,
    message: "ChemVault Extract has retired. Use ChemVault Lab with a current Lab session.",
    details: { successor },
  } };
  return new Response(method === "HEAD" ? null : JSON.stringify(body), {
    status: 410,
    headers: { ...headers(successor), "Content-Type": "application/json; charset=utf-8" },
  });
}

function fetch(request) {
  const { method } = request;
  const url = new URL(request.url);
  let path;
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    return gone(method, lab, "extract_path_retired");
  }
  if (/^\/\/|[\\?#\p{Cc}]|%[0-9a-f]{2}/iu.test(path)) {
    return gone(method, lab, "extract_path_retired");
  }

  const safe = method === "GET" || method === "HEAD";
  const api = apiTree.test(path);
  // No redirects for requests with side effects. Do not forward their bodies,
  // headers or query strings, or reflect retired credentials in a successor URL.
  if (api || !safe) {
    const target = api ? destination(path, []) : lab;
    return gone(method, target, api ? "extract_api_retired" : "extract_retired");
  }

  if (/^\/health\/?$/.test(path)) {
    const body = { status: "ok", service: "chemvault-extract-web", retired: true, successor: lab };
    return new Response(method === "HEAD" ? null : JSON.stringify(body), {
      headers: { ...headers(lab), "Content-Type": "application/json; charset=utf-8" },
    });
  }
  if (path === "/robots.txt") {
    return new Response(method === "HEAD" ? null : "User-agent: *\nDisallow: /\n", {
      headers: { ...headers(lab), "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  if (oldAssets.test(path)) return gone(method, lab, "extract_asset_retired");

  // Old sign-in callbacks and return URLs cannot authenticate a Lab session.
  const auth = /^\/(?:auth|oauth)(?:\/|$)/i.test(path);
  const successor = auth ? lab + "/login#"
    : /^\/(?:login|register)\/?$/.test(path) ? lab + path
    : path === "/favicon.ico" ? lab + "/favicon.svg"
    : destination(path, url.searchParams);
  return new Response(null, { status: 307, headers: { ...headers(successor), Location: successor } });
}

export default { fetch };
