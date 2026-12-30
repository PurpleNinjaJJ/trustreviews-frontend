/* Admin: imported reviews, business badges and photo uploads. Every call goes to /api/admin/* (session checked server-side). */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const IMG_ID = /^[a-f0-9]{32}$/;
  let P = null, loading = null, editing = null;
  const state = { photo: null, photos: [], logo: null, video: null };

  async function api(path, body) {
    const r = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin" } : { credentials: "same-origin" });
    if (r.status === 401) { location.reload(); throw new Error("401"); }
    return r.json().catch(() => ({ ok: false, error: "Bad response" }));
  }
  const nameOf = (id) => { const c = P && P.companies.find((x) => x.id === id); return c ? (c.page ? `${label(id)} (public page)` : label(id)) : id; };
  const NAMES = { totalcarcheck: "Total Car Check", johnlewis: "John Lewis", royalmail: "Royal Mail", autotrader: "Auto Trader", ba: "British Airways", bbc: "BBC", asos: "ASOS", ikea: "IKEA" };
  const label = (id) => { const c = P && P.companies.find((x) => x.id === id); return (c && c.custom && c.name) || NAMES[id] || id.charAt(0).toUpperCase() + id.slice(1); };

  /* ---------- uploads ----------
     Photos: resized and converted to WebP in the browser, must end up at 1 MB or less.
     Videos: MP4 or WebM, no transcoding, up to the server limit (50 MB with R2). */
  const PHOTO_MAX = 1024 * 1024;
  let VIDEO_MAX = 50 * 1024 * 1024, STORE = "";
  const mb = (n) => (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + " MB";
  async function toWebp(source, w, h) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    c.getContext("2d").drawImage(source, 0, 0, w, h);
    for (const q of [0.82, 0.74, 0.66, 0.58, 0.5]) {
      let blob = await new Promise((res) => c.toBlob(res, "image/webp", q));
      if (!blob || blob.type !== "image/webp") blob = await new Promise((res) => c.toBlob(res, "image/jpeg", q));
      if (!blob) throw new Error("Could not read that image.");
      if (blob.size <= PHOTO_MAX) return blob;
    }
    throw new Error("This photo is still over 1 MB after compressing to WebP. Try a smaller or simpler photo.");
  }
  async function shrink(file, max) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Use a JPEG, PNG or WebP photo.");
    if (file.size > 40 * 1024 * 1024) throw new Error("That photo is over 40 MB, too large to compress here.");
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    return toWebp(bmp, Math.max(1, Math.round(bmp.width * k)), Math.max(1, Math.round(bmp.height * k)));
  }
  async function postBlob(url, blob, onProgress) {
    return new Promise((resolve, reject) => {
      const x = new XMLHttpRequest(); x.open("POST", url); x.withCredentials = true; x.setRequestHeader("content-type", blob.type);
      if (onProgress) x.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      x.onload = () => { if (x.status === 401) { location.reload(); return reject(new Error("401")); } let d = {}; try { d = JSON.parse(x.responseText); } catch {} d.ok ? resolve(d) : reject(new Error(d.error || "Upload failed.")); };
      x.onerror = () => reject(new Error("Network error during upload.")); x.send(blob);
    });
  }
  async function upload(file, max) { return (await postBlob("/api/admin/upload-image", await shrink(file, max))).id; }
  window.cpUpload = upload;
  async function videoPoster(file) {
    // Grab a frame about 1 second in (or the middle of short clips) as the poster.
    const url = URL.createObjectURL(file);
    try {
      const v = document.createElement("video"); v.muted = true; v.preload = "auto"; v.src = url;
      await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error("poster")); });
      v.currentTime = Math.min(1, (v.duration || 2) / 2);
      await new Promise((res, rej) => { v.onseeked = res; v.onerror = () => rej(new Error("poster")); setTimeout(res, 4000); });
      if (!v.videoWidth) return null;
      const k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
      const blob = await toWebp(v, Math.round(v.videoWidth * k), Math.round(v.videoHeight * k));
      return (await postBlob("/api/admin/upload-image", blob)).id;
    } catch (e) { if (e.message === "401") throw e; return null; } finally { URL.revokeObjectURL(url); }
  }
  async function uploadVideo(file, onProgress) {
    if (!/^video\/(mp4|webm)$/.test(file.type)) throw new Error("Use an MP4 or WebM video.");
    if (file.size > VIDEO_MAX) throw new Error(`That video is ${mb(file.size)}. The limit is ${mb(VIDEO_MAX)}.`);
    const d = await postBlob("/api/admin/upload-video", file, onProgress);
    const poster = await videoPoster(file);
    return { id: d.id, poster };
  }
  function paintVideo() {
    const box = $("[data-video-box]"); if (!box) return;
    box.replaceChildren();
    if (!state.video) return;
    const v = document.createElement("video"); v.controls = true; v.preload = "metadata"; v.src = "/media/" + state.video.id; if (state.video.poster) v.poster = "/media/" + state.video.poster;
    const x = document.createElement("button"); x.type = "button"; x.className = "cp-btn no"; x.textContent = "Remove video";
    x.addEventListener("click", () => { state.video = null; paintVideo(); });
    box.append(v, x);
  }
  const vin = $("[data-upload-video]");
  if (vin) vin.addEventListener("change", async () => {
    const f = vin.files[0]; vin.value = ""; if (!f) return;
    const err = $("[data-imp-err]"), prog = $("[data-video-prog]"); err.textContent = "";
    try { prog.textContent = "Uploading 0%"; state.video = await uploadVideo(f, (p) => { prog.textContent = p < 1 ? `Uploading ${Math.round(p * 100)}%` : "Processing…"; }); prog.textContent = ""; paintVideo(); }
    catch (e) { prog.textContent = ""; if (e.message !== "401") err.textContent = e.message; }
  });
  let mediaInfoDone = false;
  function mediaInfo() {
    if (mediaInfoDone) return; mediaInfoDone = true;
    fetch("/api/admin/media-info", { credentials: "same-origin" }).then((r) => r.ok ? r.json() : null).then((d) => { if (d && d.ok) { VIDEO_MAX = d.videoMax; STORE = d.store; const n = $("[data-video-limit]"); if (n) n.textContent = `MP4 or WebM, up to ${mb(VIDEO_MAX)}`; } else mediaInfoDone = false; }).catch(() => { mediaInfoDone = false; });
  }

  function paintThumbs(kind) {
    const box = $(`[data-thumbs="${kind}"]`); if (!box) return;
    const ids = kind === "photos" ? state.photos : state[kind] ? [state[kind]] : [];
    box.replaceChildren(...ids.filter((i) => IMG_ID.test(i)).map((id) => {
      const d = document.createElement("div"); d.className = "cp-thumb";
      const img = document.createElement("img"); img.src = "/media/" + id; img.alt = "";
      const x = document.createElement("button"); x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Remove image");
      x.addEventListener("click", () => { if (kind === "photos") state.photos = state.photos.filter((p) => p !== id); else state[kind] = null; paintThumbs(kind); });
      d.append(img, x); return d;
    }));
  }
  $$("[data-upload]").forEach((inp) => inp.addEventListener("change", async () => {
    const kind = inp.dataset.upload, files = [...inp.files]; inp.value = "";
    const errEl = kind === "logo" ? $("[data-prof-err]") : $("[data-imp-err]"); errEl.textContent = "";
    try {
      for (const f of files) {
        if (kind === "photos" && state.photos.length >= 4) { errEl.textContent = "Up to 4 review photos."; break; }
        const id = await upload(f, kind === "photos" ? 1600 : 480);
        if (kind === "photos") state.photos.push(id); else state[kind] = id;
      }
    } catch (e) { if (e.message !== "401") errEl.textContent = e.message; }
    paintThumbs(kind);
  }));

  /* ---------- badge pickers ---------- */
  function buildBadgeSet(set, selected) {
    const fs = $(`[data-badge-set="${set}"]`); if (!fs || !P) return;
    const legend = fs.querySelector("legend");
    fs.replaceChildren(legend);
    const checks = document.createElement("div"); checks.className = "cp-checks";
    Object.entries(P.badgeTypes).forEach(([type, text]) => {
      if (type === "custom" || (set === "profile" && type === "verified_purchase")) return;
      const l = document.createElement("label"); const c = document.createElement("input"); c.type = "checkbox"; c.value = type;
      c.checked = (selected || []).some((b) => b.type === type);
      l.append(c, document.createTextNode(text)); checks.append(l);
    });
    const custom = document.createElement("div"); custom.className = "cp-custom";
    const add = document.createElement("button"); add.type = "button"; add.className = "cp-btn"; add.textContent = "Add custom badge";
    add.addEventListener("click", () => custom.append(customRow({})));
    (selected || []).filter((b) => b.type === "custom").forEach((b) => custom.append(customRow(b)));
    fs.append(checks, custom, add);
  }
  function customRow(b) {
    const row = document.createElement("div"); row.className = "cp-custom-row";
    const t = document.createElement("input"); t.type = "text"; t.maxLength = 40; t.placeholder = "Badge label, e.g. Trusted seller"; t.value = b.label || ""; t.dataset.k = "label";
    const s = document.createElement("select"); s.dataset.k = "icon";
    [["check", "Icon: tick"], ["shield", "Icon: shield"], ["star", "Icon: star"], ["building", "Icon: building"], ["mail", "Icon: email"], ["phone", "Icon: phone"], ["id", "Icon: ID card"], ["pin", "Icon: location"], ["bag", "Icon: shopping bag"], ["img", "Icon: upload image"]].forEach(([v, tx]) => { const o = document.createElement("option"); o.value = v; o.textContent = tx; s.append(o); });
    s.value = b.iconImg ? "img" : b.icon || "check";
    row.dataset.iconImg = b.iconImg || "";
    const up = document.createElement("label"); up.className = "cp-btn cp-file"; up.textContent = b.iconImg ? "Change image" : "Choose image";
    const f = document.createElement("input"); f.type = "file"; f.accept = "image/jpeg,image/png,image/webp"; f.hidden = true; up.append(f);
    up.hidden = s.value !== "img";
    s.addEventListener("change", () => { up.hidden = s.value !== "img"; });
    f.addEventListener("change", async () => {
      const file = f.files[0]; f.value = ""; if (!file) return;
      try { row.dataset.iconImg = await upload(file, 96); up.firstChild.textContent = "Image added"; } catch (e) { if (e.message !== "401") alert(e.message); }
    });
    const x = document.createElement("button"); x.type = "button"; x.className = "cp-btn no"; x.textContent = "Remove"; x.addEventListener("click", () => row.remove());
    row.append(t, s, up, x); return row;
  }
  function readBadges(set) {
    const fs = $(`[data-badge-set="${set}"]`);
    const out = $$(".cp-checks input:checked", fs).map((c) => ({ type: c.value }));
    $$(".cp-custom-row", fs).forEach((r) => {
      const lab = $('[data-k="label"]', r).value.trim(); if (!lab) return;
      const ic = $('[data-k="icon"]', r).value;
      out.push(ic === "img" ? { type: "custom", label: lab, icon: r.dataset.iconImg || "" } : { type: "custom", label: lab, icon: ic });
    });
    return out;
  }

  /* ---------- load ---------- */
  async function load() {
    mediaInfo();
    const ex = [...(window.cpExtraCompanies || [])];
    const d = await api("/api/admin/profiles" + (ex.length ? "?extra=" + encodeURIComponent(ex.join(",")) : ""));
    if (!d.ok) return;
    P = d;
    const opts = (withAll) => (withAll ? '<option value="">All businesses</option>' : "") + P.companies.slice().sort((a, b) => (!!b.page - !!a.page) || label(a.id).localeCompare(label(b.id))).map((c) => `<option value="${esc(c.id)}">${esc(nameOf(c.id))}</option>`).join("");
    for (const sel of [$("[data-company-select]"), $("[data-csv-company]"), $("[data-prof-company]")]) { const v = sel.value; sel.innerHTML = opts(false); if (v) sel.value = v; }
    const f = $("[data-imp-filter]"); const fv = f.value; f.innerHTML = opts(true); f.value = fv;
    const src = $("[data-source-select]"); if (src.options.length < 2) Object.entries(P.sources).forEach(([k, v]) => { const o = document.createElement("option"); o.value = k; o.textContent = v; src.append(o); });
    if (!editing) buildBadgeSet("review", []);
    paintProfile();
    paintTable();
  }
  const ensure = () => (loading = loading || load().finally(() => { loading = null; }));
  // Open the Business badges tab for an imported (D1) business picked in "Imported businesses".
  window.cpProfilesFor = async (id) => {
    window.cpExtraCompanies = window.cpExtraCompanies || new Set(); window.cpExtraCompanies.add(id);
    $('[data-tab="profiles"]').click(); await load();
    const sel = $("[data-prof-company]"); sel.value = id; paintProfile();
  };
  document.addEventListener("cp:show", (e) => { if (e.detail === "imports" || e.detail === "profiles") ensure(); });
  if (/^#(imports|profiles)$/.test(location.hash)) setTimeout(() => { if (!$("[data-app]").hidden) ensure(); }, 800);

  /* ---------- review form ---------- */
  const form = $("[data-imp-form]");
  $("[data-source-select]").addEventListener("change", (e) => { $("[data-source-other]").hidden = e.target.value !== "other"; });
  form.date.max = new Date().toISOString().slice(0, 10);
  function resetForm() {
    editing = null; form.reset(); state.photo = null; state.photos = []; state.video = null; paintThumbs("photo"); paintThumbs("photos"); paintVideo();
    $("[data-source-other]").hidden = true; form.company.disabled = false;
    $("[data-imp-h]").textContent = "Add a review"; $("[data-imp-submit]").textContent = "Add review"; $("[data-imp-cancel]").hidden = true;
    buildBadgeSet("review", []);
  }
  $("[data-imp-cancel]").addEventListener("click", resetForm);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("[data-imp-err]"), ok = $("[data-imp-ok]"), btn = $("[data-imp-submit]"); err.textContent = ""; ok.textContent = "";
    const review = { name: form.name.value, location: form.location.value, rating: Number(form.rating.value), date: form.date.value, source: form.source.value, sourceLabel: form.sourceLabel.value,
      title: form.title.value, body: form.body.value, photo: state.photo, photos: state.photos, video: state.video, badges: readBadges("review"), status: form.status.value };
    btn.disabled = true;
    const r = await api("/api/admin/import", { company: form.company.value, id: editing ? editing.id : undefined, review }).catch(() => ({ ok: false, error: "Network error." }));
    btn.disabled = false;
    if (!r.ok) { err.textContent = r.error || "Could not save."; if (r.field && form[r.field]) form[r.field].focus(); return; }
    const was = !!editing; resetForm();
    ok.textContent = (was ? "Saved " : "Added ") + `review ${r.review.id} for ${label(r.company)}.`;
    await load();
  });
  function edit(company, id) {
    const c = P.companies.find((x) => x.id === company), rv = c && c.reviews.find((x) => x.id === id); if (!rv) return;
    editing = { company, id };
    form.company.value = company; form.company.disabled = true;
    form.name.value = rv.name; form.location.value = rv.location || ""; form.rating.value = String(rv.rating); form.date.value = rv.date;
    form.source.value = rv.source || ""; form.sourceLabel.value = rv.sourceLabel || ""; $("[data-source-other]").hidden = rv.source !== "other";
    form.title.value = rv.title || ""; form.body.value = rv.body; form.status.value = rv.status;
    state.photo = rv.photo || null; state.photos = (rv.photos || []).slice(); state.video = rv.video || null; paintThumbs("photo"); paintThumbs("photos"); paintVideo();
    buildBadgeSet("review", rv.badges);
    $("[data-imp-h]").textContent = `Edit review ${rv.id}`; $("[data-imp-submit]").textContent = "Save changes"; $("[data-imp-cancel]").hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- table ---------- */
  function paintTable() {
    const t = $("[data-imp-table]"), f = $("[data-imp-filter]").value;
    const rows = P.companies.filter((c) => !f || c.id === f).flatMap((c) => c.reviews.map((r) => ({ ...r, company: c.id }))).sort((a, b) => String(b.created).localeCompare(String(a.created)));
    if (!rows.length) { t.innerHTML = '<tbody><tr><td class="cp-empty">No imported reviews yet.</td></tr></tbody>'; return; }
    const bt = P.badgeTypes;
    t.innerHTML = `<thead><tr><th>Added</th><th>Business</th><th></th><th>Reviewer</th><th>Rating</th><th>Title / text</th><th>Badges</th><th>Photos</th><th>Status</th><th>Reply</th><th>ID</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr>
      <td class="nw">${esc(String(r.created).slice(0, 10))}<br><span class="cp-muted">exp. ${esc(r.date)}</span></td>
      <td class="nw">${esc(label(r.company))}</td>
      <td>${IMG_ID.test(r.photo || "") ? `<img class="cp-mini" src="/media/${r.photo}" alt="">` : ""}</td>
      <td class="nw">${esc(r.name)}${r.location ? `<br><span class="cp-muted">${esc(r.location)}</span>` : ""}${r.source ? `<br><span class="cp-muted">imported from ${esc(r.source === "other" ? r.sourceLabel : P.sources[r.source])}</span>` : ""}</td>
      <td class="nw">${"★".repeat(r.rating)}</td>
      <td class="wrap">${r.title ? `<b>${esc(r.title)}</b><br>` : ""}${esc(String(r.body).slice(0, 160))}${r.body.length > 160 ? "…" : ""}</td>
      <td class="wrap">${(r.badges || []).map((b) => `<span class="cp-bdg">${esc(b.type === "custom" ? b.label : bt[b.type])}</span>`).join("")}</td>
      <td class="nw">${(r.photos || []).length || ""}</td>
      <td><span class="pill ${r.status === "published" ? "published" : "hidden"}">${r.status === "published" ? "Published" : "Hidden"}</span></td>
      <td>${r.reply ? `<span class="pill ${r.reply.status === "published" ? "published" : "hidden"}">${r.reply.status === "published" ? "Replied" : "Reply hidden"}</span>` : '<span class="cp-muted">-</span>'}</td>
      <td class="mono">${esc(r.id)}</td>
      <td><div class="act"><button class="cp-btn" data-imp-act="reply" data-c="${esc(r.company)}" data-id="${esc(r.id)}">${r.reply ? "Edit reply" : "Reply"}</button><button class="cp-btn" data-imp-act="edit" data-c="${esc(r.company)}" data-id="${esc(r.id)}">Edit</button><button class="cp-btn" data-imp-act="${r.status === "published" ? "hide" : "publish"}" data-c="${esc(r.company)}" data-id="${esc(r.id)}">${r.status === "published" ? "Hide" : "Publish"}</button><button class="cp-btn no" data-imp-act="delete" data-c="${esc(r.company)}" data-id="${esc(r.id)}">Delete</button></div></td></tr>`).join("")}</tbody>`;
  }
  $("[data-imp-filter]").addEventListener("change", paintTable);
  $("[data-imp-table]").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-imp-act]"); if (!b) return;
    const company = b.dataset.c, id = b.dataset.id, act = b.dataset.impAct;
    if (act === "edit") return edit(company, id);
    if (act === "reply") {
      const c = P.companies.find((x) => x.id === company), rv = c && c.reviews.find((x) => x.id === id); if (!rv) return;
      return openReply({ title: `Reply as ${label(company)} to ${rv.name}`, reply: rv.reply, defName: label(company), defLogo: c.logo, minDate: rv.date,
        save: (reply) => api("/api/admin/import-reply", { company, id, reply }), done: load });
    }
    if (act === "delete" && !confirm("Delete this imported review and its photos?")) return;
    b.disabled = true;
    const r = act === "delete" ? await api("/api/admin/import-delete", { company, id }) : await api("/api/admin/import-status", { company, id, status: act === "hide" ? "hidden" : "published" });
    if (!r.ok) { alert(r.error || "Update failed."); b.disabled = false; return; }
    if (editing && editing.id === id) resetForm();
    await load();
  });

  /* ---------- CSV ---------- */
  $("[data-csv-file]").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; if (f.size > 380000) { $("[data-csv-err]").textContent = "CSV is too large (max about 370 KB)."; return; } $("[data-csv-text]").value = await f.text(); });
  async function csv(dryRun) {
    const err = $("[data-csv-err]"), ok = $("[data-csv-ok]"), list = $("[data-csv-errors]"); err.textContent = ""; ok.textContent = ""; list.replaceChildren();
    const text = $("[data-csv-text]").value; if (!text.trim()) { err.textContent = "Paste CSV text or choose a file."; return; }
    const r = await api("/api/admin/import-csv", { company: $("[data-csv-company]").value, csv: text, status: $("[data-csv-status]").value, dryRun }).catch(() => ({ ok: false, error: "Network error." }));
    if (!r.ok) { err.textContent = r.error || "Import failed."; (r.errors || []).forEach((x) => { const li = document.createElement("li"); li.textContent = `Row ${x.row}: ${x.error}`; list.append(li); }); return; }
    if (dryRun) { ok.textContent = `${r.count} review(s) look fine. Press Import to add them.`; return; }
    ok.textContent = `Imported ${r.imported} review(s).`; $("[data-csv-text]").value = ""; await load();
  }
  $("[data-csv-check]").addEventListener("click", () => csv(true));
  $("[data-csv-go]").addEventListener("click", () => csv(false));

  /* ---------- business badges + logo ---------- */
  function paintProfile() {
    const id = $("[data-prof-company]").value, c = P.companies.find((x) => x.id === id); if (!c) return;
    state.logo = c.logo || null; paintThumbs("logo");
    buildBadgeSet("profile", c.badges);
    { const w = $("[data-prof-sa]"); if (!w.firstChild) w.innerHTML = window.cpSA.html(); window.cpSA.fill(w, c.scamadviser); }
    const v = $("[data-prof-view]"); v.hidden = !c.page; if (c.page) v.href = c.page;
    $("[data-prof-ok]").textContent = ""; $("[data-prof-err]").textContent = "";
  }
  $("[data-prof-company]").addEventListener("change", paintProfile);
  $("[data-prof-save]").addEventListener("click", async (e) => {
    const err = $("[data-prof-err]"), ok = $("[data-prof-ok]"); err.textContent = ""; ok.textContent = "";
    const company = $("[data-prof-company]").value;
    e.target.disabled = true;
    const r = await api("/api/admin/profile", { company, badges: readBadges("profile"), logo: state.logo, scamadviser: window.cpSA.read($("[data-prof-sa]")) }).catch(() => ({ ok: false, error: "Network error." }));
    e.target.disabled = false;
    if (!r.ok) { err.textContent = r.error || "Could not save."; if (r.field) { const el = $(`[data-prof-sa] [name="${r.field}"]`); if (el) el.focus(); } return; }
    const c = P.companies.find((x) => x.id === company); Object.assign(c, r.profile);
    ok.textContent = "Saved. The public page updates within a minute.";
  });

  /* ---------- reply as business (drawer) ---------- */
  function openReply(o) {
    const body = $("[data-drawer-body]"); body.replaceChildren();
    const h = document.createElement("h3"); h.id = "cp-dr-h"; h.textContent = o.title;
    const f = document.createElement("form"); f.className = "cp-form cp-reply-form"; f.noValidate = true;
    const r = o.reply || {};
    const today = new Date().toISOString().slice(0, 10);
    f.innerHTML = `<label class="cp-span">Reply text<textarea name="text" rows="7" maxlength="2000" required></textarea></label>
      <label>Reply date<input name="date" type="date" required></label>
      <label>Shown as <i>business name</i><input name="name" maxlength="80"></label>
      <label>Status<select name="status"><option value="published">Published</option><option value="hidden">Hidden</option></select></label>
      <div class="cp-span"><span class="cp-lbl">Logo <i>defaults to the business logo</i></span><div class="cp-thumbs" data-reply-logo></div><label class="cp-btn cp-file">Upload logo<input type="file" accept="image/jpeg,image/png,image/webp" hidden data-reply-logo-in></label></div>
      <div class="cp-span cp-actions"><button class="cp-btn ok" type="submit">Save reply</button><button class="cp-btn no" type="button" data-reply-del>Delete reply</button><span class="cp-err" data-reply-err role="alert"></span></div>`;
    f.text.value = r.text || ""; f.date.value = r.date || today; f.date.max = today; if (o.minDate) f.date.min = o.minDate;
    f.name.value = r.name || ""; f.name.placeholder = o.defName || ""; f.status.value = r.status || "published";
    let logo = r.logo || null;
    const paintLogo = () => {
      const box = $("[data-reply-logo]", f); box.replaceChildren();
      const id = logo || o.defLogo; if (!id || !IMG_ID.test(id)) return;
      const d = document.createElement("div"); d.className = "cp-thumb"; const img = document.createElement("img"); img.src = "/media/" + id; img.alt = ""; d.append(img);
      if (logo) { const x = document.createElement("button"); x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Use the business logo"); x.addEventListener("click", () => { logo = null; paintLogo(); }); d.append(x); }
      box.append(d);
    };
    paintLogo();
    const err = $("[data-reply-err]", f);
    $("[data-reply-logo-in]", f).addEventListener("change", async (e) => { const file = e.target.files[0]; e.target.value = ""; if (!file) return; err.textContent = ""; try { logo = await upload(file, 480); paintLogo(); } catch (x) { if (x.message !== "401") err.textContent = x.message; } });
    $("[data-reply-del]", f).hidden = !o.reply;
    $("[data-reply-del]", f).addEventListener("click", async () => { if (!confirm("Delete this reply?")) return; const d = await o.save(null); if (!d.ok) { err.textContent = d.error || "Could not delete."; return; } $("[data-drawer]").hidden = true; o.done(); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); err.textContent = "";
      const d = await o.save({ text: f.text.value, date: f.date.value, name: f.name.value, logo, status: f.status.value }).catch(() => ({ ok: false, error: "Network error." }));
      if (!d.ok) { err.textContent = d.error || "Could not save."; return; }
      $("[data-drawer]").hidden = true; o.done();
    });
    body.append(h, f);
    $("[data-drawer]").hidden = false; f.text.focus();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-reply-rev]"); if (!b || !window.cpReviewByKey) return;
    const rv = window.cpReviewByKey(b.dataset.replyRev); if (!rv) return;
    const company = String(rv.company || ""), nm = rv.companyName || label(company.replace(/^new:/, ""));
    const prof = P && P.companies.find((x) => x.id === company);
    openReply({ title: `Reply as ${nm} to ${rv.author || "this review"}`, reply: rv.reply, defName: nm, defLogo: prof && prof.logo, minDate: rv.date,
      save: (reply) => api("/api/admin/review-reply", { key: rv.key, reply }), done: () => window.cpReload && window.cpReload() });
  });
})();
