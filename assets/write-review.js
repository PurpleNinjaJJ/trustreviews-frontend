/* "Write a review" brand search popup.
   Generic Write-a-review CTAs open this first; picking a brand opens the review modal for it.
   On a business page (body[data-site]) the search is skipped. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let sites = null, root = null, input, list, matches = [], active = -1, returnFocus = null;

  function loadSites() {
    if (window.TR_SITES) return Promise.resolve((sites = window.TR_SITES));
    if (sites) return Promise.resolve(sites);
    return new Promise((res) => {
      const s = document.createElement("script");
      s.src = "assets/catalog.js"; s.onload = () => res((sites = window.TR_SITES || [])); s.onerror = () => res((sites = []));
      document.head.append(s);
    });
  }
  const logoSrc = (d) => `assets/img/favicons/${d}${d === "monzo.com" ? ".svg" : ".png"}`;
  const initials = (n) => n.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  function build() {
    root = document.createElement("div");
    root.className = "wr";
    root.hidden = true;
    root.innerHTML = `
      <div class="wr-backdrop" data-wr-close></div>
      <div class="wr-dialog" role="dialog" aria-modal="true" aria-labelledby="wr-title">
        <button type="button" class="wr-x" aria-label="Close" data-wr-close>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </button>
        <p class="wr-eyebrow">Write a review</p>
        <h2 id="wr-title">Which company are you reviewing?</h2>
        <form class="wr-form" role="search" novalidate>
          <label for="wr-q" class="wr-label">Search a website</label>
          <div class="wr-row">
            <input id="wr-q" class="wr-input" type="search" autocomplete="off" spellcheck="false" placeholder="Company, brand, or domain"
              role="combobox" aria-autocomplete="list" aria-controls="wr-list" aria-expanded="false" maxlength="120">
            <button type="submit" class="wr-go" aria-label="Search"><img src="assets/media/icons/search.svg" alt="" width="18" height="19"></button>
          </div>
          <ul class="wr-list" id="wr-list" role="listbox" aria-label="Companies" hidden></ul>
        </form>
        <p class="wr-hint">Start typing a name or a website, like Monzo or tesco.com.</p>
      </div>`;
    document.body.append(root);
    input = $("#wr-q", root); list = $("#wr-list", root);
    input.addEventListener("input", paint);
    input.addEventListener("keydown", onInputKey);
    $(".wr-form", root).addEventListener("submit", (e) => { e.preventDefault(); choose(active >= 0 ? active : (matches.length ? 0 : -1)); });
    root.addEventListener("click", (e) => {
      if (e.target.closest("[data-wr-close]")) { close(); return; }
      const opt = e.target.closest("[data-wr-i]"); if (opt) choose(+opt.dataset.wrI);
    });
    list.addEventListener("mousemove", (e) => { const opt = e.target.closest("[data-wr-i]"); if (opt && +opt.dataset.wrI !== active) setActive(+opt.dataset.wrI); });
    list.addEventListener("error", (e) => {
      const img = e.target; if (img.tagName !== "IMG") return;
      if (img.dataset.fallback) { const f = img.dataset.fallback; delete img.dataset.fallback; img.src = f; }
      else { const span = document.createElement("span"); span.className = "wr-logo wr-logo-txt"; span.textContent = img.dataset.ini || "?"; img.replaceWith(span); }
    }, true);
  }

  const norm = (t) => t.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "").trim();
  function exact() { const q = norm(input.value); return matches.find((s) => s.name.toLowerCase() === q || s.domain === q); }
  function search(q) {
    q = norm(q); if (!q) return [];
    const words = q.split(/\s+/);
    return (sites || []).map((s) => {
      const hay = `${s.name} ${s.domain} ${s.keywords || ""}`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) return null;
      const n = s.name.toLowerCase();
      const rank = n === q || s.domain === q ? 0 : n.startsWith(q) || s.domain.startsWith(q) ? 1 : 2;
      return { s, rank };
    }).filter(Boolean).sort((a, b) => a.rank - b.rank || a.s.name.localeCompare(b.s.name)).slice(0, 6).map((x) => x.s);
  }
  function paint() {
    const raw = input.value.trim();
    const found = search(raw);
    matches = found.map((s) => ({ id: s.id, name: s.name, domain: s.domain, page: s.page, logo: s.logo || "" }));
    if (raw.length >= 2 && !exact()) matches.push({ custom: true, name: raw.replace(/^https?:\/\//i, "").replace(/\/$/, "") });
    list.innerHTML = matches.map((m, i) => m.custom
      ? `<li role="option" id="wr-o${i}" data-wr-i="${i}" class="wr-opt wr-opt-new" aria-selected="false"><span class="wr-logo wr-logo-plus" aria-hidden="true">+</span><span class="wr-txt"><span class="wr-name">Review “${esc(m.name)}”</span><span class="wr-dom">${found.length ? "Not the one? Continue with what you typed" : "Not on TrustReviews yet. You can still write the first review"}</span></span></li>`
      : `<li role="option" id="wr-o${i}" data-wr-i="${i}" class="wr-opt" aria-selected="false"><img class="wr-logo" src="${m.logo ? esc(m.logo) : `https://a.favicon.im/${esc(m.domain)}?larger=true`}" data-fallback="${m.logo ? "" : logoSrc(m.domain)}" data-ini="${esc(initials(m.name))}" alt="" width="32" height="32"><span class="wr-txt"><span class="wr-name">${esc(m.name)}</span><span class="wr-dom">${esc(m.domain)}</span></span></li>`).join("");
    const show = matches.length > 0;
    list.hidden = !show; input.setAttribute("aria-expanded", String(show));
    $(".wr-hint", root).hidden = show;
    setActive(show ? 0 : -1);
  }
  function setActive(i) {
    active = i;
    list.querySelectorAll("[data-wr-i]").forEach((o) => { const on = +o.dataset.wrI === i; o.classList.toggle("is-active", on); o.setAttribute("aria-selected", String(on)); if (on) o.scrollIntoView({ block: "nearest" }); });
    if (i >= 0) input.setAttribute("aria-activedescendant", `wr-o${i}`); else input.removeAttribute("aria-activedescendant");
  }
  function onInputKey(e) {
    if (!matches.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((active + 1) % matches.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((active - 1 + matches.length) % matches.length); }
    else if (e.key === "Home" && e.altKey) { e.preventDefault(); setActive(0); }
  }
  function choose(i) {
    if (i < 0 || !matches[i]) { input.focus(); return; }
    const m = matches[i];
    const company = m.custom ? { name: m.name } : { id: m.id, name: m.name, domain: m.domain };
    const rf = returnFocus;
    close(true);
    if (window.openReviewModal) window.openReviewModal(rf, company);
  }
  function focusables() { return [...root.querySelectorAll("button, input, [href]")].filter((x) => !x.disabled && x.offsetParent !== null); }
  function onKey(e) {
    if (!root || root.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if (e.key === "Tab") {
      const f = focusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!root.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  }
  document.addEventListener("keydown", onKey, true);

  function open(from) {
    if (!root) build();
    returnFocus = from || document.activeElement;
    input.value = ""; matches = []; list.innerHTML = ""; list.hidden = true; $(".wr-hint", root).hidden = false;
    input.setAttribute("aria-expanded", "false");
    root.hidden = false;
    document.documentElement.classList.add("am-locked");
    requestAnimationFrame(() => root.classList.add("is-open"));
    loadSites().then(() => { if (input.value) paint(); });
    setTimeout(() => input.focus(), reduce ? 0 : 30);
  }
  function close(handoff) {
    if (!root || root.hidden) return;
    root.classList.remove("is-open"); root.hidden = true;
    document.documentElement.classList.remove("am-locked");
    if (!handoff && returnFocus && returnFocus.focus) returnFocus.focus();
  }

  function businessHere() {
    const id = document.body.dataset.site; if (!id) return null;
    const s = (window.TR_SITES || []).find((x) => x.id === id);
    return s ? { id: s.id, name: s.name, domain: s.domain } : { id };
  }
  // Generic CTAs: links to the hero search labelled "Write a review", or anything marked data-write-review.
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href$="#site-q"], [data-focus-search], [data-write-review]');
    if (!a || e.defaultPrevented && !a.matches("[data-write-review]")) return;
    if (!/write a review/i.test(a.textContent) && !a.matches("[data-write-review]")) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const biz = businessHere();
    if (biz && window.openReviewModal) { window.openReviewModal(a, biz); return; }
    open(a);
  }, true);

  window.TRWriteReview = { open, close };
})();
