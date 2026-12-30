/* TrustReviews admin console. All data comes from /api/admin/* which checks the session server-side. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (iso) => { if (!iso) return "-"; const d = new Date(iso); return isNaN(d) ? "-" : d.toISOString().slice(0, 16).replace("T", " "); };
  const day = (iso) => (iso || "").slice(0, 10);
  const nf = new Intl.NumberFormat("en-GB");
  const TITLES = { overview: "Overview", signups: "Sign-ups", business: "Business sign-ups", reviews: "Reviews", contacts: "Contact tickets", reports: "Event reports", forms: "Form submissions", logins: "Logins", stats: "Site stats", admins: "Admins", businesses: "Businesses", imported: "Imported businesses", imports: "Import reviews", profiles: "Business badges" };
  let D = null, S = null, ME = null;
  const SCOPED_TABS = ["reviews", "businesses", "imported", "imports", "profiles"];
  const isScoped = () => ME && ME.role !== "super";
  const sort = {}, query = {};

  async function api(path, body) {
    const r = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin" } : { credentials: "same-origin" });
    if (r.status === 401 && path !== "/api/admin/login") { showLogin(); throw new Error("401"); }
    return r.json().catch(() => ({ ok: false, error: "Bad response" }));
  }

  /* ---------- login ---------- */
  let tsWidget = null, tsToken = "";
  function loadTurnstile(sitekey) {
    return new Promise((res) => {
      const go = () => { tsWidget = turnstile.render($("[data-ts]"), { sitekey, callback: (t) => { tsToken = t; }, "expired-callback": () => { tsToken = ""; }, "error-callback": () => { tsToken = ""; } }); res(); };
      if (window.turnstile) return go();
      const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true;
      s.onload = () => { const t = setInterval(() => { if (window.turnstile) { clearInterval(t); go(); } }, 30); };
      document.head.appendChild(s);
    });
  }
  async function showLogin() {
    $("[data-app]").hidden = true; $("[data-login]").hidden = false;
    if (!tsWidget) { const c = await fetch("/api/config").then((r) => r.json()).catch(() => ({})); if (c.turnstileSitekey) loadTurnstile(c.turnstileSitekey); }
    $('[name="username"]').focus();
  }
  $("[data-login-form]").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, err = $("[data-login-err]"), btn = f.querySelector("button");
    err.textContent = "";
    if (!f.username.value || !f.password.value) { err.textContent = "Enter your username and password."; return; }
    if (!tsToken) { err.textContent = "Wait for the security check to finish."; return; }
    btn.disabled = true;
    const r = await api("/api/admin/login", { username: f.username.value, password: f.password.value, turnstile: tsToken }).catch(() => ({ ok: false, error: "Network error." }));
    btn.disabled = false;
    if (window.turnstile && tsWidget != null) { turnstile.reset(tsWidget); tsToken = ""; }
    if (!r.ok) { err.textContent = r.error || "Sign-in failed."; return; }
    f.password.value = "";
    start();
  });

  /* ---------- data ---------- */
  window.cpReviewByKey = (k) => D && D.reviews.find((r) => r.key === k);
  window.cpReload = () => load();
  async function load() {
    if (isScoped()) { D = await api("/api/admin/data"); S = { days: [{ day: new Date().toISOString().slice(0, 10), total: 0, pv: {}, ref: {}, cc: {} }] }; }
    else { const [d, s] = await Promise.all([api("/api/admin/data"), api("/api/admin/stats?days=30")]); D = d; S = s; }
    $("[data-updated]").textContent = "Updated " + fmt(new Date().toISOString()) + " UTC";
    renderAll();
  }
  async function start() {
    try {
      ME = await api("/api/admin/me"); window.cpMe = ME;
      applyRole();
      $("[data-login]").hidden = true; $("[data-app]").hidden = false;
      await load();
      show(location.hash.slice(1) || (isScoped() ? "imports" : "overview"));
    } catch (e) { if (String(e && e.message) !== "401") { console.error(e); } showLogin(); }
  }

  const customers = () => D.users.filter((u) => u.type !== "business");
  const businesses = () => D.users.filter((u) => u.type === "business");
  const forms = () => [
    ...(D.walkthroughs || []).map((w) => ({ kind: "walkthrough", form: "Walkthrough request", created: w.created, name: w.name, company: w.company, email: w.email, details: w.source, meta: w.meta || {} })),
    ...(D.socials || []).map((x) => ({ kind: "social", form: `${x.provider} ${x.mode === "login" ? "log-in" : "sign-up"} button`, created: x.created, name: "", company: "", email: "", details: x.accountType ? "Account type: " + x.accountType : "Log-in tab", meta: x.meta || {} })),
  ];
  const okLogin = (l) => !l.outcome || l.outcome === "ok";

  function series(items, days = 30) {
    const m = {}; items.forEach((x) => { const k = day(x); m[k] = (m[k] || 0) + 1; });
    const out = []; for (let i = days - 1; i >= 0; i--) { const k = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); out.push([k, m[k] || 0]); }
    return out;
  }
  function chart(el, rows, label) {
    const max = Math.max(1, ...rows.map((r) => r[1]));
    el.innerHTML = rows.map(([d, n]) => `<i class="${n ? "" : "z"}" style="height:${n ? Math.max(3, (n / max) * 100) : 1}%" data-t="${d}: ${n} ${label}"></i>`).join("");
    const ax = document.createElement("div"); ax.className = "cp-axis"; ax.innerHTML = `<span>${rows[0][0]}</span><span>max ${max}</span><span>${rows[rows.length - 1][0]}</span>`;
    el.nextElementSibling && el.nextElementSibling.classList.contains("cp-axis") ? el.nextElementSibling.replaceWith(ax) : el.after(ax);
  }
  const card = (label, n, sub) => `<div class="cp-card"><span>${esc(label)}</span><strong>${nf.format(n)}</strong>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;

  function renderOverview() {
    const today = new Date().toISOString().slice(0, 10);
    const since = (d) => D.users.filter((u) => Date.now() - new Date(u.created) < d * 864e5).length;
    const biz = businesses();
    const pend = D.reviews.filter((r) => r.status === "held_for_check").length;
    $("[data-cards]").innerHTML = [
      card("Total sign-ups", D.users.length),
      card("Customers", customers().length),
      card("Businesses", biz.length, `${biz.filter((b) => b.business.status === "pending").length} pending`),
      card("Sign-ups today", D.users.filter((u) => day(u.created) === today).length),
      card("Last 7 days", since(7)),
      card("Last 30 days", since(30)),
      card("Reviews submitted", D.reviews.length, `${pend} pending`),
      card("Contact tickets", D.contacts.length, `${D.contacts.filter((c) => c.status !== "closed").length} open`),
      card("Event reports", D.reports.length, `${D.reports.filter((c) => c.status !== "closed").length} open`),
      card("Walkthrough requests", (D.walkthroughs || []).length, `${(D.walkthroughs || []).filter((w) => Date.now() - new Date(w.created) < 7 * 864e5).length} in last 7 days`),
      card("Social button clicks", (D.socials || []).length, "Google, Facebook, Apple"),
      card("Logins", D.logins.filter(okLogin).length, `${D.logins.filter((l) => !okLogin(l)).length} failed attempts`),
      card("Page views (30d)", S.days.reduce((a, d) => a + d.total, 0)),
    ].join("");
    chart($("[data-chart-signups]"), series(D.users.map((u) => u.created)), "sign-ups");
    chart($("[data-chart-views]"), S.days.map((d) => [d.day, d.total]), "views");
    const latest = [...D.users].sort((a, b) => (b.created || "").localeCompare(a.created || "")).slice(0, 8);
    $("[data-latest]").innerHTML = latest.length ? `<div class="cp-list">${latest.map((u) => `<div><span>${esc(u.type === "business" ? u.business.name : u.name)} <span class="pill ${u.type}">${u.type}</span></span><span class="cp-muted">${esc(u.country || "-")} · ${fmt(u.created)}</span></div>`).join("")}</div>` : `<p class="cp-empty">No sign-ups yet.</p>`;
    const c = (k, n) => { const b = $(`[data-count="${k}"]`); if (b) b.textContent = n || ""; };
    c("bizpending", biz.filter((b) => b.business.status === "pending").length);
    c("revpending", pend);
    c("contactopen", D.contacts.filter((x) => x.status !== "closed").length);
    c("reportopen", D.reports.filter((x) => x.status !== "closed").length);
    c("formsnew", (D.walkthroughs || []).filter((w) => Date.now() - new Date(w.created) < 7 * 864e5).length);
  }

  /* ---------- generic table ---------- */
  function table(name, cols, rows, opts = {}) {
    const q = (query[name] || "").toLowerCase();
    let list = rows.filter((r) => !q || cols.some((c) => String(c.v(r) ?? "").toLowerCase().includes(q)));
    if (opts.filter) list = list.filter(opts.filter);
    const s = sort[name] || { k: opts.defaultSort || 0, dir: -1 };
    const col = cols[s.k];
    list.sort((a, b) => { const x = col.s ? col.s(a) : col.v(a), y = col.s ? col.s(b) : col.v(b); return (x > y ? 1 : x < y ? -1 : 0) * s.dir; });
    const el = $(`[data-table="${name}"]`);
    el.innerHTML = `<thead><tr>${cols.map((c, i) => `<th ${c.nosort ? "" : `data-k="${i}"`} class="${s.k === i ? (s.dir > 0 ? "asc" : "desc") : ""}">${esc(c.h)}</th>`).join("")}</tr></thead>` +
      `<tbody>${list.length ? list.map((r, ri) => `<tr data-ri="${rows.indexOf(r)}">${cols.map((c) => `<td class="${c.cls || ""}" ${c.cls === "ua" ? `title="${esc(c.v(r))}"` : ""}>${c.html ? c.html(r) : esc(c.v(r) ?? "-")}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${cols.length}" class="cp-empty">Nothing here yet.</td></tr>`}</tbody>`;
    $$("th[data-k]", el).forEach((th) => th.onclick = () => { const k = +th.dataset.k; sort[name] = { k, dir: s.k === k ? -s.dir : -1 }; render[name](); });
    if (opts.onRow) $$("tbody tr[data-ri]", el).forEach((tr) => tr.addEventListener("click", (e) => { if (!e.target.closest("button,a")) opts.onRow(rows[+tr.dataset.ri]); }));
  }
  const loc = (r) => [r.city, r.country].filter(Boolean).join(", ") || "-";
  const pill = (s) => `<span class="pill ${esc(s)}">${esc(({ held_for_check: "pending", published: "approved", held: "on hold" })[s] || s)}</span>`;

  const render = {
    overview: renderOverview,
    signups() {
      table("signups", [
        { h: "Date", v: (u) => fmt(u.created), s: (u) => u.created || "", cls: "nw" },
        { h: "Name", v: (u) => u.name },
        { h: "Email", v: (u) => u.email },
        { h: "IP", v: (u) => u.ip, cls: "mono nw" },
        { h: "Country", v: (u) => u.country, cls: "nw" },
        { h: "City", v: (u) => u.city },
        { h: "User agent", v: (u) => u.ua, cls: "ua" },
      ], customers(), { onRow: (u) => drawer(u.name, { Email: u.email, Type: u.type, "Signed up": fmt(u.created) + " UTC", IP: u.ip, Location: loc(u), "User agent": u.ua, Logins: D.logins.filter((l) => l.email === u.email && okLogin(l)).length }) });
    },
    business() {
      const f = $('[data-filter="business"]').value;
      table("business", [
        { h: "Date", v: (u) => fmt(u.created), s: (u) => u.created || "", cls: "nw" },
        { h: "Business", v: (u) => u.business.name },
        { h: "Reg. country", v: (u) => u.business.country, cls: "nw" },
        { h: "Reg. no", v: (u) => u.business.regNumber, cls: "mono nw" },
        { h: "Website", v: (u) => u.business.website, html: (u) => u.business.website ? `<a href="${esc(u.business.website)}" target="_blank" rel="noopener noreferrer nofollow">${esc(u.business.website.replace(/^https?:\/\//, ""))}</a>` : "-" },
        { h: "Contact", v: (u) => u.name + " " + u.email, html: (u) => `${esc(u.name)}<br><span class="cp-muted">${esc(u.email)}</span>` },
        { h: "IP", v: (u) => u.ip, html: (u) => `<span class="mono">${esc(u.ip || "-")}</span><br><span class="cp-muted">${esc(loc(u))}</span>`, cls: "nw" },
        { h: "Status", v: (u) => u.business.status, html: (u) => pill(u.business.status) },
        { h: "", nosort: true, v: () => "", html: (u) => `<div class="act">${["approved", "rejected", "pending"].map((s) => `<button class="cp-btn ${s === "approved" ? "ok" : s === "rejected" ? "no" : ""}" data-biz="${esc(u.email)}" data-st="${s}" ${u.business.status === s ? "disabled" : ""}>${({ approved: "Approve", rejected: "Reject", pending: "Reset" })[s]}</button>`).join("")}</div>` },
      ], businesses(), { filter: f ? (u) => u.business.status === f : null, onRow: (u) => drawer(u.business.name, { Business: u.business.name, "Registration country": u.business.country, "Reg. number": u.business.regNumber, Website: u.business.website, Status: u.business.status, "Reviewed at": u.business.reviewedAt ? fmt(u.business.reviewedAt) + " UTC" : "-", Contact: u.name, Email: u.email, "Signed up": fmt(u.created) + " UTC", IP: u.ip, Location: loc(u), "User agent": u.ua, Logins: D.logins.filter((l) => l.email === u.email && okLogin(l)).length }) });
    },
    reviews() {
      const f = $('[data-filter="reviews"]').value;
      const name = (r) => r.companyName || r.company;
      table("reviews", [
        { h: "Submitted", v: (r) => fmt(r.created), s: (r) => r.created || "", cls: "nw" },
        { h: "Company", v: (r) => name(r), html: (r) => `${esc(name(r))}${String(r.company).startsWith("new:") ? ` <span class="pill">new company</span>` : ""}` },
        { h: "Rating", v: (r) => r.rating, html: (r) => `${"★".repeat(r.rating)}<span class="cp-muted">${"★".repeat(5 - r.rating)}</span>`, cls: "nw" },
        { h: "Review", v: (r) => r.title + " " + r.body, html: (r) => `<strong>${esc(r.title)}</strong><br><span class="cp-muted">${esc((r.body || "").slice(0, 140))}${(r.body || "").length > 140 ? "…" : ""}</span>`, cls: "wrap" },
        { h: "Author", v: (r) => r.author + " " + (r.email || ""), html: (r) => `${esc(r.author)}<br><span class="cp-muted">${esc(r.email || "")}</span>` },
        { h: "IP", v: (r) => r.meta && r.meta.ip, html: (r) => `<span class="mono">${esc((r.meta && r.meta.ip) || "-")}</span><br><span class="cp-muted">${esc(r.meta ? loc(r.meta) : "")}</span>`, cls: "nw" },
        { h: "Status", v: (r) => r.status, html: (r) => pill(r.status) },
        { h: "", nosort: true, v: () => "", html: (r) => `<div class="act"><button class="cp-btn ok" data-rev="${esc(r.key)}" data-st="published" ${r.status === "published" ? "disabled" : ""}>Approve</button><button class="cp-btn no" data-rev="${esc(r.key)}" data-st="held" ${r.status === "held" ? "disabled" : ""}>Hold</button><button class="cp-btn" data-reply-rev="${esc(r.key)}">${r.reply ? "Edit reply" : "Reply"}</button></div>` },
      ], D.reviews, { filter: f ? (r) => r.status === f : null, onRow: (r) => drawer(r.title, { Company: name(r), Rating: r.rating + "/5", "Experience date": r.date, Author: r.author, Email: r.email, Status: r.status, Submitted: fmt(r.created) + " UTC", IP: r.meta && r.meta.ip, Location: r.meta && loc(r.meta), "User agent": r.meta && r.meta.ua }, r.body) });
    },
    contacts() {
      table("contacts", [
        { h: "Date", v: (c) => fmt(c.created), s: (c) => c.created || "", cls: "nw" },
        { h: "Ticket", v: (c) => c.ticket, cls: "mono nw" },
        { h: "From", v: (c) => c.name + " " + c.email, html: (c) => `${esc(c.name)}<br><span class="cp-muted">${esc(c.email)}</span>` },
        { h: "Topic", v: (c) => c.topic, cls: "nw" },
        { h: "Message", v: (c) => c.message, html: (c) => esc((c.message || "").slice(0, 160)) + ((c.message || "").length > 160 ? "…" : ""), cls: "wrap" },
        { h: "IP", v: (c) => c.meta && c.meta.ip, html: (c) => `<span class="mono">${esc((c.meta && c.meta.ip) || "-")}</span><br><span class="cp-muted">${esc(c.meta ? loc(c.meta) : "")}</span>`, cls: "nw" },
        { h: "Status", v: (c) => c.status, html: (c) => pill(c.status || "open") },
        { h: "", nosort: true, v: () => "", html: (c) => `<button class="cp-btn" data-tk="contact" data-id="${esc(c.id)}" data-st="${c.status === "closed" ? "open" : "closed"}">${c.status === "closed" ? "Reopen" : "Close"}</button>` },
      ], D.contacts, { onRow: (c) => drawer(c.ticket, { From: c.name, Email: c.email, Topic: c.topic, Reference: c.reference, Status: c.status, Received: fmt(c.created) + " UTC", IP: c.meta && c.meta.ip, Location: c.meta && loc(c.meta), "User agent": c.meta && c.meta.ua }, c.message) });
    },
    reports() {
      table("reports", [
        { h: "Date", v: (c) => fmt(c.created), s: (c) => c.created || "", cls: "nw" },
        { h: "Ticket", v: (c) => c.ticket, cls: "mono nw" },
        { h: "Event", v: (c) => c.eventId, cls: "mono" },
        { h: "Reason", v: (c) => c.reason, cls: "nw" },
        { h: "Details", v: (c) => c.details, cls: "wrap" },
        { h: "Reporter", v: (c) => c.email },
        { h: "IP", v: (c) => c.meta && c.meta.ip, html: (c) => `<span class="mono">${esc((c.meta && c.meta.ip) || "-")}</span><br><span class="cp-muted">${esc(c.meta ? loc(c.meta) : "")}</span>`, cls: "nw" },
        { h: "Status", v: (c) => c.status, html: (c) => pill(c.status || "open") },
        { h: "", nosort: true, v: () => "", html: (c) => `<button class="cp-btn" data-tk="report" data-id="${esc(c.id)}" data-st="${c.status === "closed" ? "open" : "closed"}">${c.status === "closed" ? "Reopen" : "Close"}</button>` },
      ], D.reports, { onRow: (c) => drawer(c.ticket, { Event: c.eventId, Reason: c.reason, Reporter: c.email, Status: c.status, Received: fmt(c.created) + " UTC", IP: c.meta && c.meta.ip, Location: c.meta && loc(c.meta), "User agent": c.meta && c.meta.ua }, c.details) });
    },
    forms() {
      const f = $('[data-filter="forms"]').value;
      table("forms", [
        { h: "Date", v: (x) => fmt(x.created), s: (x) => x.created || "", cls: "nw" },
        { h: "Form", v: (x) => x.form, html: (x) => `<span class="pill ${x.kind === "social" ? "customer" : "business"}">${esc(x.form)}</span>` },
        { h: "Name", v: (x) => x.name || "-" },
        { h: "Business", v: (x) => x.company || "-" },
        { h: "Email", v: (x) => x.email || "-" },
        { h: "Details", v: (x) => x.details || "-", cls: "wrap" },
        { h: "IP", v: (x) => x.meta.ip, html: (x) => `<span class="mono">${esc(x.meta.ip || "-")}</span><br><span class="cp-muted">${esc(loc(x.meta))}</span>`, cls: "nw" },
        { h: "User agent", v: (x) => x.meta.ua, cls: "ua" },
      ], forms(), { filter: f ? (x) => x.kind === f : null, onRow: (x) => drawer(x.form, { Form: x.form, Name: x.name || "-", Business: x.company || "-", Email: x.email || "-", Details: x.details || "-", Received: fmt(x.created) + " UTC", IP: x.meta.ip, Location: loc(x.meta), "User agent": x.meta.ua }) });
    },
    logins() {
      const f = $('[data-filter="logins"]').value;
      table("logins", [
        { h: "Time", v: (l) => fmt(l.at), s: (l) => l.at || "", cls: "nw" },
        { h: "Email", v: (l) => l.email },
        { h: "Result", v: (l) => l.outcome || "ok", html: (l) => okLogin(l) ? `<span class="pill approved">ok</span>` : `<span class="pill rejected">${esc(l.outcome)}</span>` },
        { h: "IP", v: (l) => l.ip, cls: "mono nw" },
        { h: "Location", v: (l) => loc(l) },
        { h: "User agent", v: (l) => l.ua, cls: "ua" },
      ], D.logins, { filter: f ? (l) => (f === "ok" ? okLogin(l) : !okLogin(l)) : null });
    },
    stats() {
      const tot = (k) => { const m = {}; S.days.forEach((d) => Object.entries(d[k] || {}).forEach(([a, n]) => { m[a] = (m[a] || 0) + n; })); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
      const all = S.days.reduce((a, d) => a + d.total, 0), last7 = S.days.slice(-7).reduce((a, d) => a + d.total, 0), today = S.days[S.days.length - 1].total;
      const pv = tot("pv"), ref = tot("ref"), cc = tot("cc");
      $("[data-stat-cards]").innerHTML = card("Views today", today) + card("Views, 7 days", last7) + card("Views, 30 days", all) + card("Pages seen", pv.length) + card("Referring sites", ref.length) + card("Countries", cc.length);
      chart($("[data-chart-views2]"), S.days.map((d) => [d.day, d.total]), "views");
      const bars = (rows, label = (x) => x) => { const max = rows.length ? rows[0][1] : 1; return rows.length ? `<div class="cp-bars">${rows.slice(0, 15).map(([k, n]) => `<div style="--w:${(n / max) * 100}%"><span>${esc(label(k))}</span><b>${nf.format(n)}</b></div>`).join("")}</div>` : `<p class="cp-empty">No data yet.</p>`; };
      let dn; try { dn = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
      $('[data-top="pv"]').innerHTML = bars(pv);
      $('[data-top="ref"]').innerHTML = bars(ref);
      $('[data-top="cc"]').innerHTML = bars(cc, (k) => (k === "XX" ? "Unknown" : (dn ? dn.of(k) : k) + " · " + k));
    },
  };
  function renderAll() { Object.values(render).forEach((f) => f()); }

  /* ---------- drawer ---------- */
  function drawer(title, fields, body) {
    $("[data-drawer-body]").innerHTML = `<h3 id="cp-dr-h">${esc(title)}</h3><dl>${Object.entries(fields).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v ?? "-")}</dd>`).join("")}</dl>${body ? `<h3 style="margin-top:16px">Message</h3><pre>${esc(body)}</pre>` : ""}`;
    $("[data-drawer]").hidden = false; $("[data-close]").focus();
  }
  $("[data-drawer]").addEventListener("click", (e) => { if (e.target === e.currentTarget || e.target.closest("[data-close]")) $("[data-drawer]").hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("[data-drawer]").hidden = true; });

  /* ---------- actions ---------- */
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-biz],[data-rev],[data-tk]");
    if (!b) return;
    b.disabled = true;
    let r;
    if (b.dataset.biz) r = await api("/api/admin/business-status", { email: b.dataset.biz, status: b.dataset.st });
    else if (b.dataset.rev) r = await api("/api/admin/review-status", { key: b.dataset.rev, status: b.dataset.st });
    else r = await api("/api/admin/ticket-status", { kind: b.dataset.tk, id: b.dataset.id, status: b.dataset.st });
    if (!r.ok) { alert(r.error || "Update failed."); b.disabled = false; return; }
    await load();
  });
  $$("[data-search]").forEach((i) => i.addEventListener("input", () => { query[i.dataset.search] = i.value; render[i.dataset.search](); }));
  $$("[data-filter]").forEach((s) => s.addEventListener("change", () => render[s.dataset.filter]()));
  $$("[data-csv]").forEach((b) => b.addEventListener("click", () => { location.href = "/api/admin/export.csv?type=" + b.dataset.csv; }));
  $("[data-refresh]").addEventListener("click", load);
  $("[data-logout]").addEventListener("click", async () => { await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" }); location.hash = ""; showLogin(); });

  const NAMES = { totalcarcheck: "Total Car Check", johnlewis: "John Lewis", royalmail: "Royal Mail", autotrader: "Auto Trader", ba: "British Airways", bbc: "BBC", asos: "ASOS", ikea: "IKEA" };
  const cname = (id) => (ME && ME.names && ME.names[id]) || NAMES[id] || id.charAt(0).toUpperCase() + id.slice(1);
  function applyRole() {
    const scoped = isScoped();
    $$("[data-tab]").forEach((b) => { b.hidden = scoped ? !SCOPED_TABS.includes(b.dataset.tab) : (b.hasAttribute("data-super-only") ? false : false); });
    $$("[data-csv]").forEach((b) => b.hidden = scoped);
    $("[data-whoami]").textContent = ME ? `Signed in as ${ME.user}${scoped ? "" : " (main admin)"}` : "";
    const sc = $("[data-scope]");
    if (scoped) { sc.hidden = false; sc.textContent = "Your businesses: " + (ME.companies || []).map((c) => cname(c) + (ME.domains && ME.domains[c] ? ` (${ME.domains[c]})` : "")).join(", "); }
    else sc.hidden = true;
    document.body.classList.toggle("cp-is-scoped", !!scoped);
  }
  function show(tab) {
    if (!TITLES[tab]) tab = "overview";
    if (isScoped() && !SCOPED_TABS.includes(tab)) tab = "imports";
    if (!isScoped() && tab === "admins" && !(ME && ME.role === "super")) tab = "overview";
    $$("[data-panel]").forEach((p) => p.hidden = p.dataset.panel !== tab);
    $$("[data-tab]").forEach((b) => b.classList.toggle("is-on", b.dataset.tab === tab));
    $("[data-title]").textContent = TITLES[tab];
    if (location.hash.slice(1) !== tab) history.replaceState(null, "", "#" + tab);
    document.dispatchEvent(new CustomEvent("cp:show", { detail: tab }));
  }
  $$("[data-tab]").forEach((b) => b.addEventListener("click", () => show(b.dataset.tab)));

  // Login card is visible in the HTML by default; it is hidden only once the session check succeeds.
  try {
    fetch("/api/admin/me", { credentials: "same-origin" })
      .then((r) => (r.ok ? start() : showLogin()))
      .catch(() => showLogin());
  } catch (e) { try { showLogin(); } catch (e2) {} }
})();
