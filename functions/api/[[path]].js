// Proxies /api/* to the VPS backend behind the Cloudflare Tunnel (api.trustreviews.io).
// Requests are forwarded with an explicit Origin of the public site so the backend's
// same-origin check passes, and redirects are rewritten back to the site's own host.
const ORIGIN = "https://api.trustreviews.io";
const SITE = "https://trustreviews.io";

export async function onRequest(context) {
  const { request, params } = context;
  const url = new URL(request.url);
  const path = Array.isArray(params.path) ? params.path.join("/") : (params.path || "");
  const target = ORIGIN + "/api/" + path + url.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.set("origin", SITE);
  headers.set("referer", SITE + url.pathname + url.search);

  const init = { method: request.method, headers, redirect: "manual" };
  if (!["GET", "HEAD"].includes(request.method)) init.body = await request.arrayBuffer();

  const res = await fetch(target, init);
  const out = new Headers(res.headers);
  out.delete("content-encoding");
  out.delete("content-length");
  out.delete("set-cookie");
  out.set("cache-control", "no-store");
  out.set("x-served-by", "trustreviews-vps");

  const loc = out.get("location");
  if (loc && loc.startsWith(ORIGIN)) out.set("location", SITE + loc.slice(ORIGIN.length));

  const setCookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  const response = new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
  for (const c of setCookies) {
    response.headers.append("set-cookie", c.replace(/;\s*Domain=[^;]+/i, "").replace(/;\s*Secure/i, ""));
  }
  return response;
}
