/* Developers docs: language tabs and copy buttons. */
(() => {
  document.querySelectorAll("[data-dv-tabs]").forEach((box) => {
    const tabs = [...box.querySelectorAll("[role=tab]")];
    const show = (k) => {
      tabs.forEach((t) => { const on = t.dataset.tab === k; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
      box.querySelectorAll("[data-pane]").forEach((p) => { p.hidden = p.dataset.pane !== k; });
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => {
        // Keep every code box on the same language when one changes.
        document.querySelectorAll(`[data-dv-tabs] [role=tab][data-tab="${t.dataset.tab}"]`).forEach((o) => o.closest("[data-dv-tabs]").__show?.(t.dataset.tab));
        show(t.dataset.tab);
      });
      t.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
        e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click();
      });
    });
    box.__show = show;
  });
  document.querySelectorAll("[data-copy]").forEach((b) => {
    b.addEventListener("click", async () => {
      const box = b.closest(".dv-code, .dv-resp");
      const pane = [...box.querySelectorAll(".dv-pane")].find((p) => !p.hidden);
      const txt = pane ? pane.innerText : "";
      try { await navigator.clipboard.writeText(txt); } catch (e) {
        const ta = document.createElement("textarea"); ta.value = txt; document.body.append(ta); ta.select(); try { document.execCommand("copy"); } catch (x) {} ta.remove();
      }
      b.textContent = "Copied"; b.classList.add("is-done");
      setTimeout(() => { b.textContent = "Copy"; b.classList.remove("is-done"); }, 1600);
    });
  });
  // Highlight the current section in the sidebar.
  const links = [...document.querySelectorAll(".dv-side a[href*='#']")];
  if (links.length && "IntersectionObserver" in window) {
    const map = new Map(links.map((a) => [a.getAttribute("href").split("#")[1], a]));
    const io = new IntersectionObserver((es) => {
      es.forEach((en) => { if (en.isIntersecting) { links.forEach((a) => a.classList.remove("is-on")); const a = map.get(en.target.id); if (a) a.classList.add("is-on"); } });
    }, { rootMargin: "-20% 0px -70% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
})();
