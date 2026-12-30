/* Home page promo card for the Identity Fraud Report 2027. Shows once per visitor, after a short delay. */
(() => {
  const KEY = "tr_promo_ifr2027";
  try { if (localStorage.getItem(KEY)) return; } catch (e) { return; }
  const URL_ = "reports/identity-fraud-report-2027";
  const remember = (v) => { try { localStorage.setItem(KEY, v + ":" + Date.now()); } catch (e) {} };
  function show() {
    const h = document.documentElement.classList;
    if (document.querySelector(".am.is-open") || h.contains("show--consent") || h.contains("show--preferences")) { setTimeout(show, 4000); return; }
    const card = document.createElement("aside");
    card.className = "promo";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-labelledby", "promo-title");
    card.setAttribute("aria-describedby", "promo-text");
    card.innerHTML = `<div class="promo-art"><img src="https://media.trustreviews.io/static/assets/img/ifr2027-promo-v2.webp?v=f3a3769123" srcset="https://media.trustreviews.io/static/assets/img/ifr2027-promo-v2.webp?v=f3a3769123 280w, https://media.trustreviews.io/static/assets/img/ifr2027-promo-v2@2x.webp?v=3b93e4eb29 558w" sizes="(max-width: 600px) 30vw, 137px" alt="" width="280" height="346" decoding="async"></div>
      <div class="promo-body">
        <button type="button" class="promo-x" aria-label="Close"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
        <p class="promo-title" id="promo-title">The Identity Fraud Report 2027 is here!</p>
        <p class="promo-text" id="promo-text">See how synthetic and stolen identities slip past onboarding, and what that costs businesses.</p>
        <a class="promo-btn" href="${URL_}">Get the report</a>
      </div>`;
    document.body.append(card);
    requestAnimationFrame(() => card.classList.add("is-in"));
    const close = () => { remember("closed"); card.classList.remove("is-in"); setTimeout(() => card.remove(), 300); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    card.querySelector(".promo-x").addEventListener("click", close);
    card.querySelector(".promo-btn").addEventListener("click", () => remember("opened"));
    document.addEventListener("keydown", onKey);
  }
  setTimeout(show, 4000);
})();
