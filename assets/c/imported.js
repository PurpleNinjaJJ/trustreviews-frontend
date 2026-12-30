/* Admin: imported (D1) businesses and their reviews. The server checks every action; scoped admins only see their own businesses. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const day = (s) => (s ? String(s).slice(0, 10) : "-");
  const cut = (s, n) => { s = String(s || ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
  let cur = null, page = 1, timer = 0, types = null, R = null;
  async function api(path, body) {
    const r = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin" } : { credentials: "same-origin" });
    if (r.status === 401) { location.reload(); throw new Error("401"); }
    return r.json().catch(() => ({ ok: false, error: "Bad response" }));
  }
  async function badgeTypes() {
    if (types) return types;
    const d = await api("/api/admin/profiles"); types = d.ok ? Object.entries(d.badgeTypes || {}).filter(([k]) => k !== "custom") : [];
    return types;
  }
  async function search() {
    const q = $("[data-d1-q]").value.trim();
    const d = await api("/api/admin/d1/businesses?q=" + encodeURIComponent(q));
    const t = $("[data-d1-biz]");
    if (!d.ok) { t.innerHTML = `<tr><td>${esc(d.error || "Could not load.")}</td></tr>`; return; }
    $("[data-d1-totals]").textContent = d.totals ? `${d.totals.n.toLocaleString()} businesses · ${d.totals.r.toLocaleString()} published reviews` : "";
    t.innerHTML = `<thead><tr><th>Business</th><th>Reviews</th><th>Score</th><th>Status</th><th></th></tr></thead><tbody>${d.businesses.map((b) => `<tr>
      <td><div class="cp-bizcell">${b.logo ? `<img class="cp-thumb" src="${esc(b.logo)}" alt="" width="32" height="32" loading="lazy">` : ""}<div><b>${esc(b.name)}</b><div class="cp-muted">${esc(b.domain)} · ${esc(b.page)}</div></div></div></td>
      <td>${b.review_count}</td><td>${b.score ?? "–"}</td><td>${esc(b.status)}</td>
      <td><div class="act"><a class="cp-btn" href="${esc(b.page)}" target="_blank" rel="noopener">View</a><button class="cp-btn" data-d1-open="${esc(b.id)}" data-name="${esc(b.name)}">Reviews</button></div></td></tr>`).join("") || `<tr><td colspan="5" class="cp-muted">No businesses found.</td></tr>`}</tbody>`;
  }
  async function reviews() {
    if (!cur) return;
    const st = $("[data-d1-status]").value;
    const d = await api(`/api/admin/d1/reviews?business=${encodeURIComponent(cur.id)}&page=${page}${st ? "&status=" + st : ""}`);
    const t = $("[data-d1-rev]");
    if (!d.ok) { t.innerHTML = `<tr><td>${esc(d.error || "Could not load.")}</td></tr>`; return; }
    R = d.reviews;
    $("[data-d1-revbox]").hidden = false;
    $("[data-d1-h]").textContent = `${cur.name}: ${d.total.toLocaleString()} review${d.total === 1 ? "" : "s"}`;
    $("[data-d1-view]").href = `/business/${cur.id}`;
    t.innerHTML = `<thead><tr><th>Date</th><th>Reviewer</th><th>Rating</th><th>Review</th><th>Reply</th><th>Status</th><th></th></tr></thead><tbody>${d.reviews.map((r) => `<tr data-id="${esc(r.id)}">
      <td>${day(r.published)}</td><td>${esc(r.reviewer_name || "")}<div class="cp-muted">${esc(r.reviewer_country || "")}</div></td><td>${"★".repeat(r.rating)}</td>
      <td><b>${esc(cut(r.title, 80))}</b><div class="cp-muted">${esc(cut(r.text, 160))}</div>${r.badges.length ? `<div class="cp-muted">Badges: ${esc(r.badges.map((b) => b.type).join(", "))}</div>` : ""}</td>
      <td class="cp-muted">${r.reply_text ? esc(cut(r.reply_text, 90)) + (r.admin_reply ? " (edited)" : "") : "–"}</td>
      <td><span class="pill">${esc(r.status)}</span></td>
      <td><div class="act"><button class="cp-btn" data-d1-act="${r.status === "hidden" ? "publish" : "hide"}">${r.status === "hidden" ? "Publish" : "Hide"}</button><button class="cp-btn" data-d1-act="reply">Reply</button><button class="cp-btn" data-d1-act="badges">Badges</button><button class="cp-btn no" data-d1-act="delete">Delete</button></div></td></tr>`).join("") || `<tr><td colspan="7" class="cp-muted">No reviews.</td></tr>`}</tbody>`;
    $("[data-d1-pager]").innerHTML = d.pages > 1 ? `${page > 1 ? `<button class="cp-btn" data-d1-page="${page - 1}">Previous</button>` : ""}<span class="cp-muted">Page ${page} of ${d.pages}</span>${page < d.pages ? `<button class="cp-btn" data-d1-page="${page + 1}">Next</button>` : ""}` : "";
  }
  function drawer(title, html, onSubmit) {
    const body = $("[data-drawer-body]"); body.replaceChildren();
    const h = document.createElement("h3"); h.id = "cp-dr-h"; h.textContent = title;
    const f = document.createElement("form"); f.className = "cp-form"; f.noValidate = true;
    f.innerHTML = html + `<div class="cp-span cp-actions"><button class="cp-btn ok" type="submit">Save</button><span class="cp-err" role="alert"></span></div>`;
    f.addEventListener("submit", async (e) => { e.preventDefault(); const err = await onSubmit(f); if (err) $(".cp-err", f).textContent = err; else { $("[data-drawer]").hidden = true; reviews(); } });
    body.append(h, f); $("[data-drawer]").hidden = false;
  }
  $("[data-d1-q]").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(search, 250); });
  $("[data-d1-status]").addEventListener("change", () => { page = 1; reviews(); });
  $("[data-d1-prof]").addEventListener("click", () => { if (cur && window.cpProfilesFor) window.cpProfilesFor(cur.id); });
  document.addEventListener("click", async (e) => {
    const o = e.target.closest("[data-d1-open]");
    if (o) { cur = { id: o.dataset.d1Open, name: o.dataset.name }; page = 1; await reviews(); $("[data-d1-revbox]").scrollIntoView({ block: "start", behavior: "smooth" }); return; }
    const pg = e.target.closest("[data-d1-page]"); if (pg) { page = Number(pg.dataset.d1Page); reviews(); return; }
    const a = e.target.closest("[data-d1-act]"); if (!a || !cur) return;
    const id = a.closest("tr").dataset.id, r = R.find((x) => x.id === id); if (!r) return;
    const act = a.dataset.d1Act;
    if (act === "hide" || act === "publish") { const d = await api("/api/admin/d1/review", { business: cur.id, id, action: act }); if (!d.ok) alert(d.error); return reviews(); }
    if (act === "delete") { if (!confirm(`Delete ${r.reviewer_name || "this"}'s review? It is removed from the public page and won't come back on a re-import.`)) return; const d = await api("/api/admin/d1/review", { business: cur.id, id, action: "delete" }); if (!d.ok) alert(d.error); return reviews(); }
    if (act === "reply") {
      drawer(`Reply as ${cur.name}`, `<label class="cp-span">Reply text <i>leave empty to remove the reply</i><textarea name="text" rows="7" maxlength="2000">${esc(r.reply_text || "")}</textarea></label><label>Reply date<input name="date" type="date" value="${esc(day(r.reply_date) !== "-" ? day(r.reply_date) : new Date().toISOString().slice(0, 10))}"></label>`,
        async (f) => { const text = f.text.value.trim(); const d = await api("/api/admin/d1/review", { business: cur.id, id, action: "reply", reply: text ? { text, date: f.date.value } : null }); return d.ok ? null : d.error || "Could not save."; });
      return;
    }
    if (act === "badges") {
      const ts = await badgeTypes(); const have = new Set(r.badges.map((b) => b.type));
      drawer("Badges on this review", `<div class="cp-span cp-domains">${ts.map(([k, v]) => `<label class="cp-dom"><input type="checkbox" value="${esc(k)}" ${have.has(k) ? "checked" : ""}><span>${esc(v)}</span></label>`).join("")}</div><p class="cp-span cp-muted">The "Imported" label always shows as well.</p>`,
        async (f) => { const d = await api("/api/admin/d1/review", { business: cur.id, id, action: "badges", badges: $$("input:checked", f).map((i) => ({ type: i.value })) }); return d.ok ? null : d.error || "Could not save."; });
    }
  });
  document.addEventListener("cp:show", (e) => { if (e.detail === "imported") search(); });
})();
