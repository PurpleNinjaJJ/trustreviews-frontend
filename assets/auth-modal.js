const AM_COUNTRIES=[["AF", "Afghanistan"], ["AX", "Åland Islands"], ["AL", "Albania"], ["DZ", "Algeria"], ["AS", "American Samoa"], ["AD", "Andorra"], ["AO", "Angola"], ["AI", "Anguilla"], ["AQ", "Antarctica"], ["AG", "Antigua & Barbuda"], ["AR", "Argentina"], ["AM", "Armenia"], ["AW", "Aruba"], ["AU", "Australia"], ["AT", "Austria"], ["AZ", "Azerbaijan"], ["BS", "Bahamas"], ["BH", "Bahrain"], ["BD", "Bangladesh"], ["BB", "Barbados"], ["BY", "Belarus"], ["BE", "Belgium"], ["BZ", "Belize"], ["BJ", "Benin"], ["DY", "Benin"], ["BM", "Bermuda"], ["BT", "Bhutan"], ["BO", "Bolivia"], ["BA", "Bosnia & Herzegovina"], ["BW", "Botswana"], ["BV", "Bouvet Island"], ["BR", "Brazil"], ["IO", "British Indian Ocean Territory"], ["VG", "British Virgin Islands"], ["BN", "Brunei"], ["BG", "Bulgaria"], ["BF", "Burkina Faso"], ["HV", "Burkina Faso"], ["BI", "Burundi"], ["KH", "Cambodia"], ["CM", "Cameroon"], ["CA", "Canada"], ["CV", "Cape Verde"], ["BQ", "Caribbean Netherlands"], ["KY", "Cayman Islands"], ["CF", "Central African Republic"], ["TD", "Chad"], ["CL", "Chile"], ["CN", "China"], ["CX", "Christmas Island"], ["CC", "Cocos (Keeling) Islands"], ["CO", "Colombia"], ["KM", "Comoros"], ["CG", "Congo - Brazzaville"], ["CD", "Congo - Kinshasa"], ["CK", "Cook Islands"], ["CR", "Costa Rica"], ["CI", "Côte d’Ivoire"], ["HR", "Croatia"], ["CU", "Cuba"], ["CW", "Curaçao"], ["CY", "Cyprus"], ["CZ", "Czechia"], ["DK", "Denmark"], ["DJ", "Djibouti"], ["DM", "Dominica"], ["DO", "Dominican Republic"], ["EC", "Ecuador"], ["EG", "Egypt"], ["SV", "El Salvador"], ["GQ", "Equatorial Guinea"], ["ER", "Eritrea"], ["EE", "Estonia"], ["SZ", "Eswatini"], ["ET", "Ethiopia"], ["FK", "Falkland Islands"], ["FO", "Faroe Islands"], ["FJ", "Fiji"], ["FI", "Finland"], ["FR", "France"], ["GF", "French Guiana"], ["PF", "French Polynesia"], ["TF", "French Southern Territories"], ["GA", "Gabon"], ["GM", "Gambia"], ["GE", "Georgia"], ["DE", "Germany"], ["GH", "Ghana"], ["GI", "Gibraltar"], ["GR", "Greece"], ["GL", "Greenland"], ["GD", "Grenada"], ["GP", "Guadeloupe"], ["GU", "Guam"], ["GT", "Guatemala"], ["GG", "Guernsey"], ["GN", "Guinea"], ["GW", "Guinea-Bissau"], ["GY", "Guyana"], ["HT", "Haiti"], ["HM", "Heard & McDonald Islands"], ["HN", "Honduras"], ["HK", "Hong Kong SAR China"], ["HU", "Hungary"], ["IS", "Iceland"], ["IN", "India"], ["ID", "Indonesia"], ["IR", "Iran"], ["IQ", "Iraq"], ["IE", "Ireland"], ["IM", "Isle of Man"], ["IL", "Israel"], ["IT", "Italy"], ["JM", "Jamaica"], ["JP", "Japan"], ["JE", "Jersey"], ["JO", "Jordan"], ["KZ", "Kazakhstan"], ["KE", "Kenya"], ["KI", "Kiribati"], ["KW", "Kuwait"], ["KG", "Kyrgyzstan"], ["LA", "Laos"], ["LV", "Latvia"], ["LB", "Lebanon"], ["LS", "Lesotho"], ["LR", "Liberia"], ["LY", "Libya"], ["LI", "Liechtenstein"], ["LT", "Lithuania"], ["LU", "Luxembourg"], ["MO", "Macao SAR China"], ["MG", "Madagascar"], ["MW", "Malawi"], ["MY", "Malaysia"], ["MV", "Maldives"], ["ML", "Mali"], ["MT", "Malta"], ["MH", "Marshall Islands"], ["MQ", "Martinique"], ["MR", "Mauritania"], ["MU", "Mauritius"], ["YT", "Mayotte"], ["MX", "Mexico"], ["FM", "Micronesia"], ["MD", "Moldova"], ["MC", "Monaco"], ["MN", "Mongolia"], ["ME", "Montenegro"], ["MS", "Montserrat"], ["MA", "Morocco"], ["MZ", "Mozambique"], ["MM", "Myanmar (Burma)"], ["NA", "Namibia"], ["NR", "Nauru"], ["NP", "Nepal"], ["NL", "Netherlands"], ["NC", "New Caledonia"], ["NZ", "New Zealand"], ["NI", "Nicaragua"], ["NE", "Niger"], ["NG", "Nigeria"], ["NU", "Niue"], ["NF", "Norfolk Island"], ["KP", "North Korea"], ["MK", "North Macedonia"], ["MP", "Northern Mariana Islands"], ["NO", "Norway"], ["OM", "Oman"], ["PK", "Pakistan"], ["PW", "Palau"], ["PS", "Palestinian Territories"], ["PA", "Panama"], ["PG", "Papua New Guinea"], ["PY", "Paraguay"], ["PE", "Peru"], ["PH", "Philippines"], ["PN", "Pitcairn Islands"], ["PL", "Poland"], ["PT", "Portugal"], ["PR", "Puerto Rico"], ["QA", "Qatar"], ["RE", "Réunion"], ["RO", "Romania"], ["RU", "Russia"], ["RW", "Rwanda"], ["WS", "Samoa"], ["SM", "San Marino"], ["ST", "São Tomé & Príncipe"], ["SA", "Saudi Arabia"], ["SN", "Senegal"], ["RS", "Serbia"], ["SC", "Seychelles"], ["SL", "Sierra Leone"], ["SG", "Singapore"], ["SX", "Sint Maarten"], ["SK", "Slovakia"], ["SI", "Slovenia"], ["SB", "Solomon Islands"], ["SO", "Somalia"], ["ZA", "South Africa"], ["GS", "South Georgia & South Sandwich Islands"], ["KR", "South Korea"], ["SS", "South Sudan"], ["ES", "Spain"], ["LK", "Sri Lanka"], ["BL", "St. Barthélemy"], ["SH", "St. Helena"], ["KN", "St. Kitts & Nevis"], ["LC", "St. Lucia"], ["MF", "St. Martin"], ["PM", "St. Pierre & Miquelon"], ["VC", "St. Vincent & Grenadines"], ["SD", "Sudan"], ["SR", "Suriname"], ["SJ", "Svalbard & Jan Mayen"], ["SE", "Sweden"], ["CH", "Switzerland"], ["SY", "Syria"], ["TW", "Taiwan"], ["TJ", "Tajikistan"], ["TZ", "Tanzania"], ["TH", "Thailand"], ["TL", "Timor-Leste"], ["TG", "Togo"], ["TK", "Tokelau"], ["TO", "Tonga"], ["TT", "Trinidad & Tobago"], ["TN", "Tunisia"], ["TR", "Türkiye"], ["TM", "Turkmenistan"], ["TC", "Turks & Caicos Islands"], ["TV", "Tuvalu"], ["UM", "U.S. Outlying Islands"], ["VI", "U.S. Virgin Islands"], ["UG", "Uganda"], ["UA", "Ukraine"], ["AE", "United Arab Emirates"], ["GB", "United Kingdom"], ["US", "United States"], ["UY", "Uruguay"], ["UZ", "Uzbekistan"], ["NH", "Vanuatu"], ["VU", "Vanuatu"], ["VA", "Vatican City"], ["VE", "Venezuela"], ["VD", "Vietnam"], ["VN", "Vietnam"], ["WF", "Wallis & Futuna"], ["EH", "Western Sahara"], ["YD", "Yemen"], ["YE", "Yemen"], ["ZM", "Zambia"], ["RH", "Zimbabwe"], ["ZW", "Zimbabwe"]];
/* TrustReviews v2: auth + review modal, FAQ accordion, scroll reveal. Backend: Pages worker /api/* */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js-rv");

  /* ---------- scroll reveal ---------- */
  const rvEls = document.querySelectorAll(".rv");
  if (reduce || !("IntersectionObserver" in window)) rvEls.forEach((el) => el.classList.add("is-in"));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    rvEls.forEach((el) => io.observe(el));
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll("[data-faq]").forEach((item) => {
    const btn = item.querySelector("button");
    const panel = item.querySelector(".faq-a");
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      item.classList.toggle("is-open", open);
      if (reduce) { panel.hidden = !open; panel.style.height = ""; return; }
      if (open) {
        panel.hidden = false;
        const h = panel.scrollHeight;
        panel.style.height = "0px";
        requestAnimationFrame(() => { panel.style.height = h + "px"; });
        panel.addEventListener("transitionend", function done() { panel.style.height = ""; panel.removeEventListener("transitionend", done); });
      } else {
        panel.style.height = panel.scrollHeight + "px";
        requestAnimationFrame(() => { panel.style.height = "0px"; });
        panel.addEventListener("transitionend", function done() { panel.hidden = true; panel.style.height = ""; panel.removeEventListener("transitionend", done); });
      }
    });
  });

  /* ---------- helpers ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  async function api(path, body) {
    const opts = body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin" } : { credentials: "same-origin" };
    let res, data = {};
    try { res = await fetch(path, opts); data = await res.json().catch(() => ({})); }
    catch { return { ok: false, error: "We couldn't reach the server. Check your connection and try again." }; }
    if (!res.ok && !data.error) data.error = "Something went wrong. Please try again.";
    return { status: res.status, ...data };
  }

  let me = null;
  let config = null;
  const ready = Promise.all([
    api("/api/me").then((d) => { me = d && d.user ? d.user : null; if (me) try { memberEmail = me.email; } catch (e) {} }),
    api("/api/config").then((d) => { config = d && d.turnstileSitekey ? d : null; })
  ]);

  /* ---------- Turnstile ---------- */
  let tsLoading = null;
  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (tsLoading) return tsLoading;
    tsLoading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true; s.defer = true;
      s.onload = () => { const t = setInterval(() => { if (window.turnstile) { clearInterval(t); resolve(window.turnstile); } }, 30); };
      s.onerror = () => { tsLoading = null; reject(new Error("turnstile")); };
      document.head.append(s);
    });
    return tsLoading;
  }
  // Runs a Turnstile challenge inside `slot` and resolves with a token.
  async function challenge(slot, opts) {
    await ready;
    if (!config) throw new Error("config");
    const ts = await loadTurnstile();
    slot.innerHTML = "";
    const box = document.createElement("div");
    slot.append(box);
    return new Promise((resolve, reject) => {
      ts.render(box, {
        sitekey: config.turnstileSitekey,
        theme: "light",
        appearance: (opts && opts.appearance) || "always",
        size: "flexible",
        callback: (token) => resolve(token),
        "error-callback": () => reject(new Error("turnstile-error")),
        "expired-callback": () => reject(new Error("turnstile-expired"))
      });
    });
  }

  // Shared with the support contact form and the walkthrough form.
  window.trTurnstile = (slot, opts) => challenge(slot, opts);
  window.trTurnstileLoad = () => ready.then(() => { if (!config) throw new Error("config"); return loadTurnstile().then((ts) => ({ ts, sitekey: config.turnstileSitekey })); });

  /* ---------- icons ---------- */
  const ICON = {
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>',
    google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8.1l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.9 2.6-2.7 4.6-5 6l6.3 5.3C39.2 37.4 44 32 44 24c0-1.2-.1-2.3-.4-3.5z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1877F2"/><path fill="#fff" d="M15.1 12.6l.4-2.7h-2.6V8.2c0-.7.4-1.5 1.5-1.5h1.2V4.4s-1.1-.2-2.1-.2c-2.2 0-3.6 1.3-3.6 3.7v2h-2.4v2.7h2.4V19c.5.1 1 .1 1.5.1s1 0 1.5-.1v-6.4z"/></svg>',
    apple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#111" d="M16.4 12.6c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.7-1.3-.1-2.6.8-3.3.8s-1.7-.8-2.9-.8c-1.5 0-2.8.9-3.6 2.2-1.5 2.7-.4 6.6 1.1 8.8.7 1.1 1.6 2.3 2.7 2.2 1.1 0 1.5-.7 2.8-.7s1.7.7 2.9.7 1.9-1.1 2.6-2.2c.8-1.2 1.1-2.3 1.2-2.4-.1 0-2.2-.8-2.2-3.5zM14.7 6.4c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.6.6-1.1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 21a8 8 0 0 1 16 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    biz: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9.5-8 11-4.5-1.5-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const PROVIDERS = [["google", "Google"], ["facebook", "Facebook"], ["apple", "Apple"]];
  const RATING_WORDS = ["", "Bad", "Poor", "Average", "Great", "Excellent"];

  /* ---------- markup ---------- */
  const socialRow = (mode) => `
    <div class="am-social" role="group" aria-label="${mode === "login" ? "Log in" : "Sign up"} with another account">
      ${PROVIDERS.map(([id, name]) => `<button type="button" class="am-soc" data-provider="${id}" data-mode="${mode}" aria-label="${mode === "login" ? "Log in" : "Sign up"} with ${name}">${ICON[id]}</button>`).join("")}
    </div>
    <div class="am-challenge" data-challenge="${mode}" hidden>
      <p class="am-challenge-title">${ICON.shield}<span>Quick security check</span></p>
      <div class="am-ts" data-ts></div>
    </div>
    <p class="am-notice" data-notice="${mode}" role="status" hidden></p>
    <div class="am-divider"><span>or continue with email</span></div>`;

  const pwBlock = `
    <div class="am-field">
      <label for="am-pw">Password</label>
      <div class="am-pw-wrap">
        <input id="am-pw" name="password" type="password" autocomplete="new-password" aria-describedby="am-pw-meter-label am-pw-rules">
        <button type="button" class="am-eye" data-eye aria-label="Show password" aria-pressed="false">${ICON.eye}</button>
      </div>
      <div class="am-meter" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      <p class="am-meter-label" id="am-pw-meter-label" aria-live="polite">Use 8+ characters with a mix of letters, numbers and symbols.</p>
      <ul class="am-rules" id="am-pw-rules">
        <li data-rule="length"><span class="am-tick">${ICON.check}</span>8+ characters</li>
        <li data-rule="case"><span class="am-tick">${ICON.check}</span>Upper and lowercase</li>
        <li data-rule="number"><span class="am-tick">${ICON.check}</span>A number</li>
        <li data-rule="symbol"><span class="am-tick">${ICON.check}</span>A symbol</li>
      </ul>
      <p class="am-err" data-err="password"></p>
    </div>`;

  const field = (id, label, attrs, hint) => `
    <div class="am-field">
      <label for="am-${id}">${label}${hint ? ` <span class="am-opt">${hint}</span>` : ""}</label>
      <input id="am-${id}" name="${id}" ${attrs}>
      <p class="am-err" data-err="${id}"></p>
    </div>`;

  function build() {
    const root = document.createElement("div");
    root.className = "am";
    root.hidden = true;
    root.innerHTML = `
      <div class="am-overlay" data-am-close></div>
      <div class="am-dialog" role="dialog" aria-modal="true" aria-labelledby="am-heading" tabindex="-1">
        <header class="am-head">
          <div class="am-head-row">
            <div>
              <p class="am-eyebrow" data-eyebrow>Add a review</p>
              <h2 id="am-heading" data-title>Share your experience</h2>
            </div>
            <button type="button" class="am-close" data-am-close aria-label="Close">${ICON.close}</button>
          </div>
          <ol class="am-steps" data-steps aria-label="Progress">
            <li data-step-pip="review"><span class="am-pip">1</span><span class="am-pip-label">Review</span></li>
            <li data-step-pip="account"><span class="am-pip">2</span><span class="am-pip-label">Account</span></li>
            <li data-step-pip="business" hidden><span class="am-pip">3</span><span class="am-pip-label">Business</span></li>
          </ol>
        </header>
        <div class="am-body" data-body>
          <form class="am-pane" data-pane="review" novalidate>
            <div class="am-field">
              <span class="am-label" id="am-rating-label">Your rating</span>
              <div class="am-stars" role="radiogroup" aria-labelledby="am-rating-label">
                ${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="false" aria-label="${n} star${n > 1 ? "s" : ""}, ${RATING_WORDS[n]}" data-star="${n}" tabindex="${n === 1 ? 0 : -1}">${ICON.star}</button>`).join("")}
                <span class="am-star-word" data-star-word aria-hidden="true">Select a rating</span>
              </div>
              <p class="am-err" data-err="rating"></p>
            </div>
            ${field("title", "Title", 'type="text" maxlength="120" autocomplete="off" placeholder="Sum it up in a line"')}
            ${field("date", "Date of experience", 'type="date"')}
            <div class="am-field">
              <label for="am-body">Your review</label>
              <textarea id="am-body" name="body" rows="5" maxlength="4000" placeholder="What happened? What went well, and what didn’t?" aria-describedby="am-count"></textarea>
              <div class="am-count-row"><span class="am-hint">Minimum 20 characters</span><span class="am-count" id="am-count" data-count>0 / 20</span></div>
              <p class="am-err" data-err="body"></p>
            </div>
            <div class="am-ts-inline" data-ts-inline="review"></div>
          </form>

          <div class="am-pane" data-pane="account" hidden>
            <p class="am-auth-note" data-auth-note hidden></p>
            <div class="am-seg" role="tablist" aria-label="Account">
              <button type="button" role="tab" id="am-tab-signup" aria-controls="am-form-signup" aria-selected="true" data-tab="signup">Sign up</button>
              <button type="button" role="tab" id="am-tab-login" aria-controls="am-form-login" aria-selected="false" data-tab="login" tabindex="-1">Log in</button>
              <span class="am-seg-ind" aria-hidden="true"></span>
            </div>

            <form id="am-form-signup" class="am-form" data-form="signup" role="tabpanel" aria-labelledby="am-tab-signup" novalidate>
              <fieldset class="am-types">
                <legend class="am-label">I’m signing up as</legend>
                <label class="am-type"><input type="radio" name="accountType" value="customer" checked><span class="am-type-card"><span class="am-type-ico">${ICON.user}</span><span><strong>Customer</strong><small>Write and read checked reviews</small></span><span class="am-type-check">${ICON.check}</span></span></label>
                <label class="am-type"><input type="radio" name="accountType" value="business"><span class="am-type-card"><span class="am-type-ico">${ICON.biz}</span><span><strong>Business</strong><small>Claim a profile and invite customers</small></span><span class="am-type-check">${ICON.check}</span></span></label>
              </fieldset>
              ${socialRow("signup")}
              <div class="am-two">
                ${field("first", "First name", 'type="text" autocomplete="given-name" maxlength="60"')}
                ${field("last", "Last name", 'type="text" autocomplete="family-name" maxlength="60"')}
              </div>
              ${field("email", "Email", 'type="email" autocomplete="email" maxlength="254" inputmode="email"')}
              ${pwBlock}
              <div class="am-ts-inline" data-ts-inline="signup"></div>
              <p class="am-form-err" data-form-err="signup" role="alert"></p>
            </form>

            <form id="am-form-login" class="am-form" data-form="login" role="tabpanel" aria-labelledby="am-tab-login" novalidate hidden>
              ${socialRow("login")}
              ${field("lemail", "Email", 'type="email" autocomplete="username" maxlength="254" inputmode="email"')}
              <div class="am-field">
                <label for="am-lpassword">Password</label>
                <div class="am-pw-wrap"><input id="am-lpassword" name="lpassword" type="password" autocomplete="current-password"><button type="button" class="am-eye" data-eye aria-label="Show password" aria-pressed="false">${ICON.eye}</button></div>
                <p class="am-err" data-err="lpassword"></p>
              </div>
              <div class="am-ts-inline" data-ts-inline="login"></div>
              <p class="am-form-err" data-form-err="login" role="alert"></p>
            </form>
          </div>

          <form class="am-pane" data-pane="business" novalidate hidden>
            <p class="am-lede">Tell us about the business. We use this to match your profile and check it’s real.</p>
            ${field("businessName", "Business name", 'type="text" autocomplete="organization" maxlength="120"')}
            <div class="am-field am-combo" data-combo>
              <label for="am-country">Country of registration</label>
              <input id="am-country" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="am-country-list" autocomplete="off" placeholder="Start typing a country">
              <input type="hidden" name="businessCountry">
              <ul class="am-combo-list" id="am-country-list" role="listbox" hidden></ul>
              <p class="am-err" data-err="businessCountry"></p>
            </div>
            ${field("businessRegNumber", "Company registration number", 'type="text" maxlength="40" autocomplete="off"', "(optional)")}
            ${field("businessWebsite", "Business website", 'type="url" inputmode="url" maxlength="300" placeholder="https://yourbusiness.com" autocomplete="url"')}
            <div class="am-ts-inline" data-ts-inline="business"></div>
            <p class="am-form-err" data-form-err="business" role="alert"></p>
          </form>

          <div class="am-pane am-done" data-pane="done" hidden>
            <div class="am-done-ico" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="none"/><path d="M15 27l7 7 15-16" fill="none"/></svg></div>
            <h3 data-done-title>Thanks, your review is in.</h3>
            <p data-done-text>It stays off the page until the identity and fraud checks clear.</p>
          </div>
        </div>
        <footer class="am-foot">
          <button type="button" class="am-btn am-btn-ghost" data-back hidden>Back</button>
          <button type="button" class="am-btn am-btn-primary" data-primary><span data-primary-label>Continue</span>${ICON.arrow}</button>
        </footer>
      </div>`;
    document.body.append(root);
    return root;
  }

  /* ---------- state ---------- */
  let root = null;
  const st = { flow: "auth", step: "account", tab: "signup", rating: 0, returnFocus: null, after: null, busy: false };

  function el(sel) { return $(sel, root); }
  function setErr(name, msg) {
    const p = el(`[data-err="${name}"]`);
    const input = root.querySelector(`[name="${name}"]`) || (name === "businessCountry" ? el("#am-country") : null);
    if (p) p.textContent = msg || "";
    if (input && input.type !== "hidden") { input.classList.toggle("is-bad", !!msg); if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }
    if (name === "businessCountry") { el("#am-country").classList.toggle("is-bad", !!msg); }
  }
  function clearErrs(scope) { $$("[data-err]", scope || root).forEach((p) => setErr(p.dataset.err, "")); $$("[data-form-err]", scope || root).forEach((p) => p.textContent = ""); }
  const val = (name) => { const i = root.querySelector(`[name="${name}"]`); return i ? String(i.value || "").trim() : ""; };

  function pwChecks(v) { return { length: v.length >= 8, case: /[a-z]/.test(v) && /[A-Z]/.test(v), number: /\d/.test(v), symbol: /[^A-Za-z0-9]/.test(v) }; }
  function pwStrong(v) { const c = pwChecks(v); return c.length && c.case && c.number && c.symbol; }

  function isBusiness() { const r = root.querySelector('input[name="accountType"]:checked'); return r && r.value === "business"; }

  function render() {
    const s = st.step;
    $$("[data-pane]", root).forEach((p) => { const on = p.dataset.pane === s; p.hidden = !on; if (on) { p.classList.remove("am-enter"); void p.offsetWidth; p.classList.add("am-enter"); } });
    const steps = el("[data-steps]");
    const showSteps = st.flow === "review" || (st.step === "business") || (st.tab === "signup" && isBusiness() && s !== "done");
    steps.hidden = !showSteps || s === "done";
    const pips = { review: el('[data-step-pip="review"]'), account: el('[data-step-pip="account"]'), business: el('[data-step-pip="business"]') };
    pips.review.hidden = st.flow !== "review";
    pips.business.hidden = !(st.tab === "signup" && isBusiness());
    const order = ["review", "account", "business"].filter((k) => !pips[k].hidden);
    order.forEach((k, i) => { pips[k].querySelector(".am-pip").textContent = String(i + 1); const idx = order.indexOf(s); pips[k].classList.toggle("is-done", idx > i); pips[k].classList.toggle("is-current", k === s); if (k === s) pips[k].setAttribute("aria-current", "step"); else pips[k].removeAttribute("aria-current"); });

    const title = el("[data-title]"), eyebrow = el("[data-eyebrow]");
    const back = el("[data-back]"), primary = el("[data-primary]"), label = el("[data-primary-label]");
    primary.hidden = false;
    if (s === "review") { eyebrow.textContent = st.company && st.company.name ? `Reviewing ${st.company.name}` : "Add a review"; title.textContent = "Share your experience"; label.textContent = me ? "Post review" : "Continue"; back.hidden = true; }
    else if (s === "account") {
      eyebrow.textContent = st.flow === "review" ? "Almost there" : "TrustReviews account";
      title.textContent = st.tab === "login" ? "Welcome back" : "Create your account";
      label.textContent = st.tab === "login" ? (st.flow === "review" ? "Log in and post" : "Log in") : (isBusiness() ? "Continue" : (st.flow === "review" ? "Create account and post" : "Create account"));
      back.hidden = st.flow !== "review";
    } else if (s === "business") { eyebrow.textContent = "Business details"; title.textContent = "About your business"; label.textContent = st.flow === "review" ? "Create account and post" : "Create account"; back.hidden = false; }
    else if (s === "done") { eyebrow.textContent = "All set"; title.textContent = st.flow === "review" ? "Review received" : "You’re in"; label.textContent = "Done"; back.hidden = true; }
    updatePrimaryState();
  }

  function updatePrimaryState() {
    const primary = el("[data-primary]");
    let disabled = st.busy;
    if (st.step === "account" && st.tab === "signup") disabled = disabled || !pwStrong(root.querySelector('[name="password"]').value);
    primary.disabled = disabled;
    primary.classList.toggle("is-busy", st.busy);
  }

  function setTab(tab, focus) {
    st.tab = tab;
    $$("[data-tab]", root).forEach((b) => { const on = b.dataset.tab === tab; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
    el(".am-seg").dataset.active = tab;
    el('[data-form="signup"]').hidden = tab !== "signup";
    el('[data-form="login"]').hidden = tab !== "login";
    $$("[data-notice]", root).forEach((n) => { n.hidden = true; n.textContent = ""; });
    $$("[data-challenge]", root).forEach((c) => { c.hidden = true; });
    clearErrs();
    render();
    if (focus) el(`[data-tab="${tab}"]`).focus();
  }

  function setRating(n, focus) {
    st.rating = n;
    $$("[data-star]", root).forEach((b) => { const k = +b.dataset.star; b.classList.toggle("is-on", k <= n); b.setAttribute("aria-checked", String(k === n)); b.tabIndex = (n ? k === n : k === 1) ? 0 : -1; if (k === n) { b.classList.remove("is-pop"); void b.offsetWidth; b.classList.add("is-pop"); } });
    el("[data-star-word]").textContent = n ? RATING_WORDS[n] : "Select a rating";
    el(".am-stars").dataset.rating = String(n);
    if (n) setErr("rating", "");
    if (focus) el(`[data-star="${n}"]`).focus();
  }

  /* ---------- validation ---------- */
  function validateReview() {
    clearErrs(el('[data-pane="review"]'));
    let first = null;
    const bad = (name, msg, focusEl) => { setErr(name, msg); if (!first) first = focusEl || root.querySelector(`[name="${name}"]`); };
    const today = new Date().toISOString().slice(0, 10);
    if (!st.rating) bad("rating", "Pick a star rating.", el('[data-star="1"]'));
    if (val("title").length < 3) bad("title", "Add a short title (at least 3 characters).");
    const d = val("date");
    if (!d) bad("date", "Pick the date of your experience.");
    else if (d > today) bad("date", "The date can’t be in the future.");
    if (val("body").length < 20) bad("body", `Write at least 20 characters (${20 - val("body").length} to go).`);
    if (first) first.focus();
    return !first;
  }
  function validateSignup() {
    clearErrs(el('[data-form="signup"]'));
    let first = null;
    const bad = (name, msg) => { setErr(name, msg); if (!first) first = root.querySelector(`[name="${name}"]`); };
    if (!val("first")) bad("first", "Enter your first name.");
    if (!val("last")) bad("last", "Enter your last name.");
    if (!EMAIL_RE.test(val("email"))) bad("email", "Enter a valid email address.");
    const pw = root.querySelector('[name="password"]').value;
    if (!pwStrong(pw)) bad("password", "Your password needs to tick every box below.");
    else if (pw.toLowerCase() === val("email").toLowerCase()) bad("password", "Use a password that isn’t your email.");
    if (first) first.focus();
    return !first;
  }
  function normaliseUrl(v) {
    if (!v) return "";
    const withProto = /^https?:\/\//i.test(v) ? v : "https://" + v;
    try { const u = new URL(withProto); if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(u.hostname)) return null; return u.href; } catch { return null; }
  }
  function validateBusiness() {
    clearErrs(el('[data-pane="business"]'));
    let first = null;
    const bad = (name, msg, f) => { setErr(name, msg); if (!first) first = f || root.querySelector(`[name="${name}"]`); };
    if (val("businessName").length < 2) bad("businessName", "Enter your business name.");
    if (!val("businessCountry")) bad("businessCountry", "Choose a country from the list.", el("#am-country"));
    const reg = val("businessRegNumber");
    if (reg && !/^[A-Za-z0-9][A-Za-z0-9 .\/-]{1,39}$/.test(reg)) bad("businessRegNumber", "Use letters, numbers, spaces, dots, dashes or slashes.");
    const url = normaliseUrl(val("businessWebsite"));
    if (!val("businessWebsite") || !url) bad("businessWebsite", "Enter a valid website, like https://yourbusiness.com");
    if (first) first.focus();
    return !first;
  }
  function validateLogin() {
    clearErrs(el('[data-form="login"]'));
    let first = null;
    const bad = (name, msg) => { setErr(name, msg); if (!first) first = root.querySelector(`[name="${name}"]`); };
    if (!EMAIL_RE.test(val("lemail"))) bad("lemail", "Enter the email on your account.");
    if (!root.querySelector('[name="lpassword"]').value) bad("lpassword", "Enter your password.");
    if (first) first.focus();
    return !first;
  }

  /* ---------- server calls ---------- */
  async function withTurnstile(slotName) {
    const slot = el(`[data-ts-inline="${slotName}"]`);
    slot.classList.add("is-on");
    try { return await challenge(slot, { appearance: "interaction-only" }); }
    finally { const mine = slot.firstChild; setTimeout(() => { if (slot.firstChild === mine) { slot.classList.remove("is-on"); slot.innerHTML = ""; } }, 50); }
  }
  function serverError(scope, res) {
    if (res.field) {
      const map = { email: st.tab === "login" ? "lemail" : "email", password: st.tab === "login" ? "lpassword" : "password" };
      const f = map[res.field] || res.field;
      const target = root.querySelector(`[data-err="${f}"]`);
      if (target && !target.closest("[hidden]")) { setErr(f, res.error); const i = root.querySelector(`[name="${f}"]`); if (i) i.focus(); return; }
      if (["first", "last", "email", "password", "accountType"].includes(res.field) && st.step === "business") { st.step = "account"; render(); setErr(f, res.error); return; }
    }
    el(`[data-form-err="${scope}"]`).textContent = res.error || "Something went wrong. Please try again.";
  }
  async function postReview(scope) {
    let token;
    try { token = await withTurnstile(scope); }
    catch { st.step = "review"; render(); el('[data-pane="review"] .am-err[data-err="body"]').textContent = "The security check didn’t load. Please try again."; return false; }
    const res = await api("/api/reviews", { turnstile: token, company: (st.company && (st.company.id || st.company.name)) || document.body.dataset.site || "", companyName: (st.company && !st.company.id && st.company.name) || undefined, rating: st.rating, title: val("title"), date: val("date"), body: val("body") });
    if (!res.ok) { st.step = "review"; render(); el('[data-pane="review"] .am-err[data-err="body"]').textContent = res.error || "We couldn’t post the review. Please try again."; return false; }
    return true;
  }
  async function finishAuth(user) {
    me = user;
    try { memberEmail = user.email; } catch (e) {}
    updateTopbar();
    try { window.dispatchEvent(new CustomEvent("tr:auth", { detail: { user } })); } catch (e) {}
    if (st.flow === "review") {
      const ok = await postReview(st.step === "business" ? "business" : st.tab === "login" ? "login" : "signup");
      if (!ok) return;
      el("[data-done-title]").textContent = `Thanks, ${user.first}. Your review is in.`;
      el("[data-done-text]").textContent = "It stays off the page until the identity and fraud checks clear. We’ll show it once it passes.";
    } else {
      el("[data-done-title]").textContent = `Welcome, ${user.first}.`;
      el("[data-done-text]").textContent = user.accountType === "business" ? `Your business account for ${user.businessName || "your business"} is set up.` : "You’re logged in to TrustReviews.";
    }
    st.step = "done"; render();
    el("[data-primary]").focus();
  }
  async function submitSignup() {
    let token;
    try { token = await withTurnstile(st.step === "business" ? "business" : "signup"); }
    catch { serverError(st.step === "business" ? "business" : "signup", { error: "The security check didn’t load. Please try again." }); return; }
    const body = { accountType: isBusiness() ? "business" : "customer", first: val("first"), last: val("last"), email: val("email"), password: root.querySelector('[name="password"]').value, turnstile: token };
    if (isBusiness()) Object.assign(body, { businessName: val("businessName"), businessCountry: val("businessCountry"), businessRegNumber: val("businessRegNumber"), businessWebsite: normaliseUrl(val("businessWebsite")) || val("businessWebsite") });
    const res = await api("/api/signup", body);
    if (!res.ok) { serverError(st.step === "business" ? "business" : "signup", res); return; }
    root.querySelector('[name="password"]').value = "";
    await finishAuth(res.user);
  }
  async function submitLogin() {
    let token;
    try { token = await withTurnstile("login"); }
    catch { serverError("login", { error: "The security check didn’t load. Please try again." }); return; }
    const res = await api("/api/login", { email: val("lemail"), password: root.querySelector('[name="lpassword"]').value, turnstile: token });
    if (!res.ok) { serverError("login", res); return; }
    root.querySelector('[name="lpassword"]').value = "";
    await finishAuth(res.user);
  }

  async function onPrimary() {
    if (st.busy) return;
    if (st.step === "done") { close(); const fn = st.after; st.after = null; if (fn && me) fn(); return; }
    st.busy = true; updatePrimaryState();
    try {
      if (st.step === "review") {
        if (!validateReview()) return;
        await ready;
        if (me) { const ok = await postReview("review"); if (ok) { el("[data-done-title]").textContent = `Thanks, ${me.first}. Your review is in.`; el("[data-done-text]").textContent = "It stays off the page until the identity and fraud checks clear. We’ll show it once it passes."; st.step = "done"; render(); } return; }
        st.step = "account"; render(); focusFirst(); return;
      }
      if (st.step === "account") {
        if (st.tab === "login") { if (validateLogin()) await submitLogin(); return; }
        if (!validateSignup()) return;
        if (isBusiness()) { st.step = "business"; render(); el('[name="businessName"]').focus(); return; }
        await submitSignup(); return;
      }
      if (st.step === "business") { if (validateBusiness()) await submitSignup(); return; }
    } finally { st.busy = false; updatePrimaryState(); }
  }

  /* ---------- social buttons ----------
     Click shows the Turnstile check. Once it passes, all social buttons are greyed out and disabled.
     No message, no redirect, nothing is sent to the server. */
  let socialLocked = false, socialBusy = false;
  function lockSocial() {
    root.querySelectorAll(".am-soc").forEach((b) => { b.disabled = true; b.setAttribute("aria-disabled", "true"); b.classList.remove("is-picked"); b.classList.add("is-off"); });
  }
  async function onSocial(btn) {
    if (socialLocked || socialBusy || btn.disabled) return;
    const mode = btn.dataset.mode;
    const form = el(`[data-form="${mode}"]`);
    const box = $("[data-challenge]", form), notice = $("[data-notice]", form);
    notice.hidden = true; notice.textContent = "";
    $$(".am-soc", form).forEach((b) => b.classList.toggle("is-picked", b === btn));
    box.hidden = false; box.classList.remove("is-passed");
    socialBusy = true;
    try {
      await challenge($("[data-ts]", box), { appearance: "always" });
      box.classList.add("is-passed");
      socialLocked = true;
      lockSocial();
      setTimeout(() => { box.hidden = true; }, reduce ? 0 : 600);
    } catch {
      box.hidden = true;
      $$(".am-soc", form).forEach((b) => b.classList.remove("is-picked"));
    } finally { socialBusy = false; }
  }

  /* ---------- country combobox ---------- */
  function initCombo() {
    const input = el("#am-country"), list = el("#am-country-list"), hidden = root.querySelector('[name="businessCountry"]');
    let active = -1, items = [];
    const renderList = () => {
      const q = input.value.trim().toLowerCase();
      items = AM_COUNTRIES.filter(([c, n]) => !q || n.toLowerCase().includes(q) || c.toLowerCase() === q).slice(0, 60);
      list.innerHTML = items.length ? items.map(([c, n], i) => `<li role="option" id="am-opt-${c}" data-code="${c}" aria-selected="${i === active}">${esc(n)}</li>`).join("") : '<li class="am-combo-empty" aria-disabled="true">No matching country</li>';
      list.hidden = false; input.setAttribute("aria-expanded", "true");
    };
    const closeList = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); active = -1; };
    const pick = (code) => { const c = AM_COUNTRIES.find((x) => x[0] === code); if (!c) return; input.value = c[1]; hidden.value = c[0]; setErr("businessCountry", ""); closeList(); };
    input.addEventListener("input", () => { hidden.value = ""; active = -1; renderList(); });
    input.addEventListener("focus", renderList);
    input.addEventListener("blur", () => setTimeout(() => { closeList(); if (!hidden.value) { const exact = AM_COUNTRIES.find((x) => x[1].toLowerCase() === input.value.trim().toLowerCase()); if (exact) pick(exact[0]); } }, 150));
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); if (list.hidden) renderList();
        active = Math.max(0, Math.min(items.length - 1, active + (e.key === "ArrowDown" ? 1 : -1)));
        $$("li", list).forEach((li, i) => li.setAttribute("aria-selected", String(i === active)));
        const li = $$("li", list)[active]; if (li) { li.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", li.id); }
      } else if (e.key === "Enter") { if (!list.hidden && items[active]) { e.preventDefault(); pick(items[active][0]); } }
      else if (e.key === "Escape" && !list.hidden) { e.stopPropagation(); closeList(); }
    });
    list.addEventListener("mousedown", (e) => { const li = e.target.closest("li[data-code]"); if (li) { e.preventDefault(); pick(li.dataset.code); } });
  }

  /* ---------- open / close / focus trap ---------- */
  const FOCUSABLE = 'button:not([disabled]), [href], input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
  function visibleFocusables() { return $$(FOCUSABLE, el(".am-dialog")).filter((n) => !n.closest("[hidden]") && n.offsetParent !== null); }
  function focusFirst() {
    const pane = el(`[data-pane="${st.step}"]`);
    let t;
    if (st.step === "account") t = st.tab === "login" ? root.querySelector('[name="lemail"]') : root.querySelector('input[name="accountType"]:checked');
    else t = $(".am-stars button[tabindex='0'], input, textarea", pane);
    (t || el(".am-dialog")).focus();
  }
  function wire() {
    root = build();
    root.addEventListener("click", (e) => {
      if (e.target.closest("[data-am-close]")) { close(); return; }
      const star = e.target.closest("[data-star]"); if (star) { setRating(+star.dataset.star); return; }
      const tab = e.target.closest("[data-tab]"); if (tab) { setTab(tab.dataset.tab); return; }
      const soc = e.target.closest(".am-soc"); if (soc) { onSocial(soc); return; }
      const eye = e.target.closest("[data-eye]");
      if (eye) { const i = eye.parentElement.querySelector("input"); const show = i.type === "password"; i.type = show ? "text" : "password"; eye.innerHTML = show ? ICON.eyeOff : ICON.eye; eye.setAttribute("aria-label", show ? "Hide password" : "Show password"); eye.setAttribute("aria-pressed", String(show)); return; }
      if (e.target.closest("[data-primary]")) { onPrimary(); return; }
      if (e.target.closest("[data-back]")) { st.step = st.step === "business" ? "account" : "review"; render(); focusFirst(); }
    });
    // star hover preview
    const stars = el(".am-stars");
    stars.addEventListener("mouseover", (e) => { const b = e.target.closest("[data-star]"); if (!b) return; const n = +b.dataset.star; $$("[data-star]", root).forEach((s) => s.classList.toggle("is-hover", +s.dataset.star <= n)); el("[data-star-word]").textContent = RATING_WORDS[n]; });
    stars.addEventListener("mouseleave", () => { $$("[data-star]", root).forEach((s) => s.classList.remove("is-hover")); el("[data-star-word]").textContent = st.rating ? RATING_WORDS[st.rating] : "Select a rating"; });
    stars.addEventListener("keydown", (e) => {
      const keys = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
      if (keys[e.key]) { e.preventDefault(); setRating(Math.max(1, Math.min(5, (st.rating || 0) + keys[e.key])), true); }
    });
    el(".am-seg").addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); setTab(st.tab === "signup" ? "login" : "signup", true); } });
    // counter
    const body = root.querySelector('[name="body"]'), count = el("[data-count]");
    body.addEventListener("input", () => { const n = body.value.trim().length; count.textContent = n < 20 ? `${n} / 20` : `${n} characters`; count.classList.toggle("is-ok", n >= 20); if (n >= 20) setErr("body", ""); });
    // password meter
    const pw = root.querySelector('[name="password"]'), meter = el(".am-meter"), mlabel = el(".am-meter-label");
    let wasStrong = false;
    pw.addEventListener("input", () => {
      const c = pwChecks(pw.value);
      $$("[data-rule]", root).forEach((li) => li.classList.toggle("is-met", !!c[li.dataset.rule]));
      const score = pw.value ? Object.values(c).filter(Boolean).length : 0;
      meter.dataset.score = String(score);
      const words = ["Use 8+ characters with a mix of letters, numbers and symbols.", "Weak password", "Fair, keep going", "Good, almost there", "Strong password"];
      mlabel.textContent = words[score];
      mlabel.dataset.score = String(score);
      const strong = score === 4;
      el(".am-pw-wrap").classList.toggle("is-strong", strong);
      if (strong && !wasStrong) { meter.classList.remove("is-celebrate"); void meter.offsetWidth; meter.classList.add("is-celebrate"); }
      wasStrong = strong;
      if (strong) setErr("password", "");
      updatePrimaryState();
    });
    // account type
    $$('input[name="accountType"]', root).forEach((r) => r.addEventListener("change", () => render()));
    // live clear errors
    root.addEventListener("input", (e) => { const n = e.target.name; if (n && n !== "password" && e.target.classList.contains("is-bad")) setErr(n, ""); });
    // Enter submits
    root.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.matches("input:not([role=combobox]):not([type=radio])")) { e.preventDefault(); onPrimary(); }
    });
    initCombo();
    root.querySelector('[name="date"]').max = new Date().toISOString().slice(0, 10);
  }
  function onKey(e) {
    if (!root || root.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if (e.key === "Tab") {
      const f = visibleFocusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!el(".am-dialog").contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  }
  document.addEventListener("keydown", onKey, true);

  function resetForms() {
    $$("form", root).forEach((f) => f.reset());
    root.querySelector('[name="businessCountry"]').value = "";
    setRating(0);
    el("[data-count]").textContent = "0 / 20"; el("[data-count]").classList.remove("is-ok");
    el(".am-meter").dataset.score = "0"; el(".am-meter-label").textContent = "Use 8+ characters with a mix of letters, numbers and symbols."; el(".am-meter-label").dataset.score = "0";
    $$("[data-rule]", root).forEach((li) => li.classList.remove("is-met"));
    el(".am-pw-wrap").classList.remove("is-strong");
    $$("[data-notice]", root).forEach((n) => { n.hidden = true; });
    $$("[data-challenge]", root).forEach((c) => { c.hidden = true; });
    $$("input[type=text][data-eye-input], .am-pw-wrap input", root).forEach((i) => { i.type = "password"; });
    clearErrs();
  }
  function open(opts) {
    if (!root) wire();
    resetForms();
    st.company = opts.company || (() => { const id = document.body.dataset.site, x = id && (window.TR_SITES || []).find((c) => c.id === id); return x ? { id: x.id, name: x.name, domain: x.domain } : null; })(); st.flow = opts.flow; st.after = opts.after || null; st.returnFocus = opts.returnFocus || document.activeElement;
    st.step = opts.flow === "review" ? "review" : "account";
    st.after = typeof opts.after === "function" ? opts.after : null;
    setTab(opts.tab || "signup");
    { const n = el("[data-auth-note]"); n.textContent = opts.note || ""; n.hidden = !opts.note; }
    root.hidden = false;
    document.documentElement.classList.add("am-locked");
    requestAnimationFrame(() => root.classList.add("is-open"));
    render();
    setTimeout(focusFirst, reduce ? 0 : 60);
    ready.then(() => { if (root.classList.contains("is-open")) render(); });
  }
  function close() {
    if (!root || root.hidden) return;
    root.classList.remove("is-open");
    document.documentElement.classList.remove("am-locked");
    const done = () => { root.hidden = true; if (st.returnFocus && st.returnFocus.focus) st.returnFocus.focus(); };
    if (reduce) done(); else setTimeout(done, 260);
  }

  function updateTopbar() {
    if (!me) return;
    $$("[data-join]").forEach((b) => { const img = b.querySelector("img"); b.textContent = ""; if (img) b.append(img); b.append(document.createTextNode(`Hi, ${me.first}`));
      if (!b.parentNode.querySelector("[data-logout]")) {
        const out = document.createElement("button"); out.type = "button"; out.className = "mast-logout"; out.dataset.logout = ""; out.textContent = "Log out";
        out.addEventListener("click", async () => { await fetch("/api/logout", { method: "POST", credentials: "same-origin" }).catch(() => {}); location.reload(); });
        b.after(out);
      } });
  }
  ready.then(updateTopbar);

  /* ---------- replace the old site.js modals ---------- */
  window.openReviewModal = function (returnFocus, company) { open({ flow: "review", returnFocus, company }); };
  window.openLoginModal = function (returnFocus, title, action) { open({ flow: "auth", returnFocus, after: action, tab: /^log in to/i.test(title || "") ? "login" : "signup" }); };
  window.requireLogin = function (button, title, action) { if (me) { action(); return; } window.openLoginModal(button, title, action); };
  window.closeLoginModal = close; window.closeReviewModal = close;
  window.TRAuth = { open, close, me: () => me, ready };
})();
