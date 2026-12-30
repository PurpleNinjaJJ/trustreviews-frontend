/* Admin: create and edit business pages (/business/{slug}). The server checks every action; scoped admins only see their own businesses. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (iso) => { if (!iso) return "-"; const d = new Date(iso); return isNaN(d) ? "-" : d.toISOString().slice(0, 10); };
  const IMG_ID = /^[a-f0-9]{32}$/;
  let B = null, editing = null;
  const media = { logo: null, cover: null };

  async function api(path, body) {
    const r = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin" } : { credentials: "same-origin" });
    if (r.status === 401) { location.reload(); throw new Error("401"); }
    return r.json().catch(() => ({ ok: false, error: "Bad response" }));
  }
  const form = () => $("[data-bz-form]");
  const isSuper = () => window.cpMe && window.cpMe.role === "super";

  function paintThumb(kind) {
    const box = $(`[data-bz-thumb="${kind}"]`); box.replaceChildren();
    const id = media[kind]; if (!id || !IMG_ID.test(id)) return;
    const d = document.createElement("div"); d.className = "cp-thumb" + (kind === "cover" ? " cp-thumb-wide" : "");
    const img = document.createElement("img"); img.src = "/media/" + id; img.alt = "";
    const x = document.createElement("button"); x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Remove " + kind);
    x.addEventListener("click", () => { media[kind] = null; paintThumb(kind); });
    d.append(img, x); box.append(d);
  }
  function adminsBox(selected) {
    const wrap = $("[data-bz-admins-wrap]");
    wrap.hidden = !(isSuper() && editing && B && B.admins.length);
    if (wrap.hidden) return;
    $("[data-bz-admins]").innerHTML = B.admins.map((u) => `<label class="cp-dom"><input type="checkbox" value="${esc(u)}" ${selected.includes(u) ? "checked" : ""}><span><b>${esc(u)}</b></span></label>`).join("");
  }
  function saRoot() { const w = $("[data-bz-sa]"); if (!w.firstChild) { w.innerHTML = window.cpSA.html(); window.cpSA.fill(w, null); } return w; }
  function reset() {
    editing = null; media.logo = media.cover = null;
    const f = form(); f.reset();
    $("[data-bz-title]").textContent = "Add business"; $("[data-bz-submit]").textContent = "Create business";
    $("[data-bz-cancel]").hidden = true; $("[data-bz-new]").hidden = true;
    f.domain.readOnly = false;
    paintThumb("logo"); paintThumb("cover"); adminsBox([]);
    window.cpSA.fill(saRoot(), null);
    $("[data-bz-err]").textContent = ""; $("[data-bz-dup]").hidden = true;
  }
  function edit(id) {
    const b = B.businesses.find((x) => x.id === id); if (!b) return;
    editing = id; const f = form();
    for (const k of ["name", "domain", "website", "category", "location", "description", "status"]) f[k].value = b[k] || (k === "status" ? "published" : "");
    media.logo = b.logo || null; media.cover = b.cover || null; paintThumb("logo"); paintThumb("cover");
    window.cpSA.fill(saRoot(), b.scamadviser);
    $("[data-bz-title]").textContent = `Edit ${b.name}`; $("[data-bz-submit]").textContent = "Save changes";
    $("[data-bz-cancel]").hidden = false; $("[data-bz-new]").hidden = false;
    $("[data-bz-err]").textContent = ""; $("[data-bz-ok]").textContent = ""; $("[data-bz-dup]").hidden = true;
    adminsBox(b.admins || []);
    f.scrollIntoView({ block: "start", behavior: "smooth" }); f.name.focus({ preventScroll: true });
  }
  function showDup(x) {
    const box = $("[data-bz-dup]");
    const manage = x.yours ? `<button class="cp-btn ok" type="button" data-bz-goto="${esc(x.id)}">Manage its reviews</button>` : `<span class="cp-muted">It isn't assigned to you. Ask the main admin to add it to your account.</span>`;
    box.innerHTML = `<p><b>${esc(x.name)}</b> (${esc(x.domain)}) is already on TrustReviews${x.builtin ? "" : x.status === "draft" ? " as a draft" : ""}, so nothing new was created.</p>
      <div class="cp-actions">${x.page ? `<a class="cp-btn" href="${esc(x.page)}" target="_blank" rel="noopener">View its page</a>` : ""}${manage}${!x.builtin && x.yours ? `<button class="cp-btn" type="button" data-bz-edit-dup="${esc(x.id)}">Edit it</button>` : ""}</div>`;
    box.hidden = false;
  }
  function paint() {
    const t = $("[data-bz-table]");
    const rows = B.businesses;
    t.innerHTML = `<thead><tr><th></th><th>Business</th><th>Category</th><th>Status</th>${isSuper() ? "<th>Admins</th>" : ""}<th>Created</th><th></th></tr></thead><tbody>${
      rows.length ? rows.map((b) => `<tr>
        <td>${b.logo && IMG_ID.test(b.logo) ? `<img class="cp-mini" src="/media/${b.logo}" alt="" width="36" height="36">` : ""}</td>
        <td><b>${esc(b.name)}</b><br><span class="cp-muted">${esc(b.domain)} · /business/${esc(b.id)}</span></td>
        <td>${esc(b.category || "-")}</td>
        <td>${b.status === "published" ? '<span class="pill approved">Published</span>' : '<span class="pill">Draft</span>'}</td>
        ${isSuper() ? `<td>${(b.admins || []).map((u) => `<span class="pill">${esc(u)}</span>`).join(" ") || '<span class="cp-muted">main admin</span>'}</td>` : ""}
        <td class="nw">${esc(fmt(b.created))}<br><span class="cp-muted">${esc(b.createdBy || "")}</span></td>
        <td><div class="act">${b.status === "published" ? `<a class="cp-btn" href="/business/${esc(b.id)}" target="_blank" rel="noopener">View</a>` : ""}<button class="cp-btn" data-bz-act="edit" data-id="${esc(b.id)}">Edit</button><button class="cp-btn" data-bz-goto="${esc(b.id)}">Reviews</button>${B.canDelete ? `<button class="cp-btn no" data-bz-act="delete" data-id="${esc(b.id)}">Delete</button>` : ""}</div></td>
      </tr>`).join("") : `<tr><td colspan="7" class="cp-muted">No businesses added yet.</td></tr>`}</tbody>`;
  }
  async function load() {
    const d = await api("/api/admin/businesses"); if (!d.ok) return;
    B = d; paint();
    if (editing) adminsBox((B.businesses.find((x) => x.id === editing) || {}).admins || []);
  }
  async function refreshMe() { try { const me = await api("/api/admin/me"); if (me.ok) window.cpMe = Object.assign(window.cpMe || {}, me); } catch {} }

  $$("[data-bz-up]").forEach((inp) => inp.addEventListener("change", async (e) => {
    const file = e.target.files[0], kind = e.target.dataset.bzUp; e.target.value = ""; if (!file) return;
    const err = $("[data-bz-err]"); err.textContent = "Uploading…";
    try { media[kind] = await window.cpUpload(file, kind === "cover" ? 1600 : 512); paintThumb(kind); err.textContent = ""; }
    catch (x) { err.textContent = x.message === "401" ? "" : x.message; }
  }));
  form().addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = form(), err = $("[data-bz-err]"), ok = $("[data-bz-ok]"); err.textContent = ""; ok.textContent = ""; $("[data-bz-dup]").hidden = true;
    const body = { name: f.name.value, domain: f.domain.value, website: f.website.value, category: f.category.value, location: f.location.value, description: f.description.value, status: f.status.value, logo: media.logo, cover: media.cover, scamadviser: window.cpSA.read(saRoot()) };
    if (editing) { body.id = editing; if (isSuper() && !$("[data-bz-admins-wrap]").hidden) body.admins = $$("[data-bz-admins] input:checked").map((i) => i.value); }
    const btn = $("[data-bz-submit]"); btn.disabled = true;
    const d = await api(editing ? "/api/admin/business-update" : "/api/admin/business-create", body).catch(() => ({ ok: false, error: "Network error." }));
    btn.disabled = false;
    if (!d.ok) {
      err.textContent = d.error || "Could not save.";
      if (d.exists) showDup(d.exists);
      if (d.field && f[d.field]) f[d.field].focus();
      return;
    }
    const was = editing;
    await refreshMe();
    await load();
    edit(d.business.id);
    ok.innerHTML = `${was ? "Saved" : "Created"} ${esc(d.business.name)}.${d.business.status === "published" ? ` <a href="/business/${esc(d.business.id)}" target="_blank" rel="noopener">Open public page</a>` : " It's a draft, so the public page is hidden."}`;
  });
  $("[data-bz-cancel]").addEventListener("click", reset);
  $("[data-bz-new]").addEventListener("click", () => { reset(); form().name.focus(); });
  document.addEventListener("click", async (e) => {
    const go = e.target.closest("[data-bz-goto]");
    if (go) {
      location.hash = "imports";
      $('[data-tab="imports"]').click();
      setTimeout(() => { const sel = $("[data-imp-filter]"); if (sel) { sel.value = go.dataset.bzGoto; sel.dispatchEvent(new Event("change")); } const cs = $("[data-company-select]"); if (cs) cs.value = go.dataset.bzGoto; }, 900);
      return;
    }
    const ed = e.target.closest("[data-bz-edit-dup]"); if (ed) { if (!B) await load(); edit(ed.dataset.bzEditDup); return; }
    const b = e.target.closest("[data-bz-act]"); if (!b) return;
    const id = b.dataset.id;
    if (b.dataset.bzAct === "edit") return edit(id);
    if (b.dataset.bzAct === "delete") {
      const biz = B.businesses.find((x) => x.id === id);
      const typed = prompt(`Delete ${biz ? biz.name : id} and all its imported reviews, photos and videos? This can't be undone.\n\nType ${id} to confirm.`);
      if (typed !== id) return;
      const d = await api("/api/admin/business-delete", { id, confirm: typed });
      if (!d.ok) return alert(d.error || "Could not delete.");
      if (editing === id) reset();
      load();
    }
  });
  document.addEventListener("cp:show", (e) => { if (e.detail === "businesses") { load(); if (!editing) adminsBox([]); } });
})();
