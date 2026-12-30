/* Report gate: members get the full report from /api/report/ifr2027; everyone else sees placeholders. */
(() => {
  const gate = document.querySelector("[data-rpt-gate]");
  if (!gate) return;
  const id = document.querySelector("[data-report]").dataset.report;
  let done = false;
  async function unlock() {
    if (done) return;
    try {
      const r = await fetch("/api/report/" + id, { credentials: "same-origin" });
      if (!r.ok) return;
      const d = await r.json();
      if (!d.ok || !d.html) return;
      const g = gate.querySelector("[data-rpt-gated]");
      g.innerHTML = d.html; g.removeAttribute("aria-hidden");
      gate.classList.add("is-open");
      const cta = gate.querySelector("[data-rpt-cta]"); if (cta) cta.remove();
      done = true;
    } catch (e) {}
  }
  const openAuth = (tab) => { if (window.TRAuth) window.TRAuth.open({ flow: "auth", tab, after: unlock }); };
  gate.querySelector("[data-rpt-signup]").addEventListener("click", () => openAuth("signup"));
  gate.querySelector("[data-rpt-login]").addEventListener("click", () => openAuth("login"));
  window.addEventListener("tr:auth", unlock);
  fetch("/api/me", { credentials: "same-origin" }).then((r) => r.json()).then((d) => { if (d && d.user) unlock(); }).catch(() => {});
})();
