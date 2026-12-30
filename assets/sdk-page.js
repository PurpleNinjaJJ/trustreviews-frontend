/* trustreviews.js docs page: gallery, playground, event types and simulator, all rendered by the real SDK. */
(() => {
  const TR = window.TrustReviews;
  if (!TR) return;
  TR.init({ key: "pk_demo_docs", theme: "light" });
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const AV = Array.from({ length: 12 }, (_, i) => `/assets/sdk/avatars/a${String(i + 1).padStart(2, "0")}.webp`);
  const DESC = {
    "mini-stars": "Stars, score and count on one line. Fits next to a logo or in a header.",
    "card": "Score, stars and review count in a small card.",
    "strip": "A wide horizontal strip for under a hero or above a footer.",
    "pill": "Compact rounded pill. Good on product cards.",
    "score-circle": "The score inside a ring.",
    "seal": "A round “Verified reviews” seal for checkout pages.",
    "carousel": "One review at a time with previous and next buttons. Never auto-advances.",
    "review-list": "The latest reviews as a list.",
    "micro": "Text only, one line. For footers and fine print.",
    "dark-card": "The card on a dark background, whatever the theme.",
    "footer-bar": "Full-width bar for the bottom of a page.",
    "floating": "Pinned to a corner of the window. Shown here inside the frame.",
    "product-stars": "Stars and a review link for product pages.",
    "review-grid": "Several short reviews in a grid.",
    "quote": "One highlighted review as a quote.",
    "rating-bars": "Score with the 5 to 1 star breakdown.",
    "logo-line": "TrustReviews mark with square stars.",
    "banner": "A call-to-action banner that links to your review page.",
    "vertical": "A narrow stacked badge for sidebars.",
    "trustmark": "A small outlined trust mark."
  };
  const snippetFor = (style, o = {}) => {
    const opts = Object.entries(Object.assign({ style }, o)).filter(([k, v]) => v !== undefined && v !== "" && !(k === "showLogo" && v === true) && !(k === "theme" && v === "light")).map(([k, v]) => `  ${k}: ${typeof v === "string" ? JSON.stringify(v) : v}`).join(",\n");
    return `<div id="tr-badge"></div>\n<script src="https://trustreviews.io/sdk/trustreviews.js"></script>\n<script>\n  TrustReviews.init({ key: "pk_live_your_public_key" });\n  TrustReviews.badge("#tr-badge", {\n${opts}\n  });\n</script>`;
  };
  const codeBox = (src) => `<div class="sd-code"><button type="button" class="sd-copy" data-sd-copy>Copy</button><pre class="dv-pre"><code>${esc(src)}</code></pre></div>`;

  /* gallery */
  const gal = $("[data-gallery]");
  if (gal) TR.styles.forEach((s, i) => {
    const card = document.createElement("article");
    card.className = "sd-item" + (["review-list", "review-grid", "footer-bar", "banner", "strip", "carousel"].includes(s) ? " sd-wide" : "");
    card.innerHTML = `<div class="sd-stage${s === "floating" ? " sd-stage-float" : ""}" data-stage></div><div class="sd-meta"><h3>${String(i + 1).padStart(2, "0")} · <code>${s}</code></h3><p>${DESC[s] || ""}</p>
      <details><summary>Snippet and options</summary>${codeBox(snippetFor(s))}<p class="sd-small">Options: <code>theme</code> light, dark or auto · <code>size</code> · <code>accent</code>, <code>star</code>, <code>bg</code>, <code>text</code> · <code>radius</code> · <code>font</code> · <code>locale</code> · <code>showLogo</code> · <code>minStars</code>.</p>
      ${codeBox(`/* custom CSS for this style */\n.trj-style-${s} { --trj-accent: #0f766e; --trj-radius: 4px; }\n.trj-style-${s} .trj-star { --trj-star: #f5b301; }`)}</details></div>`;
    gal.append(card);
    const stage = $("[data-stage]", card);
    const b = TR.badge(stage, { style: s, limit: s === "review-grid" ? 4 : 3 });
    if (s === "floating") { const f = b.el.firstChild; f.style.position = "absolute"; }
  });

  /* playground */
  const pg = $("[data-pg]");
  if (pg) {
    const sel = pg.querySelector('[name="style"]');
    sel.innerHTML = TR.styles.map((s) => `<option value="${s}"${s === "card" ? " selected" : ""}>${s}</option>`).join("");
    let inst = null;
    const read = () => { const f = new FormData(pg); return { style: f.get("style"), theme: f.get("theme"), accent: f.get("accent"), star: f.get("star"), bg: f.get("bg"), radius: +f.get("radius"), size: f.get("size"), locale: f.get("locale"), showLogo: !!f.get("showLogo"), shadow: !!f.get("shadow") }; };
    const draw = () => {
      const o = read(), stage = $("[data-pg-stage]");
      if (inst) inst.destroy();
      stage.classList.toggle("is-dark", o.theme === "dark");
      inst = TR.badge(stage, o);
      if (o.style === "floating") inst.el.firstChild.style.position = "absolute";
      const { style, ...rest } = o;
      $("[data-pg-code]").innerHTML = codeBox(snippetFor(style, rest));
    };
    pg.addEventListener("input", draw); pg.addEventListener("change", draw); pg.addEventListener("submit", (e) => e.preventDefault());
    draw();
  }

  /* event types */
  const eg = $("[data-evgrid]");
  if (eg) TR.sample.events.forEach((e, i) => {
    const box = document.createElement("article"); box.className = "sd-ev";
    const ev = Object.assign({}, e, { avatar: AV[i % AV.length] });
    box.innerHTML = `<h3><code>${e.type}</code></h3>`;
    box.append(TR.events.render(ev, { width: "100%" }));
    const code = `TrustReviews.events.show(${JSON.stringify({ type: e.type, name: e.name, city: e.city, ...(e.item ? { item: e.item } : {}), ...(e.text ? { text: e.text } : {}), ...(e.rating ? { rating: e.rating } : {}), minutes: e.minutes })})`;
    const d = document.createElement("div"); d.innerHTML = codeBox(code); box.append(d);
    eg.append(box);
  });

  /* simulator */
  const sim = $("[data-sim]");
  if (sim) {
    const avs = $("[data-avs]", sim);
    let avatar = AV[0];
    avs.innerHTML = AV.map((src, i) => `<button type="button" role="radio" aria-checked="${i === 0}" aria-label="Sample photo ${i + 1}" data-av="${src}"><img src="${src}" alt="" width="40" height="40"></button>`).join("") + `<button type="button" role="radio" aria-checked="false" data-av="" class="sd-noav">None</button>`;
    avs.addEventListener("click", (e) => { const b = e.target.closest("[data-av]"); if (!b) return; avatar = b.dataset.av; $$("[data-av]", avs).forEach((x) => x.setAttribute("aria-checked", String(x === b))); update(); });
    const read = () => {
      const f = new FormData(sim);
      const ev = { type: f.get("type"), name: f.get("name"), city: f.get("city"), item: f.get("item"), minutes: +f.get("minutes") || 0, avatar: avatar || undefined };
      if (ev.type === "custom") ev.text = f.get("text"); if (ev.type === "review_posted") ev.rating = 5;
      const o = { design: f.get("design"), position: f.get("position"), theme: f.get("theme"), animation: f.get("animation"), bg: f.get("bg"), text: f.get("fg"), accent: f.get("accent"),
        radius: +f.get("radius"), fontSize: +f.get("fontSize"), width: f.get("width") + "px", shadow: !!f.get("shadow"), showVerified: !!f.get("showVerified"), showTime: !!f.get("showTime"), customCSS: f.get("customCSS") || undefined };
      if (o.design === "dark") { delete o.bg; delete o.text; }
      return { ev, o };
    };
    const update = () => {
      const { ev, o } = read();
      const prev = $("[data-sim-preview]", sim); prev.innerHTML = "";
      prev.append(TR.events.render(ev, Object.assign({}, o, { animation: "none" })));
      const evOut = Object.fromEntries(Object.entries(ev).filter(([, v]) => v !== undefined && v !== ""));
      const oOut = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ""));
      $("[data-sim-code]", sim).innerHTML = codeBox(`<script src="https://trustreviews.io/sdk/trustreviews.js"></script>\n<script>\n  TrustReviews.init({ key: "pk_live_your_public_key" });\n  TrustReviews.events.show(${JSON.stringify(evOut, null, 2).replace(/\n/g, "\n  ")}, ${JSON.stringify(oOut, null, 2).replace(/\n/g, "\n  ")});\n</script>`);
    };
    sim.addEventListener("input", update); sim.addEventListener("change", update);
    sim.addEventListener("submit", (e) => { e.preventDefault(); const { ev, o } = read(); TR.events.show(ev, o); });
    const sendOut = $("[data-send-out]", sim);
    $("[data-sim-send]", sim).addEventListener("click", () => {
      const { ev, o } = read();
      const parts = String(ev.name || "").trim().split(/\s+/);
      const data = { user_id: "demo_user_" + Math.floor(Math.random() * 9000 + 1000), first_name: parts[0] || "Sam", last_name: (parts[1] || "R").replace(/\./g, ""), city: ev.city, item: ev.item, photo_url: ev.avatar ? location.origin + ev.avatar : undefined, consent: { display: true, method: "simulator" } };
      if (ev.type === "custom") data.description = ev.text;
      const live = $("[data-sim-live]", sim).checked;
      const opts = { showToast: o };
      if (live) { opts.key = "pk_test_docs_example"; opts.salt = "docs_salt"; }
      const name = ev.type === "custom" ? "custom" : ev.type;
      sendOut.hidden = false;
      $("[data-send-res]", sim).innerHTML = codeBox("Sending…");
      const off = TR.on("queued", (q) => { off(); if (live) setTimeout(() => TR.events.flush(), 30); $("[data-send-req]", sim).innerHTML = codeBox(`${q.request.method} ${q.request.url}\n${Object.entries(q.request.headers).map(([k, v]) => k + ": " + v).join("\n")}\n\n${JSON.stringify(q.request.body, null, 2)}`); });
      TR.track(name, data, opts).then(
        (r) => { $("[data-send-res]", sim).innerHTML = codeBox((r.demo ? "200 (demo mode, nothing was sent)\n\n" : "") + JSON.stringify(r, null, 2)); },
        (e) => { off(); $("[data-send-res]", sim).innerHTML = codeBox(`Rejected: ${e.code}${e.status ? " (" + e.status + ")" : ""}\n${e.message}`); }
      );
    });
    let auto = null;
    $("[data-autoplay]", sim).addEventListener("change", (e) => {
      clearInterval(auto); auto = null;
      if (e.target.checked) {
        const fire = () => { const { o } = read(); const s = TR.sample.events[Math.floor(Math.random() * TR.sample.events.length)]; TR.events.show(Object.assign({}, s, { avatar: AV[Math.floor(Math.random() * AV.length)] }), o); };
        fire(); auto = setInterval(fire, 4500);
      }
    });
    update();
  }

  /* copy buttons */
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-sd-copy]"); if (!b) return;
    const txt = b.parentElement.querySelector("code").textContent;
    try { await navigator.clipboard.writeText(txt); } catch (x) { const ta = document.createElement("textarea"); ta.value = txt; document.body.append(ta); ta.select(); try { document.execCommand("copy"); } catch (y) {} ta.remove(); }
    b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy"; }, 1400);
  });
})();
