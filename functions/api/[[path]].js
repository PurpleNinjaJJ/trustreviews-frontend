// Proxies every /api/* request to the VPS backend behind the Cloudflare Tunnel.
// The frontend calls same-origin /api/*, so the site keeps one origin.
const ORIGIN = "https://api.trustreviews.io";

export async function onRequest(context) {
  const { request, params } = context;
  const url = new URL(request.url);
  const path = Array.isArray(params.path) ? params.path.join("/") : (params.path || "");
  const target = ORIGIN + "/api/" + path + url.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.set("x-forwarded-host", url.host);
  headers.set("x-forwarded-proto", url.protocol.replace(":", ""));

  const init = {
    method: request.method,
    headers,
    redirect: "manual",
    cf: { cacheTtl: 0 },
  };
  if (!["GET", "HEAD"].includes(request.method)) init.body = await request.arrayBuffer();

  const res = await fetch(target, init);
  const out = new Headers(res.headers);
  out.delete("content-encoding");
  out.delete("content-length");
  out.set("cache-control", "no-store");
  out.set("x-served-by", "trustreviews-vps");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
}
