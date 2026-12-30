/* Turnstile-protected forms: support contact form and the businesses walkthrough form.
   Every submission carries a Turnstile token that the Worker verifies server-side. */
(() => {
  const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
  function widget(form) {
    const slot = form.querySelector("[data-ts]");
    const w = { id: null, token: null, waiters: [], rendering: null };
    w.render = () => {
      if (w.rendering) return w.rendering;
      if (!window.trTurnstileLoad) return Promise.reject(new Error("no-loader"));
      w.rendering = window.trTurnstileLoad().then(({ ts, sitekey }) => {
        slot.innerHTML = ""; const box = document.createElement("div"); slot.append(box);
        w.ts = ts;
        w.id = ts.render(box, {
          sitekey, theme: "light", size: "flexible", appearance: "always",
          callback: (t) => { w.token = t; slot.classList.add("is-passed"); w.waiters.splice(0).forEach((r) => r.resolve(t)); },
          "expired-callback": () => { w.token = null; slot.classList.remove("is-passed"); },
          "error-callback": () => { w.token = null; w.waiters.splice(0).forEach((r) => r.reject(new Error("ts"))); }
        });
      }).catch((e) => { w.rendering = null; throw e; });
      return w.rendering;
    };
    w.get = async () => {
      await w.render();
      if (w.token) return w.token;
      return new Promise((resolve, reject) => { w.waiters.push({ resolve, reject }); setTimeout(() => reject(new Error("ts-timeout")), 45000); });
    };
    w.reset = () => { w.token = null; slot.classList.remove("is-passed"); if (w.ts && w.id != null) try { w.ts.reset(w.id); } catch (e) {} };
    // Show the check as soon as the visitor starts on the form, or when it scrolls into view.
    form.addEventListener("focusin", () => { w.render().catch(() => {}); }, { once: true });
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); w.render().catch(() => {}); } }, { rootMargin: "200px" });
      io.observe(form);
    }
    return w;
  }
  function setErr(form, name, msg) {
    const p = form.querySelector(`[data-err="${name}"]`); const i = form.querySelector(`[name="${name}"]`);
    if (p) p.textContent = msg || ""; if (i) { i.classList.toggle("is-bad", !!msg); i.setAttribute("aria-invalid", msg ? "true" : "false"); }
  }
  function clearErrs(form) { form.querySelectorAll("[data-err]").forEach((p) => { p.textContent = ""; }); form.querySelectorAll(".is-bad").forEach((i) => { i.classList.remove("is-bad"); i.setAttribute("aria-invalid", "false"); }); }
  async function post(url, body) {
    try { const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body) }); return await r.json(); }
    catch (e) { return { ok: false, error: "We couldn’t reach the server. Check your connection and try again." }; }
  }
  function busy(btn, on) { btn.disabled = on; btn.classList.toggle("is-busy", on); btn.setAttribute("aria-busy", on ? "true" : "false"); }

  function wire(form, cfg) {
    const w = widget(form); const btn = form.querySelector('[type="submit"]'); const ferr = form.querySelector("[data-form-err]");
    form.addEventListener("input", (e) => { if (e.target.name) setErr(form, e.target.name, ""); });
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); clearErrs(form); if (ferr) ferr.textContent = "";
      const data = Object.fromEntries(new FormData(form).entries());
      Object.keys(data).forEach((k) => { if (typeof data[k] === "string") data[k] = data[k].trim(); });
      const errs = cfg.validate(data);
      const first = Object.keys(errs)[0];
      if (first) { Object.entries(errs).forEach(([k, v]) => setErr(form, k, v)); const i = form.querySelector(`[name="${first}"]`); if (i) i.focus(); return; }
      busy(btn, true);
      try {
        let token;
        try { token = await w.get(); } catch { if (ferr) ferr.textContent = "Please complete the security check, then send again."; return; }
        const res = await post(cfg.url, { ...data, turnstile: token });
        w.reset();
        if (!res.ok) {
          if (res.field && form.querySelector(`[data-err="${res.field}"]`)) { setErr(form, res.field, res.error); const i = form.querySelector(`[name="${res.field}"]`); if (i) i.focus(); }
          else if (ferr) ferr.textContent = res.error || "Something went wrong. Please try again.";
          return;
        }
        cfg.success(data, res);
      } finally { busy(btn, false); }
    });
    form.setAttribute("novalidate", "");
  }

  const contact = document.querySelector("[data-contact-form]");
  if (contact) {
    const msg = contact.querySelector('[name="message"]'), count = contact.querySelector("[data-count]");
    const upd = () => { const n = msg.value.trim().length; count.textContent = n >= 20 ? `${n} characters` : `${n} / 20`; count.classList.toggle("is-ok", n >= 20); };
    msg.addEventListener("input", upd); upd();
    wire(contact, {
      url: "/api/contact",
      validate: (d) => {
        const e = {};
        if ((d.name || "").length < 2) e.name = "Enter your name.";
        if (!EMAIL_RE.test(d.email || "")) e.email = "Enter a valid email address.";
        if (!d.topic) e.topic = "Choose a topic.";
        if ((d.message || "").length < 20) e.message = "Tell us a bit more (at least 20 characters).";
        return e;
      },
      success: (d, res) => {
        const ok = document.querySelector("[data-contact-success]");
        ok.querySelector("[data-ticket]").textContent = res.ticket;
        ok.querySelector("[data-reply-email]").textContent = d.email;
        ok.querySelector("[data-first]").textContent = d.name.split(/\s+/)[0];
        contact.hidden = true; ok.hidden = false; ok.focus();
      }
    });
    document.querySelector("[data-contact-again]")?.addEventListener("click", () => {
      contact.reset(); upd(); document.querySelector("[data-contact-success]").hidden = true; contact.hidden = false; contact.querySelector("input").focus();
    });
    // Pre-pick a topic from a link like support.html?topic=billing#contact
    const t = new URLSearchParams(location.search).get("topic");
    if (t && contact.querySelector(`option[value="${CSS.escape(t)}"]`)) contact.querySelector('[name="topic"]').value = t;
  }

  const walk = document.querySelector("[data-walk-form]");
  if (walk) wire(walk, {
    url: "/api/walkthrough",
    validate: (d) => {
      const e = {};
      if ((d.name || "").length < 2) e.name = "Enter your name.";
      if ((d.company || "").length < 2) e.company = "Enter your business name.";
      if (!EMAIL_RE.test(d.email || "")) e.email = "Enter a valid work email.";
      return e;
    },
    success: (d) => {
      const thanks = document.querySelector("[data-demo-thanks]");
      thanks.querySelector("[data-demo-name]").textContent = d.name.split(/\s+/)[0];
      walk.hidden = true; thanks.hidden = false; thanks.setAttribute("tabindex", "-1"); thanks.focus();
    }
  });
})();

