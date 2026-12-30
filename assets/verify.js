/* Verify-event page: TrustEvent tooltip and the login-gated "Report a problem" form. */
(() => {
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Tooltip: hover, focus or tap.
  const info = document.querySelector("[data-vf-info]");
  if (info) {
    const wrap = info.parentElement;
    const set = (on) => { wrap.classList.toggle("is-open", on); info.setAttribute("aria-expanded", String(on)); };
    let wasOpen = false;
    info.addEventListener("pointerdown", () => { wasOpen = wrap.classList.contains("is-open") && document.activeElement === info; });
    info.addEventListener("click", (e) => { e.stopPropagation(); set(e.detail === 0 ? !wrap.classList.contains("is-open") : !wasOpen); });
    wrap.addEventListener("mouseenter", () => set(true));
    wrap.addEventListener("mouseleave", () => { if (document.activeElement !== info) set(false); });
    info.addEventListener("focus", () => set(true));
    info.addEventListener("blur", () => set(false));
    document.addEventListener("click", () => set(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && wrap.classList.contains("is-open")) set(false); });
  }

  const btn = document.querySelector("[data-report-event]");
  if (!btn) return;
  const eventId = btn.dataset.reportEvent;
  let root = null, tsId = null, tsToken = null, ts = null, returnFocus = null;
  const REASONS = [["not-real", "This event didn’t happen"], ["not-me", "This is about me and I didn’t agree to be shown"], ["no-consent", "My photo or name is used without consent"],
    ["wrong-details", "The details are wrong"], ["offensive", "It contains something offensive"], ["other", "Something else"]];

  function build() {
    root = document.createElement("div");
    root.className = "rp"; root.hidden = true;
    root.innerHTML = `<div class="rp-backdrop" data-rp-close></div>
      <div class="rp-dialog" role="dialog" aria-modal="true" aria-labelledby="rp-title">
        <button type="button" class="rp-x" aria-label="Close" data-rp-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
        <form class="rp-form" novalidate>
          <p class="rp-eyebrow">Event ${esc(eventId)}</p>
          <h2 id="rp-title">Report a problem with this event</h2>
          <div class="sp-field"><label for="rp-reason">Reason</label><select id="rp-reason" class="field" name="reason"><option value="">Choose a reason</option>${REASONS.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select><p class="sp-err" data-err="reason"></p></div>
          <div class="sp-field"><label for="rp-details">Details</label><textarea id="rp-details" class="field" name="details" rows="5" maxlength="2000" placeholder="What’s wrong with this event?"></textarea><p class="sp-err" data-err="details"></p></div>
          <div class="ts-slot" data-rp-ts></div>
          <p class="form-err" data-rp-err role="alert"></p>
          <button class="btn" type="submit">Send report</button>
        </form>
        <div class="rp-done" data-rp-done tabindex="-1" hidden>
          <span class="sp-success-ico" aria-hidden="true"></span>
          <h2>Thanks, your report is in.</h2>
          <p>Reference <strong data-rp-ticket></strong>. Our team reviews every report and may hide the event while we check it.</p>
          <button type="button" class="btn btn-ghost" data-rp-close>Close</button>
        </div>
      </div>`;
    document.body.append(root);
    root.addEventListener("click", (e) => { if (e.target.closest("[data-rp-close]")) close(); });
    root.querySelector(".rp-form").addEventListener("submit", submit);
    root.addEventListener("input", (e) => { const p = root.querySelector(`[data-err="${e.target.name}"]`); if (p) p.textContent = ""; });
  }
  function renderTs() {
    if (!window.trTurnstileLoad) return Promise.reject(new Error("no-ts"));
    return window.trTurnstileLoad().then(({ ts: t, sitekey }) => {
      ts = t; const slot = root.querySelector("[data-rp-ts]"); slot.innerHTML = ""; const box = document.createElement("div"); slot.append(box);
      tsToken = null;
      tsId = ts.render(box, { sitekey, theme: "light", size: "flexible", appearance: "always", callback: (tok) => { tsToken = tok; }, "expired-callback": () => { tsToken = null; } });
    });
  }
  async function submit(e) {
    e.preventDefault();
    const f = e.target, err = root.querySelector("[data-rp-err]"), sb = f.querySelector("[type=submit]");
    err.textContent = ""; root.querySelectorAll("[data-err]").forEach((p) => { p.textContent = ""; });
    const reason = f.reason.value, details = f.details.value.trim();
    let bad = false;
    if (!reason) { root.querySelector('[data-err="reason"]').textContent = "Choose a reason."; bad = true; }
    if (details.length < 10) { root.querySelector('[data-err="details"]').textContent = "Tell us a bit more (at least 10 characters)."; bad = true; }
    if (bad) return;
    if (!tsToken) { err.textContent = "Please complete the security check, then send again."; return; }
    sb.disabled = true;
    try {
      const r = await fetch("/api/reports", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ eventId, reason, details, turnstile: tsToken }) });
      const d = await r.json().catch(() => ({}));
      if (ts && tsId != null) try { ts.reset(tsId); } catch (x) {} tsToken = null;
      if (r.status === 401) { close(true); askLogin(); return; }
      if (!d.ok) { const p = d.field && root.querySelector(`[data-err="${d.field}"]`); if (p) p.textContent = d.error; else err.textContent = d.error || "Something went wrong. Please try again."; return; }
      root.querySelector("[data-rp-ticket]").textContent = d.ticket;
      f.hidden = true; const done = root.querySelector("[data-rp-done]"); done.hidden = false; done.focus();
    } catch (x) { err.textContent = "We couldn’t reach the server. Check your connection and try again."; }
    finally { sb.disabled = false; }
  }
  function focusables() { return [...root.querySelectorAll("button, select, textarea, input, [href], iframe")].filter((x) => !x.disabled && x.offsetParent !== null); }
  document.addEventListener("keydown", (e) => {
    if (!root || root.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if (e.key === "Tab") { const f = focusables(); if (!f.length) return; const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  }, true);
  function openReport() {
    if (!root) build();
    const f = root.querySelector(".rp-form"); f.reset(); f.hidden = false; root.querySelector("[data-rp-done]").hidden = true; root.querySelector("[data-rp-err]").textContent = "";
    root.hidden = false; document.documentElement.classList.add("am-locked");
    renderTs().catch(() => { root.querySelector("[data-rp-err]").textContent = "The security check didn’t load. Please refresh and try again."; });
    setTimeout(() => root.querySelector("#rp-reason").focus(), 30);
  }
  function close(silent) {
    if (!root || root.hidden) return;
    root.hidden = true; document.documentElement.classList.remove("am-locked");
    if (!silent && returnFocus) returnFocus.focus();
  }
  function askLogin() {
    if (window.TRAuth) window.TRAuth.open({ flow: "auth", tab: "login", returnFocus: btn, note: "Log in to report a problem with this event", after: openReport });
  }
  btn.addEventListener("click", async () => {
    returnFocus = btn;
    let ok = false;
    try { const r = await fetch("/api/me", { credentials: "same-origin" }); ok = r.ok && !!((await r.json()).user); } catch (e) {}
    if (ok) openReport(); else askLogin();
  });
})();
