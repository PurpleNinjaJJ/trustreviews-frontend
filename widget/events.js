/*! trustreviews.js v1.0.0 | TrustReviews frontend SDK | https://trustreviews.io/developers/sdk */
(function (w, d) {
  "use strict";
  if (w.TrustReviews && w.TrustReviews.version) return;
  var VERSION = "1.0.0";
  var API = "https://trustreviews.io/api/v2";

  /* ---------- sample data (used when no valid key is set) ---------- */
  var SAMPLE = {
    business: { name: "Northwind Coffee", domain: "northwind.example", score: 4.7, count: 2318, verified: 96, dist: [78, 14, 4, 2, 2] },
    reviews: [
      { name: "Sarah K.", rating: 5, title: "Fast and friendly", text: "Ordered on Monday, arrived Tuesday. The beans were roasted two days before.", date: "2 days ago" },
      { name: "Omar R.", rating: 5, title: "My weekly order", text: "Subscription is easy to pause and the support team actually replies.", date: "4 days ago" },
      { name: "Priya S.", rating: 4, title: "Great taste, slow courier", text: "Coffee is excellent. Delivery took a day longer than promised.", date: "1 week ago" },
      { name: "Tom W.", rating: 5, title: "Gift that landed well", text: "Sent a box to my dad. He has already reordered twice.", date: "2 weeks ago" },
      { name: "Lena M.", rating: 4, title: "Good value", text: "The 1kg bag is the best price I have found for this quality.", date: "3 weeks ago" }
    ],
    events: [
      { type: "purchase", name: "Sarah K.", city: "London", item: "a 1kg house blend", minutes: 3 },
      { type: "booking", name: "James P.", city: "Manchester", item: "a table for two", minutes: 7 },
      { type: "signup", name: "Aisha B.", city: "Leeds", item: "the coffee club", minutes: 12 },
      { type: "review_posted", name: "Omar R.", city: "Bristol", item: "Northwind Coffee", rating: 5, minutes: 18 },
      { type: "subscription", name: "Priya S.", city: "Glasgow", item: "the monthly plan", minutes: 25 },
      { type: "download", name: "Tom W.", city: "Cardiff", item: "the brewing guide", minutes: 31 },
      { type: "add_to_cart", name: "Lena M.", city: "Brighton", item: "a pour-over kit", minutes: 2 },
      { type: "custom", name: "Noah T.", city: "York", text: "joined the tasting evening", minutes: 44 }
    ]
  };
  var VERBS = { purchase: "bought", booking: "booked", signup: "signed up for", review_posted: "reviewed", subscription: "subscribed to", download: "downloaded", add_to_cart: "added to cart" };
  var STRINGS = {
    en: { reviews: "reviews", verified: "Verified by TrustReviews", based: "Based on", excellent: "Excellent", great: "Great", good: "Good", ago: "ago", min: "min", from: "from", read: "Read reviews", verifiedReviews: "Verified reviews" },
    fr: { reviews: "avis", verified: "Vérifié par TrustReviews", based: "Basé sur", excellent: "Excellent", great: "Très bien", good: "Bien", ago: "", min: "min", from: "de", read: "Lire les avis", verifiedReviews: "Avis vérifiés" },
    de: { reviews: "Bewertungen", verified: "Geprüft von TrustReviews", based: "Basierend auf", excellent: "Hervorragend", great: "Sehr gut", good: "Gut", ago: "", min: "Min.", from: "aus", read: "Bewertungen lesen", verifiedReviews: "Geprüfte Bewertungen" },
    es: { reviews: "opiniones", verified: "Verificado por TrustReviews", based: "Basado en", excellent: "Excelente", great: "Muy bien", good: "Bien", ago: "", min: "min", from: "de", read: "Ver opiniones", verifiedReviews: "Opiniones verificadas" }
  };

  var cfg = { key: null, theme: "light", locale: "en", demo: true, data: SAMPLE, salt: null, endpoint: API, debug: false, dryRun: false, flushInterval: 800, maxRetries: 5 };
  var listeners = {}, badges = [], evState = null, cssDone = false;

  function emit(name, payload) { (listeners[name] || []).slice().forEach(function (fn) { try { fn(payload); } catch (e) {} }); }
  function t(k, loc) { var s = STRINGS[loc || cfg.locale] || STRINGS.en; return s[k] != null ? s[k] : STRINGS.en[k]; }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(n, loc) { try { return new Intl.NumberFormat(loc || cfg.locale).format(n); } catch (e) { return String(n); } }
  function word(score, loc) { return score >= 4.5 ? t("excellent", loc) : score >= 4 ? t("great", loc) : t("good", loc); }
  function stars(score, cls) {
    var out = "";
    for (var i = 1; i <= 5; i++) { var f = Math.max(0, Math.min(1, score - (i - 1))); out += '<span class="trj-star' + (cls ? " " + cls : "") + '" style="--trj-fill:' + Math.round(f * 100) + '%" aria-hidden="true"></span>'; }
    return '<span class="trj-stars" role="img" aria-label="' + score + ' out of 5 stars">' + out + "</span>";
  }
  var LOGO = '<svg class="trj-logo" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h12v3H11v11H8V8H3z" fill="currentColor"/><path d="M12.5 15.5l2.5 2.5 6-7" fill="none" stroke="var(--trj-accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  BRAND = '<span class="trj-brand">' + LOGO + '<span class="trj-brand-text">TrustReviews</span></span>';
  var BRAND;
  var CHECK = '<svg class="trj-check" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="var(--trj-accent)"/><path d="M4.5 8.2l2.2 2.2 4.8-4.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- base CSS (all hooks are .trj-* classes and --trj-* variables) ---------- */
  function css() {
    if (cssDone) return; cssDone = true;
    var s = d.createElement("style"); s.id = "trj-base";
    s.textContent = [
      ".trj{--trj-bg:#fff;--trj-fg:#0c3035;--trj-muted:#5b6b6d;--trj-accent:#14b8a6;--trj-star:#00b67a;--trj-star-empty:#dfe5e4;--trj-border:#e3e9e8;--trj-radius:8px;--trj-font:inherit;--trj-size:14px;--trj-shadow:0 8px 24px rgba(12,48,53,.12);",
      "font-family:var(--trj-font);font-size:var(--trj-size);line-height:1.35;color:var(--trj-fg);box-sizing:border-box;-webkit-font-smoothing:antialiased}",
      ".trj *,.trj *::before,.trj *::after{box-sizing:border-box}",
      ".trj[data-theme=dark]{--trj-bg:#0c3035;--trj-fg:#f2f7f6;--trj-muted:#a9c2bf;--trj-border:#1f4a50;--trj-star-empty:#2c5a60}",
      "@media (prefers-color-scheme:dark){.trj[data-theme=auto]{--trj-bg:#0c3035;--trj-fg:#f2f7f6;--trj-muted:#a9c2bf;--trj-border:#1f4a50;--trj-star-empty:#2c5a60}}",
      ".trj a{color:inherit}",
      ".trj-stars{display:inline-flex;gap:2px;vertical-align:middle}",
      ".trj-star{width:1.15em;height:1.15em;display:inline-block;background:linear-gradient(90deg,var(--trj-star) var(--trj-fill),var(--trj-star-empty) var(--trj-fill));-webkit-mask:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'/></svg>\") center/contain no-repeat;mask:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'/></svg>\") center/contain no-repeat}",
      ".trj-star.sq{-webkit-mask:none;mask:none;width:1.35em;height:1.35em;border-radius:2px;position:relative}",
      ".trj .trj-logo{display:inline-block;width:1.2em;height:1.2em;max-width:none;flex:none;color:var(--trj-fg);vertical-align:-.2em}",
      ".trj .trj-brand{display:inline-flex;align-items:center;gap:.3em;white-space:nowrap;font-weight:600;flex:none;line-height:1}",
      ".trj .trj-brand .trj-logo{width:1.1em;height:1.1em;vertical-align:0}",
      ".trj-banner .trj-bn-t{display:flex;align-items:flex-start;line-height:1.35;gap:.45em;min-width:0;flex:1 1 12em}.trj-banner .trj-bn-t>span{min-width:0;overflow-wrap:anywhere}.trj-banner .trj-logo{flex:none;margin-top:.04em}.trj-banner{max-width:100%}.trj-banner a{flex:none;white-space:nowrap}",
      ".trj-strip>span{white-space:nowrap}.trj-strip .trj-brand{margin-left:.3em}",
      ".trj .trj-check{display:inline-block;width:1em;height:1em;max-width:none;vertical-align:-.15em;flex:none}",
      ".trj .trj-ver{display:inline-flex;align-items:center;gap:.3em;white-space:nowrap;flex:0 1 auto;max-width:100%;min-width:0}",
      ".trj .trj-ver>span{white-space:normal;min-width:0}",
      ".trj-toast .trj-body{min-width:0;overflow-wrap:anywhere}",
      ".trj .trj-time{white-space:nowrap}",
      ".trj-muted{color:var(--trj-muted)}.trj-b{font-weight:600}",
      ".trj-box{background:var(--trj-bg);border:1px solid var(--trj-border);border-radius:var(--trj-radius)}",
      ".trj-shadow .trj-box,.trj-box.trj-shadow{box-shadow:var(--trj-shadow)}",
      /* badge layouts */
      ".trj-mini{display:inline-flex;align-items:center;gap:.5em}",
      ".trj-card{display:inline-grid;gap:.45em;padding:1em 1.2em;min-width:14em}",
      ".trj-card .trj-score{font-size:1.9em;font-weight:700;letter-spacing:-.02em}",
      ".trj-strip{display:flex;align-items:center;gap:.8em;padding:.6em 1em;flex-wrap:wrap}",
      ".trj-pill{display:inline-flex;align-items:center;gap:.45em;padding:.35em .8em;border-radius:999px;border:1px solid var(--trj-border);background:var(--trj-bg)}",
      ".trj-circle{display:inline-grid;place-items:center;width:7.5em;height:7.5em;border-radius:50%;border:.35em solid var(--trj-accent);background:var(--trj-bg);text-align:center;padding:.6em}",
      ".trj-circle strong{font-size:2em;line-height:1}",
      ".trj-seal{display:inline-grid;place-items:center;gap:.2em;width:8.5em;height:8.5em;border-radius:50%;background:var(--trj-fg);color:var(--trj-bg);text-align:center;border:3px double var(--trj-accent);padding:.8em;font-size:.95em}",
      ".trj-seal .trj-logo{color:var(--trj-bg)}",
      ".trj-carousel{position:relative;padding:1em 1.2em;max-width:26em}",
      ".trj-carousel blockquote{margin:.5em 0;min-height:3.2em}",
      ".trj-nav{display:flex;gap:.4em;justify-content:flex-end}",
      ".trj-nav button{border:1px solid var(--trj-border);background:var(--trj-bg);color:var(--trj-fg);border-radius:calc(var(--trj-radius) / 2);width:2em;height:2em;cursor:pointer;font:inherit}",
      ".trj-list{display:grid;gap:.7em;padding:1em;max-width:28em}",
      ".trj-list article{border-top:1px solid var(--trj-border);padding-top:.7em}",
      ".trj-list article:first-of-type{border-top:0;padding-top:0}",
      ".trj-micro{font-size:.9em}",
      ".trj-footer{display:flex;align-items:center;justify-content:center;gap:.7em;padding:.7em 1em;border-radius:0;border-left:0;border-right:0;width:100%}",
      ".trj-floating{position:fixed;z-index:2147483000;display:inline-flex;align-items:center;gap:.5em;padding:.6em .9em}",
      ".trj-product{display:inline-flex;align-items:center;gap:.4em}",
      ".trj-product a{color:var(--trj-muted);text-decoration:underline;text-underline-offset:2px}",
      ".trj-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(12em,1fr));gap:.7em}",
      ".trj-grid article{padding:.8em}",
      ".trj-quote{padding:1.2em 1.4em;max-width:26em}",
      ".trj-quote blockquote{margin:.4em 0 .6em;font-size:1.15em;line-height:1.4}",
      ".trj-bars{display:grid;gap:.35em;padding:1em 1.2em;width:16em;max-width:100%}",
      ".trj-bars .r{display:grid;grid-template-columns:3em 1fr 2.5em;align-items:center;gap:.5em;font-size:.9em}",
      ".trj-bars .tr{height:.55em;background:var(--trj-star-empty);border-radius:3px;overflow:hidden}",
      ".trj-bars .tr i{display:block;height:100%;background:var(--trj-star)}",
      ".trj-logoline{display:inline-flex;align-items:center;gap:.5em;padding:.4em .7em;flex-wrap:wrap;max-width:100%}",
      ".trj-banner{display:flex;align-items:center;justify-content:space-between;gap:1em;padding:1em 1.3em;background:var(--trj-fg);color:var(--trj-bg);flex-wrap:wrap}",
      ".trj-banner .trj-logo{color:var(--trj-bg)}",
      ".trj-banner a{background:var(--trj-accent);color:#fff;padding:.5em .9em;border-radius:calc(var(--trj-radius) / 1.5);text-decoration:none;font-weight:600}",
      ".trj-vertical{display:inline-grid;justify-items:center;gap:.35em;padding:1em;text-align:center;min-width:9em}",
      ".trj-mark{display:inline-flex;align-items:center;gap:.4em;padding:.35em .7em;border:1.5px solid var(--trj-accent);border-radius:calc(var(--trj-radius) / 2);font-weight:600;font-size:.9em}",
      /* event toasts */
      ".trj-toasts{position:fixed;z-index:2147483001;display:grid;gap:.6em;pointer-events:none;max-width:calc(100vw - 24px)}",
      ".trj-toasts[data-pos=bottom-left]{left:16px;bottom:16px}.trj-toasts[data-pos=bottom-right]{right:16px;bottom:16px}",
      ".trj-toasts[data-pos=top-left]{left:16px;top:16px}.trj-toasts[data-pos=top-right]{right:16px;top:16px}",
      ".trj-toast{pointer-events:auto;display:flex;align-items:center;gap:.75em;width:var(--trj-width,320px);max-width:100%;padding:.75em .9em;background:var(--trj-bg);color:var(--trj-fg);border:1px solid var(--trj-border);border-radius:var(--trj-radius);position:relative}",
      ".trj-toast.trj-shadow{box-shadow:var(--trj-shadow)}",
      ".trj-toast .trj-av{width:2.9em;height:2.9em;border-radius:50%;object-fit:cover;flex:none;background:var(--trj-star-empty)}",
      ".trj-toast .trj-ic{width:2.9em;height:2.9em;border-radius:50%;flex:none;display:grid;place-items:center;background:color-mix(in srgb,var(--trj-accent) 16%,var(--trj-bg));color:var(--trj-accent);font-weight:700}",
      ".trj-toast .trj-line{margin:0;font-size:1em}",
      ".trj-toast .trj-meta{margin:.2em 0 0;font-size:.82em;color:var(--trj-muted);display:flex;align-items:center;gap:.1em .35em;flex-wrap:wrap}",
      ".trj-toast .trj-x{position:absolute;top:.3em;right:.35em;border:0;background:none;color:var(--trj-muted);cursor:pointer;font:inherit;font-size:1.1em;line-height:1;padding:.2em .35em;border-radius:4px}",
      ".trj-toast[data-design=pill]{border-radius:999px;padding:.45em .9em .45em .45em;width:auto}",
      ".trj-toast[data-design=pill] .trj-av,.trj-toast[data-design=pill] .trj-ic{width:2.2em;height:2.2em}",
      ".trj-toast[data-design=pill] .trj-x{position:static}",
      ".trj-toast[data-design=minimal]{border:0;background:transparent;padding:.3em 0;box-shadow:none!important}",
      ".trj-toast[data-design=large]{flex-direction:column;align-items:stretch;padding:0;overflow:hidden}",
      ".trj-toast[data-design=large] .trj-av{width:100%;height:9em;border-radius:0}",
      ".trj-toast[data-design=large] .trj-body{padding:.8em 1em}",
      ".trj-toast[data-design=bar]{border-radius:0;border-width:0 0 0 4px;border-color:var(--trj-accent)}",
      ".trj-toasts.trj-edge{left:0!important;right:0!important;max-width:none}",
      ".trj-toasts.trj-edge .trj-toast{width:100%;border-radius:0}",
      ".trj-anim-slide{animation:trjSlide .35s ease}.trj-anim-fade{animation:trjFade .35s ease}",
      ".trj-out{opacity:0;transition:opacity .25s ease}",
      "@keyframes trjSlide{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
      "@keyframes trjFade{from{opacity:0}to{opacity:1}}",
      "@media (prefers-reduced-motion:reduce){.trj-anim-slide,.trj-anim-fade{animation:none}}",
      "@media (max-width:600px){.trj-toasts[data-mobile=bottom]{left:8px!important;right:8px!important;top:auto!important;bottom:8px!important}.trj-toasts[data-mobile=bottom] .trj-toast{width:100%}.trj-toasts[data-mobile=hide]{display:none}}"
    ].join("\n");
    (d.head || d.documentElement).appendChild(s);
  }

  function applyVars(el, o) {
    var map = { bg: "--trj-bg", fg: "--trj-fg", text: "--trj-fg", muted: "--trj-muted", accent: "--trj-accent", star: "--trj-star", border: "--trj-border", font: "--trj-font", width: "--trj-width" };
    Object.keys(map).forEach(function (k) { if (o[k] != null && o[k] !== "") el.style.setProperty(map[k], String(o[k])); });
    if (o.radius != null) el.style.setProperty("--trj-radius", typeof o.radius === "number" ? o.radius + "px" : o.radius);
    if (o.size != null) el.style.setProperty("--trj-size", ({ sm: "12px", md: "14px", lg: "16px" })[o.size] || (typeof o.size === "number" ? o.size + "px" : o.size));
    if (o.fontSize != null) el.style.setProperty("--trj-size", typeof o.fontSize === "number" ? o.fontSize + "px" : o.fontSize);
  }

  /* ---------- badges: 20 styles ---------- */
  function biz() { return cfg.data.business; }
  function revs(o) { var m = o.minStars || 0; return cfg.data.reviews.filter(function (r) { return r.rating >= m; }); }
  var STYLES = {
    "mini-stars": function (o, b) { return '<span class="trj-mini">' + stars(b.score) + ' <span class="trj-b">' + b.score.toFixed(1) + '</span> <span class="trj-muted">(' + fmt(b.count, o.locale) + ")</span></span>"; },
    "card": function (o, b) { return '<div class="trj-box trj-card">' + (o.showLogo ? BRAND : "") + '<span class="trj-score">' + b.score.toFixed(1) + '<span class="trj-muted" style="font-size:.5em;font-weight:500"> / 5</span></span>' + stars(b.score) + '<span class="trj-muted">' + t("based", o.locale) + " " + fmt(b.count, o.locale) + " " + t("reviews", o.locale) + "</span></div>"; },
    "strip": function (o, b) { return '<div class="trj-box trj-strip"><span class="trj-b">' + word(b.score, o.locale) + "</span>" + stars(b.score) + '<span><span class="trj-b">' + b.score.toFixed(1) + '</span> <span class="trj-muted">' + fmt(b.count, o.locale) + " " + t("reviews", o.locale) + "</span></span>" + (o.showLogo ? BRAND : "") + "</div>"; },
    "pill": function (o, b) { return '<span class="trj-pill">' + (o.showLogo ? LOGO : "") + stars(b.score) + ' <span class="trj-b">' + b.score.toFixed(1) + "</span></span>"; },
    "score-circle": function (o, b) { return '<div class="trj-circle"><div><strong>' + b.score.toFixed(1) + '</strong><div class="trj-muted" style="font-size:.85em">' + fmt(b.count, o.locale) + " " + t("reviews", o.locale) + "</div></div></div>"; },
    "seal": function (o, b) { return '<div class="trj-seal">' + LOGO + '<span class="trj-b">' + t("verifiedReviews", o.locale) + "</span><span>" + b.verified + "% " + "ID checked</span></div>"; },
    "carousel": function (o) { var r = revs(o); if (!r.length) return ""; return '<div class="trj-box trj-carousel" data-trj-carousel data-i="0" aria-roledescription="carousel"><div data-slide>' + slide(r[0]) + '</div><div class="trj-nav"><button type="button" data-prev aria-label="Previous review">&#8249;</button><button type="button" data-next aria-label="Next review">&#8250;</button></div></div>'; },
    "review-list": function (o) { return '<div class="trj-box trj-list">' + revs(o).slice(0, o.limit || 3).map(function (r) { return "<article>" + stars(r.rating) + '<p class="trj-b" style="margin:.3em 0 .1em">' + esc(r.title) + '</p><p style="margin:0">' + esc(r.text) + '</p><p class="trj-muted" style="margin:.3em 0 0;font-size:.85em">' + esc(r.name) + " · " + esc(r.date) + "</p></article>"; }).join("") + "</div>"; },
    "micro": function (o, b) { return '<span class="trj-micro">' + word(b.score, o.locale) + " · " + b.score.toFixed(1) + " out of 5 · " + fmt(b.count, o.locale) + " " + t("reviews", o.locale) + (o.showLogo ? " · TrustReviews" : "") + "</span>"; },
    "dark-card": function (o, b) { return '<div class="trj-box trj-card" data-force-dark>' + '<span class="trj-score">' + b.score.toFixed(1) + "</span>" + stars(b.score) + '<span class="trj-muted">' + fmt(b.count, o.locale) + " " + t("reviews", o.locale) + "</span>" + (o.showLogo ? BRAND : "") + "</div>"; },
    "footer-bar": function (o, b) { return '<div class="trj-box trj-footer"><span>' + t("verifiedReviews", o.locale) + "</span>" + stars(b.score) + '<span class="trj-b">' + b.score.toFixed(1) + '/5</span><span class="trj-muted">' + fmt(b.count, o.locale) + " " + t("reviews", o.locale) + "</span>" + (o.showLogo ? LOGO : "") + "</div>"; },
    "floating": function (o, b) { return '<div class="trj-box trj-floating trj-shadow">' + (o.showLogo ? LOGO : "") + stars(b.score) + '<span class="trj-b">' + b.score.toFixed(1) + "</span></div>"; },
    "product-stars": function (o, b) { return '<span class="trj-product">' + stars(b.score) + ' <a href="#reviews">' + fmt(b.count, o.locale) + " " + t("reviews", o.locale) + "</a></span>"; },
    "review-grid": function (o) { return '<div class="trj-grid">' + revs(o).slice(0, o.limit || 4).map(function (r) { return '<article class="trj-box">' + stars(r.rating) + '<p class="trj-b" style="margin:.35em 0 .15em">' + esc(r.title) + '</p><p class="trj-muted" style="margin:0;font-size:.9em">' + esc(r.name) + "</p></article>"; }).join("") + "</div>"; },
    "quote": function (o) { var r = revs(o)[0]; if (!r) return ""; return '<figure class="trj-box trj-quote" style="margin:0">' + stars(r.rating) + "<blockquote>" + esc(r.text) + '</blockquote><figcaption class="trj-muted" style="display:flex;align-items:center;gap:.35em;flex-wrap:wrap">' + esc(r.name) + " · " + CHECK + " " + t("verified", o.locale) + "</figcaption></figure>"; },
    "rating-bars": function (o, b) { return '<div class="trj-box trj-bars"><div><span class="trj-b" style="font-size:1.3em">' + b.score.toFixed(1) + "</span> " + stars(b.score) + "</div>" + b.dist.map(function (p, i) { return '<div class="r"><span>' + (5 - i) + ' star</span><span class="tr"><i style="width:' + p + '%"></i></span><span class="trj-muted">' + p + "%</span></div>"; }).join("") + "</div>"; },
    "logo-line": function (o, b) { return '<span class="trj-box trj-logoline">' + BRAND + stars(b.score, "sq") + "</span>"; },
    "banner": function (o, b) { return '<div class="trj-box trj-banner"><span class="trj-bn-t">' + (o.showLogo ? LOGO : "") + '<span><span class="trj-b">' + word(b.score, o.locale) + "</span> " + b.score.toFixed(1) + "/5 from " + fmt(b.count, o.locale) + " verified " + t("reviews", o.locale) + '</span></span><a href="https://trustreviews.io/' + esc(b.domain) + '" target="_blank" rel="noopener">' + t("read", o.locale) + "</a></div>"; },
    "vertical": function (o, b) { return '<div class="trj-box trj-vertical">' + (o.showLogo ? LOGO : "") + '<span class="trj-b">' + word(b.score, o.locale) + "</span>" + stars(b.score) + '<span class="trj-muted">' + fmt(b.count, o.locale) + " " + t("reviews", o.locale) + "</span></div>"; },
    "trustmark": function (o, b) { return '<span class="trj-mark">' + CHECK + " " + t("verifiedReviews", o.locale) + " · " + b.score.toFixed(1) + "</span>"; }
  };
  function slide(r) { return stars(r.rating) + "<blockquote>" + esc(r.text) + '</blockquote><p class="trj-muted" style="margin:0">' + esc(r.name) + " · " + esc(r.date) + "</p>"; }

  function resolve(target) { return typeof target === "string" ? d.querySelector(target) : target; }

  function badge(target, opts) {
    css();
    var o = Object.assign({ style: "mini-stars", theme: cfg.theme, locale: cfg.locale, showLogo: true, minStars: 0, shadow: false, position: "bottom-right" }, opts || {});
    var host = resolve(target);
    if (!host && o.style !== "floating") throw new Error("TrustReviews.badge: target not found");
    var el = d.createElement("div");
    el.className = "trj trj-badge trj-style-" + o.style + (o.shadow ? " trj-shadow" : "") + (o.className ? " " + o.className : "");
    function render() {
      var fn = STYLES[o.style] || STYLES["mini-stars"];
      el.setAttribute("data-theme", o.style === "dark-card" ? "dark" : o.theme);
      applyVars(el, o);
      el.innerHTML = fn(o, biz());
      if (o.style === "floating") { var f = el.firstChild; var p = String(o.position).split("-"); f.style[p[0]] = "16px"; f.style[p[1]] = "16px"; }
      var car = el.querySelector("[data-trj-carousel]");
      if (car) {
        var list = revs(o), go = function (dir) { var i = (+car.getAttribute("data-i") + dir + list.length) % list.length; car.setAttribute("data-i", i); car.querySelector("[data-slide]").innerHTML = slide(list[i]); };
        car.querySelector("[data-prev]").onclick = function () { go(-1); }; car.querySelector("[data-next]").onclick = function () { go(1); };
      }
    }
    render();
    (host || d.body).appendChild(el);
    var api = { el: el, options: o, update: function (n) { Object.assign(o, n || {}); el.removeAttribute("style"); render(); return api; }, destroy: function () { el.remove(); badges = badges.filter(function (b) { return b !== api; }); } };
    badges.push(api);
    emit("badge", api);
    return api;
  }

  /* ---------- events (toasts) ---------- */
  function eventLine(e) {
    if (e.type === "custom") return e.text || "did something";
    if (e.type === "review_posted") return "left a " + (e.rating || 5) + "-star review" + (e.item ? " for " + e.item : "");
    if (e.type === "add_to_cart") return "added " + (e.item || "an item") + " to their cart";
    return (VERBS[e.type] || "did") + " " + (e.item || "");
  }
  function ago(m, loc) { m = +m || 0; if (m < 1) return "just now"; if (m < 60) return m + " " + t("min", loc) + (t("ago", loc) ? " " + t("ago", loc) : ""); var h = Math.round(m / 60); return h + " h " + (t("ago", loc) || ""); }
  var ICONS = { purchase: "£", booking: "✓", signup: "+", review_posted: "★", subscription: "↻", download: "↓", add_to_cart: "+", custom: "•" };

  function toastEl(e, o) {
    var el = d.createElement("div");
    el.className = "trj trj-toast" + (o.shadow !== false ? " trj-shadow" : "") + (o.animation && o.animation !== "none" ? " trj-anim-" + o.animation : "");
    el.setAttribute("data-design", o.design || "classic");
    el.setAttribute("data-theme", o.design === "dark" ? "dark" : (o.theme || cfg.theme));
    el.setAttribute("role", "status");
    applyVars(el, o);
    var photo = o.design !== "nophoto" && o.design !== "minimal" && o.showPhoto !== false;
    var av = photo ? (e.avatar ? '<img class="trj-av" src="' + esc(e.avatar) + '" alt="" loading="lazy">' : '<span class="trj-ic" aria-hidden="true">' + (ICONS[e.type] || "•") + "</span>") : "";
    var meta = [];
    if (o.showTime !== false) meta.push('<span class="trj-time">' + esc(ago(e.minutes, o.locale)) + "</span>");
    if (o.showVerified !== false) meta.push('<span class="trj-ver">' + CHECK + "<span>" + esc(t("verified", o.locale)) + "</span></span>");
    el.innerHTML = av + '<div class="trj-body"><p class="trj-line"><span class="trj-b">' + esc(e.name || "Someone") + "</span>" + (e.city ? " " + esc(t("from", o.locale)) + " " + esc(e.city) : "") + " " + esc(eventLine(e)) + "</p>" +
      (meta.length ? '<p class="trj-meta">' + meta.join('<span aria-hidden="true">·</span>') + "</p>" : "") + "</div>" +
      (o.closable !== false ? '<button type="button" class="trj-x" aria-label="Dismiss">&times;</button>' : "");
    if (o.customCSS) { var st = d.createElement("style"); st.textContent = o.customCSS; el.appendChild(st); }
    return el;
  }
  function stack(o) {
    var pos = o.position || "bottom-left";
    var s = d.querySelector('.trj-toasts[data-pos="' + pos + '"]');
    if (!s) { s = d.createElement("div"); s.className = "trj-toasts"; s.setAttribute("data-pos", pos); s.setAttribute("aria-live", "polite"); d.body.appendChild(s); }
    s.setAttribute("data-mobile", o.mobile || "bottom");
    s.classList.toggle("trj-edge", o.design === "bar" && o.edge === true);
    return s;
  }
  function show(e, opts) {
    css();
    var o = Object.assign({ design: "classic", position: "bottom-left", duration: 5000, animation: "slide", theme: cfg.theme, locale: cfg.locale }, (evState && evState.opts) || {}, opts || {});
    var el = toastEl(e, o), s = stack(o);
    while (s.children.length >= (o.stackLimit || 1)) s.firstChild.remove();
    s.appendChild(el);
    var timer, close = function (why) { clearTimeout(timer); el.classList.add("trj-out"); setTimeout(function () { el.remove(); }, 260); emit("close", { event: e, reason: why }); };
    var x = el.querySelector(".trj-x"); if (x) x.onclick = function (ev) { ev.stopPropagation(); close("dismiss"); };
    el.addEventListener("click", function () { emit("click", { event: e }); });
    if (o.duration > 0) timer = setTimeout(function () { close("timeout"); }, o.duration);
    emit("show", { event: e, el: el });
    return { el: el, close: close };
  }
  function render(e, opts) { css(); var el = toastEl(e, Object.assign({ design: "classic", animation: "none", closable: false }, opts || {})); return el; }
  function start(opts) {
    stop();
    var o = Object.assign({ interval: 8000, delay: 2000, maxPerSession: 5, events: null, shuffle: true }, opts || {});
    var seen = 0;
    try { seen = +(sessionStorage.getItem("trj_seen") || 0); } catch (e) {}
    var list = (o.events || cfg.data.events).slice(), i = 0;
    evState = { opts: o, timer: null };
    var tick = function () {
      if (!evState) return;
      if (o.maxPerSession && seen >= o.maxPerSession) { stop(); emit("limit", { shown: seen }); return; }
      var e = o.shuffle ? list[Math.floor(Math.random() * list.length)] : list[i++ % list.length];
      show(e, o); seen++;
      try { sessionStorage.setItem("trj_seen", seen); } catch (er) {}
      evState.timer = setTimeout(tick, o.interval);
    };
    evState.timer = setTimeout(tick, o.delay);
    emit("start", o);
  }
  function stop() { if (evState) { clearTimeout(evState.timer); evState = null; emit("stop", {}); } }

  /* ---------- sending events: TrustReviews.events.track ---------- */
  var DEMO_VERIFY = "https://trustreviews.io/verify/event/example";
  var queue = [], flushTimer = null, inflight = 0, sentKeys = {};
  function TRError(code, message, status, details) { var e = new Error(message); e.name = "TrustReviewsError"; e.code = code; if (status) e.status = status; if (details) e.details = details; return e; }
  function log() { if (cfg.debug && w.console) console.info.apply(console, ["[trustreviews]"].concat([].slice.call(arguments))); }
  function keyKind(k) { if (!k) return "none"; if (/^sk_/.test(k)) return "secret"; if (/^pk_demo_/.test(k)) return "demo"; if (/^pk_test_/.test(k)) return "test"; if (/^pk_live_/.test(k)) return "live"; return "invalid"; }
  function rid() { var a = new Uint8Array(10); (w.crypto && w.crypto.getRandomValues) ? w.crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; }); return [].map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function sha256hex(str) {
    if (!(w.crypto && w.crypto.subtle && w.TextEncoder)) return Promise.reject(TRError("crypto_unavailable", "SHA-256 hashing needs a secure (HTTPS) page. Hash the user id on your server and pass id_hash instead."));
    return w.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function (buf) { return [].map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); });
  }
  function clean(o) { Object.keys(o).forEach(function (k) { if (o[k] === undefined || o[k] === null || o[k] === "") delete o[k]; else if (typeof o[k] === "object" && !Array.isArray(o[k])) { clean(o[k]); if (!Object.keys(o[k]).length) delete o[k]; } }); return o; }
  function buildBody(name, x, o, idHash) {
    var c = x.consent || {};
    var item = typeof x.item === "object" && x.item ? x.item : { name: x.item || x.description, url: x.item_url, image_url: x.item_image_url, sku: x.sku };
    return clean({
      event_name: name,
      event_id: o.idempotencyKey || x.event_id || x.order_id || "sdk_" + rid(),
      occurred_at: x.occurred_at ? new Date(x.occurred_at).toISOString() : new Date().toISOString(),
      user: { id_hash: idHash, first_name: x.first_name, last_name: x.last_name, display_name_format: x.display_name_format, photo_url: x.photo_url },
      location: { city: x.city, country_code: x.country_code || x.country },
      item: item,
      value: x.value != null ? { amount: Number(x.value), currency: x.currency, show_value: x.show_value === true } : undefined,
      display: { show: c.display !== false, message_template: x.message_template, verb: x.verb, ttl_minutes: x.ttl_minutes },
      consent: { consent_given: true, consent_timestamp: c.timestamp ? new Date(c.timestamp).toISOString() : new Date().toISOString(), consent_method: c.method || "website" },
      metadata: x.metadata,
      test: o.test === true || keyKind(o.key || cfg.key) === "test" ? true : undefined
    });
  }
  function toToast(b) { return { type: VERBS[b.event_name] ? b.event_name : "custom", text: VERBS[b.event_name] ? undefined : b.event_name.replace(/_/g, " "), name: b.user.first_name + (b.user.last_name ? " " + b.user.last_name.charAt(0) + "." : ""), city: b.location && b.location.city, item: b.item && b.item.name, avatar: b.user.photo_url, minutes: 0 }; }
  function track(eventName, data, opts) {
    var x = data || {}, o = Object.assign({}, opts || {}), key = o.key || cfg.key, kind = keyKind(key);
    var fail = function (err) { emit("error", { event_name: eventName, error: err }); log(err.code, err.message); return Promise.reject(err); };
    if (kind === "secret") { if (w.console) console.warn("[trustreviews] Secret keys (sk_) must never be used in the browser. Use a publishable key (pk_live_ or pk_test_) or send events from your server."); return fail(TRError("secret_key_in_browser", "Refused: a secret key (sk_) was passed in the browser. Use a publishable key (pk_live_ or pk_test_).")); }
    if (kind === "invalid") return fail(TRError("invalid_key", "Unknown key format. Use a publishable key that starts with pk_live_ or pk_test_."));
    if (!/^[a-z0-9_]{1,64}$/.test(String(eventName || ""))) return fail(TRError("invalid_event_name", "event_name must be 1 to 64 lowercase letters, numbers or underscores, like purchase or booking."));
    var c = x.consent;
    if (!c || (c.display !== true && c.consent_given !== true)) return fail(TRError("consent_required", "Consent is required. Pass consent: { display: true } once the customer has agreed to be shown."));
    if (!x.first_name) return fail(TRError("invalid_request", "first_name is required."));
    if (!x.last_name) return fail(TRError("invalid_request", "last_name is required. Only its initial is shown by default."));
    if (x.user_id == null && !x.id_hash) return fail(TRError("invalid_request", "user_id (hashed in the browser) or id_hash (hashed on your server) is required."));
    if (x.ip) log("ip ignored: the browser never sends an IP. The server masks the request IP to 123.123.123.xxx.");
    var demo = kind === "none" || kind === "demo";
    var salt = o.salt || cfg.salt || (demo ? "demo_salt" : null);
    if (x.user_id != null && !x.id_hash && !salt) return fail(TRError("salt_required", "Set salt in init() to hash user_id, or hash it on your server and pass id_hash."));
    var hashP = x.id_hash ? Promise.resolve(String(x.id_hash)) : sha256hex(salt + String(x.user_id));
    return hashP.then(function (h) {
      var body = buildBody(eventName, x, o, h), ik = body.event_id;
      if (sentKeys[ik]) { log("duplicate idempotency key, returning the first result", ik); return sentKeys[ik]; }
      var req = { method: "POST", url: (o.endpoint || cfg.endpoint) + "/events", headers: { "Content-Type": "application/json", "Idempotency-Key": ik }, body: body };
      if (!demo) req.headers.Authorization = "Bearer " + key.slice(0, 12) + "…";
      emit("queued", { event_name: eventName, idempotency_key: ik, request: req, demo: demo, dryRun: !!(o.dryRun || cfg.dryRun) });
      log("queued", req);
      var p;
      if (o.dryRun || cfg.dryRun) p = Promise.resolve({ dry_run: true, id: null, verify_url: null, request: req });
      else if (demo) p = new Promise(function (res) {
        setTimeout(function () {
          var r = { id: "evt_demo_" + rid().slice(0, 10), status: "accepted", created_at: new Date().toISOString(), verify_url: DEMO_VERIFY, display_name: toToast(body).name, demo: true };
          if (o.showToast) show(toToast(body), typeof o.showToast === "object" ? o.showToast : {});
          res(r);
        }, 250);
      });
      else p = new Promise(function (res, rej) { queue.push({ body: body, key: key, endpoint: o.endpoint || cfg.endpoint, tries: 0, res: res, rej: rej, showToast: o.showToast }); schedule(); });
      p = p.then(function (r) { emit("sent", { event_name: eventName, idempotency_key: ik, request: req, response: r }); log("sent", r); return r; },
                 function (err) { delete sentKeys[ik]; emit("error", { event_name: eventName, idempotency_key: ik, request: req, error: err }); log("error", err.code, err.message); throw err; });
      sentKeys[ik] = p;
      return p;
    }, fail);
  }
  function schedule(ms) { if (!flushTimer) flushTimer = setTimeout(flush, ms != null ? ms : cfg.flushInterval); }
  function flush() {
    flushTimer = null;
    var now = Date.now(), ready = queue.filter(function (q) { return !q.at || q.at <= now; });
    if (!ready.length) { if (queue.length) schedule(Math.max(50, Math.min.apply(null, queue.map(function (q) { return q.at; })) - now)); return; }
    var byKey = {};
    ready.forEach(function (q) { var k = q.key + "|" + q.endpoint; (byKey[k] = byKey[k] || []).push(q); });
    Object.keys(byKey).forEach(function (k) { send(byKey[k].slice(0, 50)); });
  }
  function send(items) {
    items.forEach(function (q) { queue.splice(queue.indexOf(q), 1); });
    var one = items.length === 1, it0 = items[0];
    var headers = { "Content-Type": "application/json", Authorization: "Bearer " + it0.key };
    if (one) headers["Idempotency-Key"] = it0.body.event_id;
    inflight++;
    fetch(it0.endpoint + (one ? "/events" : "/events/batch"), { method: "POST", headers: headers, body: JSON.stringify(one ? it0.body : { events: items.map(function (q) { return q.body; }) }), keepalive: true, credentials: "omit" })
      .then(function (r) {
        return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {} return { r: r, j: j }; });
      })
      .then(function (x) {
        inflight--;
        var r = x.r, j = x.j;
        if (r.ok) {
          var results = one ? [j] : ((j && j.results) || []);
          items.forEach(function (q, i) { var res = results[i] || {}; if (res.error) q.rej(TRError(res.error.code || "rejected", res.error.message || "Event rejected.", res.error.status || 422)); else { if (q.showToast) show(toToast(q.body), typeof q.showToast === "object" ? q.showToast : {}); q.res(res); } });
          return;
        }
        var er = (j && j.error) || {};
        if (r.status === 429 || r.status >= 500) return retry(items, TRError(er.code || "server_error", er.message || "The TrustReviews API answered " + r.status + ".", r.status), +(r.headers.get("retry-after") || 0) * 1000);
        var msg = er.message || ("Request failed with status " + r.status + ".");
        if (r.status === 401) msg += " API keys are not issued yet, so the TrustReviews API currently answers 401 to every request.";
        items.forEach(function (q) { q.rej(TRError(er.code || "http_" + r.status, msg, r.status, j)); });
      }, function (netErr) { inflight--; retry(items, TRError("network_error", "Could not reach the TrustReviews API: " + (netErr && netErr.message || "network error") + ".")); });
  }
  function retry(items, err, after) {
    items.forEach(function (q) {
      q.tries++;
      if (q.tries > cfg.maxRetries) { q.rej(err); return; }
      q.at = Date.now() + Math.max(after || 0, Math.min(30000, 1000 * Math.pow(2, q.tries - 1)) * (0.8 + Math.random() * 0.4));
      queue.push(q); log("retry", q.tries, "in", q.at - Date.now(), "ms", err.code);
    });
    schedule(Math.max(50, Math.min.apply(null, queue.map(function (q) { return q.at || 0; })) - Date.now()));
  }
  function beaconFlush() {
    if (!queue.length || !(w.navigator && navigator.sendBeacon)) return;
    var groups = {};
    queue.forEach(function (q) { (groups[q.key + "|" + q.endpoint] = groups[q.key + "|" + q.endpoint] || []).push(q); });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k], url = g[0].endpoint + "/events/batch?key=" + encodeURIComponent(g[0].key);
      var ok = false;
      try { ok = navigator.sendBeacon(url, new Blob([JSON.stringify({ events: g.map(function (q) { return q.body; }) })], { type: "text/plain;charset=UTF-8" })); } catch (e) {}
      if (ok) g.forEach(function (q) { queue.splice(queue.indexOf(q), 1); q.res({ id: null, verify_url: null, status: "sent_by_beacon", beacon: true }); });
    });
  }
  w.addEventListener("pagehide", beaconFlush);
  d.addEventListener("visibilitychange", function () { if (d.visibilityState === "hidden") beaconFlush(); });

  function init(opts) {
    opts = opts || {};
    var k = opts.key || null;
    if (k && /^sk_/.test(k)) { if (w.console) console.warn("[trustreviews] Refused a secret key (sk_). Never put secret keys in browser code. Use a publishable key (pk_live_ or pk_test_)."); k = null; }
    Object.assign(cfg, { key: k, theme: opts.theme || "light", locale: opts.locale || "en" });
    ["salt", "endpoint", "debug", "dryRun", "flushInterval", "maxRetries"].forEach(function (n) { if (opts[n] != null) cfg[n] = opts[n]; });
    opts = Object.assign({}, opts, { key: k });
    cfg.data = opts.data || SAMPLE; cfg.demo = true;
    css();
    // A live key loads real data. The public API currently answers 401, so sample data stays in place.
    if (opts.key && !/^pk_(demo|test)_/.test(opts.key) && w.fetch) {
      fetch(API + "/widget/summary", { headers: { Authorization: "Bearer " + opts.key } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (dta) { if (dta && dta.business) { cfg.data = dta; cfg.demo = false; badges.forEach(function (b) { b.update({}); }); emit("ready", { demo: false }); } })
        .catch(function () { emit("ready", { demo: true }); });
    } else emit("ready", { demo: true });
    return TR;
  }
  function destroy() { stop(); badges.slice().forEach(function (b) { b.destroy(); }); [].forEach.call(d.querySelectorAll(".trj-toasts"), function (n) { n.remove(); }); var s = d.getElementById("trj-base"); if (s) s.remove(); cssDone = false; listeners = {}; }
  function on(name, fn) { (listeners[name] = listeners[name] || []).push(fn); return function () { listeners[name] = (listeners[name] || []).filter(function (f) { return f !== fn; }); }; }

  var TR = {
    version: VERSION, init: init, badge: badge, destroy: destroy, on: on, track: track, styles: Object.keys(STYLES),
    sample: SAMPLE, isDemo: function () { return cfg.demo; },
    events: { start: start, stop: stop, show: show, render: render, on: on, track: track, flush: function () { if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; } flush(); }, types: Object.keys(VERBS).concat("custom") }
  };
  w.TrustReviews = TR;

  // Declarative use: <div data-trustreviews="card" data-theme="dark"></div>
  function auto() {
    var s = d.currentScript || d.querySelector('script[src*="trustreviews.js"],script[src*="events.js"]');
    if (s && s.getAttribute("data-key")) init({ key: s.getAttribute("data-key") });
    [].forEach.call(d.querySelectorAll("[data-trustreviews]"), function (n) {
      badge(n, { style: n.getAttribute("data-trustreviews"), theme: n.getAttribute("data-theme") || cfg.theme, locale: n.getAttribute("data-locale") || cfg.locale });
    });
    if (s && s.getAttribute("data-events") === "on") start({ position: s.getAttribute("data-position") || "bottom-left" });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", auto); else auto();
})(window, document);
