/* Admin: manage scoped admins (main admin only; the server refuses everyone else with 403). */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (iso) => { if (!iso) return "-"; const d = new Date(iso); return isNaN(d) ? "-" : d.toISOString().slice(0, 16).replace("T", " "); };
  const NAMES = { totalcarcheck: "Total Car Check", johnlewis: "John Lewis", royalmail: "Royal Mail", autotrader: "Auto Trader", ba: "British Airways", bbc: "BBC", asos: "ASOS", ikea: "IKEA" };
  const cname = (id) => (A && A.names && A.names[id]) || NAMES[id] || id.charAt(0).toUpperCase() + id.slice(1);
  let A = null;

  async function api(path, body) {
    const r = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin" } : { credentials: "same-origin" });
    if (r.status === 401) { location.reload(); throw new Error("401"); }
    return r.json().catch(() => ({ ok: false, error: "Bad response" }));
  }
  const ids = () => Object.keys(A.domains).sort((a, b) => cname(a).localeCompare(cname(b)));
  function checklist(box, chosen) {
    box.innerHTML = ids().map((c) => `<label class="cp-dom" data-name="${esc((cname(c) + " " + A.domains[c]).toLowerCase())}"><input type="checkbox" value="${esc(c)}" ${chosen.includes(c) ? "checked" : ""}><span><b>${esc(cname(c))}</b> <span class="cp-muted">${esc(A.domains[c])}</span></span></label>`).join("");
  }
  const picked = (box) => $$("input:checked", box).map((i) => i.value);

  function secret(username, pw, what) {
    const s = $("[data-adm-secret]");
    s.innerHTML = `<p><b>${esc(what)} for ${esc(username)}.</b> Copy the password now. It is shown only once and can't be read back later.</p>
      <div class="cp-secret-row"><code data-pw>${esc(pw)}</code><button class="cp-btn" type="button" data-copy-pw>Copy</button><button class="cp-btn" type="button" data-hide-pw>Done</button></div>`;
    s.hidden = false;
    $("[data-copy-pw]", s).onclick = async (e) => { try { await navigator.clipboard.writeText(pw); e.target.textContent = "Copied"; } catch { const r = document.createRange(); r.selectNodeContents($("[data-pw]", s)); getSelection().removeAllRanges(); getSelection().addRange(r); } };
    $("[data-hide-pw]", s).onclick = () => { s.hidden = true; s.replaceChildren(); };
    s.scrollIntoView({ block: "nearest" });
  }

  function paint() {
    const t = $("[data-adm-table]");
    t.innerHTML = `<thead><tr><th>Username</th><th>Businesses</th><th>Status</th><th>Last sign-in</th><th>Created</th><th></th></tr></thead><tbody>${
      A.admins.length ? A.admins.map((a) => `<tr>
        <td class="nw"><b>${esc(a.username)}</b></td>
        <td>${a.companies.map((c) => `<span class="pill">${esc(cname(c))} · ${esc(A.domains[c] || c)}</span>`).join(" ")}</td>
        <td>${a.disabled ? '<span class="pill rejected">Disabled</span>' : '<span class="pill approved">Active</span>'}</td>
        <td class="nw">${esc(fmt(a.lastLogin))}</td><td class="nw">${esc(fmt(a.created))}</td>
        <td><div class="act"><button class="cp-btn" data-adm="scope" data-u="${esc(a.username)}">Businesses</button><button class="cp-btn" data-adm="toggle" data-u="${esc(a.username)}">${a.disabled ? "Enable" : "Disable"}</button><button class="cp-btn" data-adm="reset" data-u="${esc(a.username)}">Reset password</button><button class="cp-btn no" data-adm="delete" data-u="${esc(a.username)}">Delete</button></div></td>
      </tr>`).join("") : '<tr><td colspan="6" class="cp-muted">No other admins yet.</td></tr>'}</tbody>`;
  }
  async function load() {
    const d = await api("/api/admin/admins"); if (!d.ok) return;
    const first = !A; A = d;
    if (first) checklist($("[data-adm-domains]"), []);
    paint();
  }

  // Filter the checklist; 2+ letters also search the imported businesses and add matches to the list.
  let d1t = 0;
  function filterBox(box, q) { $$(".cp-dom", box).forEach((l) => l.hidden = q && !l.dataset.name.includes(q)); }
  function wireFilter(input, box) {
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase(); filterBox(box, q);
      clearTimeout(d1t); if (q.length < 2) return;
      d1t = setTimeout(async () => {
        const d = await api("/api/admin/d1/businesses?q=" + encodeURIComponent(q)).catch(() => null);
        if (!d || !d.ok) return;
        let added = false;
        for (const b of d.businesses) if (!A.domains[b.id]) { A.domains[b.id] = b.domain; A.names = A.names || {}; A.names[b.id] = b.name; added = true; }
        if (added) { const keep = picked(box); checklist(box, keep); filterBox(box, input.value.trim().toLowerCase()); }
      }, 250);
    });
  }
  wireFilter($("[data-adm-filter]"), $("[data-adm-domains]"));
  $("[data-adm-form]").addEventListener("submit", async (e) => {
    e.preventDefault(); const f = e.target, err = $("[data-adm-err]"); err.textContent = "";
    const companies = picked($("[data-adm-domains]"));
    if (!f.username.value.trim()) { err.textContent = "Enter a username."; return; }
    if (!companies.length) { err.textContent = "Tick at least one business."; return; }
    const d = await api("/api/admin/admins/create", { username: f.username.value.trim(), password: f.password.value, companies }).catch(() => ({ ok: false, error: "Network error." }));
    if (!d.ok) { err.textContent = d.error || "Could not create the admin."; return; }
    secret(d.admin.username, d.password, "Admin created");
    f.reset(); checklist($("[data-adm-domains]"), []); await load();
  });
  $("[data-adm-table]").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-adm]"); if (!b) return;
    const u = b.dataset.u, a = A.admins.find((x) => x.username === u); if (!a) return;
    if (b.dataset.adm === "toggle") { const d = await api("/api/admin/admins/update", { username: u, disabled: !a.disabled }); if (!d.ok) alert(d.error); return load(); }
    if (b.dataset.adm === "delete") { if (!confirm(`Delete admin ${u}? They are signed out at once.`)) return; const d = await api("/api/admin/admins/delete", { username: u }); if (!d.ok) alert(d.error); return load(); }
    if (b.dataset.adm === "reset") {
      if (!confirm(`Make a new password for ${u}? Their current sessions end.`)) return;
      const d = await api("/api/admin/admins/reset", { username: u, password: "" }); if (!d.ok) return alert(d.error);
      secret(u, d.password, "New password"); return load();
    }
    if (b.dataset.adm === "scope") {
      const body = $("[data-drawer-body]"); body.replaceChildren();
      const h = document.createElement("h3"); h.id = "cp-dr-h"; h.textContent = `Businesses for ${u}`;
      const f = document.createElement("form"); f.className = "cp-form"; f.noValidate = true;
      f.innerHTML = `<div class="cp-span"><input class="cp-adm-filter" type="search" placeholder="Filter, or type 2+ letters to find an imported business" data-scope-filter><div class="cp-domains" data-scope-box></div></div><div class="cp-span cp-actions"><button class="cp-btn ok" type="submit">Save</button><span class="cp-err" role="alert"></span></div>`;
      checklist($("[data-scope-box]", f), a.companies);
      wireFilter($("[data-scope-filter]", f), $("[data-scope-box]", f));
      f.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const d = await api("/api/admin/admins/update", { username: u, companies: picked($("[data-scope-box]", f)) });
        if (!d.ok) { $(".cp-err", f).textContent = d.error || "Could not save."; return; }
        $("[data-drawer]").hidden = true; load();
      });
      body.append(h, f); $("[data-drawer]").hidden = false;
    }
  });
  document.addEventListener("cp:show", (e) => { if (e.detail === "admins" && window.cpMe && window.cpMe.role === "super") load(); });
})();
