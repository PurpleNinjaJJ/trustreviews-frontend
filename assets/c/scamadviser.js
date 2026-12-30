/* Admin: ScamAdviser figures fieldset, shared by the Businesses form and the Business badges tab.
   cpSA.html() → markup, cpSA.fill(root, sa), cpSA.read(root) → object for the API (source: "manual"). */
(() => {
  const today = () => new Date().toISOString().slice(0, 10);
  const yrs = (d) => { if (!d) return ""; const a = new Date(d + "T00:00:00Z"), n = new Date(); if (isNaN(a)) return ""; let y = n.getUTCFullYear() - a.getUTCFullYear(); if (n.getUTCMonth() < a.getUTCMonth() || (n.getUTCMonth() === a.getUTCMonth() && n.getUTCDate() < a.getUTCDate())) y--; return y < 1 ? "less than a year" : `${y} year${y === 1 ? "" : "s"}`; };
  const html = () => `<fieldset class="cp-sa cp-span" data-sa><legend>ScamAdviser <i>optional, entered by hand for now</i></legend>
    <div class="cp-sa-grid">
      <label>Trust score <i>0 to 100</i><input name="sa_trust_score" type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="e.g. 87"></label>
      <label>Site online since<input name="sa_online_since" type="date" max="${today()}"><i class="cp-sa-calc" data-sa-calc="online_since"></i></label>
      <label>Domain registered<input name="sa_domain_registered" type="date" max="${today()}"><i class="cp-sa-calc" data-sa-calc="domain_registered"></i></label>
      <label>SSL certificate<select name="sa_ssl_valid"><option value="">Not set</option><option value="yes">Valid</option><option value="no">Not valid</option></select></label>
      <label>Country<input name="sa_country" maxlength="60" placeholder="e.g. United Kingdom"></label>
      <label>Hosting<input name="sa_hosting" maxlength="80" placeholder="e.g. Cloudflare"></label>
      <label>Last checked<input name="sa_last_checked" type="date" max="${today()}"></label>
      <label class="cp-span">ScamAdviser report link <i>https://www.scamadviser.com/…</i><input name="sa_report_url" type="url" maxlength="300" placeholder="https://www.scamadviser.com/check-website/example.com" spellcheck="false" autocapitalize="off"></label>
      <label class="cp-span">Notes <i>optional, up to 500 characters</i><textarea name="sa_notes" rows="2" maxlength="500"></textarea></label>
    </div>
    <p class="cp-muted cp-sa-hint">Leave everything empty to hide the ScamAdviser section on the public page.</p></fieldset>`;
  const q = (root, n) => root.querySelector(`[name="sa_${n}"]`);
  function calc(root) {
    root.querySelectorAll("[data-sa-calc]").forEach((el) => { const v = q(root, el.dataset.saCalc).value; el.textContent = v ? (el.dataset.saCalc === "online_since" ? `Online for ${yrs(v)}` : `Domain age ${yrs(v)}`) : ""; });
  }
  function fill(root, sa) {
    sa = sa || {};
    q(root, "trust_score").value = sa.trust_score ?? "";
    ["online_since", "domain_registered", "last_checked", "country", "hosting", "report_url", "notes"].forEach((k) => { q(root, k).value = sa[k] || ""; });
    q(root, "ssl_valid").value = sa.ssl_valid === true ? "yes" : sa.ssl_valid === false ? "no" : "";
    if (!root.dataset.saBound) { root.dataset.saBound = "1"; root.addEventListener("input", () => calc(root)); }
    calc(root);
  }
  function read(root) {
    const v = (k) => q(root, k).value.trim();
    return { source: "manual", trust_score: v("trust_score") === "" ? null : Number(v("trust_score")), online_since: v("online_since") || null, domain_registered: v("domain_registered") || null,
      ssl_valid: v("ssl_valid") === "yes" ? true : v("ssl_valid") === "no" ? false : null, country: v("country"), hosting: v("hosting"), last_checked: v("last_checked") || null,
      report_url: v("report_url") || null, notes: q(root, "notes").value.trim() };
  }
  window.cpSA = { html, fill, read };
})();