/* TrustReview Events demo notice on /businesses: cycles through made-up samples. */
(() => {
  const stack = document.querySelector("[data-ev-demo]");
  if (!stack) return;
  const toasts = [...stack.querySelectorAll("[data-ev-toast]")];
  if (toasts.length < 2) return;
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    toasts[i].classList.remove("is-on");
    i = (i + 1) % toasts.length;
    toasts[i].classList.add("is-on");
  }, 4000);
})();

/* Help centre: client-side search and topic filter (nothing is sent anywhere). */
(() => {
  const grid = document.querySelector("[data-sp-grid]");
  if (!grid) return;
  const items = [...grid.querySelectorAll(".sp-item")], q = document.getElementById("sp-q");
  const chips = [...document.querySelectorAll(".sp-chip")], count = document.querySelector("[data-sp-count]"), empty = document.querySelector("[data-sp-empty]");
  const params = new URLSearchParams(location.search);
  let cat = params.get("cat") || "all";
  if (!chips.some((c) => c.dataset.cat === cat)) cat = "all";
  if (params.get("q")) q.value = params.get("q");
  function apply() {
    const words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n = 0;
    items.forEach((li) => { const ok = (cat === "all" || li.dataset.cat === cat) && words.every((w) => li.dataset.text.includes(w)); li.hidden = !ok; if (ok) n++; });
    chips.forEach((c) => { const on = c.dataset.cat === cat; c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", String(on)); });
    count.textContent = `${n} article${n === 1 ? "" : "s"}`;
    empty.hidden = n > 0;
  }
  chips.forEach((c) => c.addEventListener("click", () => { cat = c.dataset.cat; apply(); }));
  q.addEventListener("input", apply);
  document.querySelector("[data-sp-search]").addEventListener("submit", (e) => { e.preventDefault(); apply(); grid.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); });
  apply();
})();

/* First-party page-view count: path + referrer host only. No cookies, nothing stored on the device. */
(() => {
  try {
    if (navigator.webdriver || location.pathname.startsWith("/admin")) return;
    const d = JSON.stringify({ p: location.pathname, r: document.referrer || "" });
    if (!(navigator.sendBeacon && navigator.sendBeacon("/api/hit", d))) fetch("/api/hit", { method: "POST", body: d, keepalive: true }).catch(() => {});
  } catch (e) {}
})();
