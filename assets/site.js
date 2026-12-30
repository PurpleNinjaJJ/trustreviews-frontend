const nav = document.querySelector("[data-nav]");
const toggle = document.querySelector("[data-nav-toggle]");
const closeBtn = document.querySelector("[data-nav-close]");

const backdrop = document.createElement("button");
backdrop.className = "nav-backdrop";
backdrop.type = "button";
backdrop.setAttribute("aria-label", "Close menu");
backdrop.hidden = true;
document.body.appendChild(backdrop);

function setNav(open) {
  if (!nav || !toggle) return;
  nav.classList.toggle("is-open", open);
  document.body.classList.toggle("is-locked", open);
  toggle.setAttribute("aria-expanded", String(open));
  backdrop.hidden = !open;
  if (open) closeBtn?.focus();
}

toggle?.addEventListener("click", () => setNav(!nav.classList.contains("is-open")));
closeBtn?.addEventListener("click", () => setNav(false));
backdrop.addEventListener("click", () => setNav(false));
nav?.addEventListener("click", (event) => {
  if (event.target.closest("a")) setNav(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav?.classList.contains("is-open")) setNav(false);
});

const bouquet = document.querySelector("[data-bouquet]");
if (bouquet) {
  const slides = [...bouquet.querySelectorAll(".bouquet-frame img")];
  const count = bouquet.querySelector("[data-bouquet-count]");
  let index = 0;
  function showBouquet(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-on", i === index));
    if (count) count.textContent = `${index + 1} / ${slides.length}`;
  }
  bouquet.querySelector("[data-bouquet-prev]")?.addEventListener("click", () => showBouquet(index - 1));
  bouquet.querySelector("[data-bouquet-next]")?.addEventListener("click", () => showBouquet(index + 1));
}

const sites = window.TR_SITES || [];

const RECENT_MONTHS = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11
};

function reviewTime(date) {
  const match = String(date || "").match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!match) return 0;
  const month = RECENT_MONTHS[match[2].toLowerCase()];
  if (month == null) return 0;
  return Date.UTC(Number(match[3]), month, Number(match[1]));
}

function reviewSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0] || "");
  return letters.join("").toUpperCase();
}

function renderRecentReviews() {
  const grid = document.querySelector("[data-recent]");
  const prev = document.querySelector("[data-recent-prev]");
  const next = document.querySelector("[data-recent-next]");
  if (!grid || !prev || !next) return;
  const reviews = sites.flatMap((site) => (site.reviews || []).map((review) => ({ ...review, site })))
    .sort((a, b) => reviewTime(b.date) - reviewTime(a.date));
  let page = 0;

  function perPage() {
    if (window.innerWidth >= 1040) return 8;
    if (window.innerWidth >= 720) return 4;
    return 2;
  }

  function draw() {
    const size = perPage();
    const pages = Math.max(1, Math.ceil(reviews.length / size));
    page = Math.min(page, pages - 1);
    const slice = reviews.slice(page * size, page * size + size);
    grid.innerHTML = slice.map((review) => {
      const site = review.site;
      const stars = Math.max(0, Math.min(5, Number(review.stars) || 0));
      const filled = "★".repeat(stars);
      const empty = "★".repeat(5 - stars);
      const fallback = site.domain === "monzo.com"
        ? "assets/img/favicons/monzo.com.svg"
        : `assets/img/favicons/${site.domain}.png`;
      const href = `${site.page || "reviews.html"}#review-${reviewSlug(review.name)}`;
      return `<a class="recent-card" href="${href}">
        <span class="recent-who">
          <span class="avatar" aria-hidden="true">${escapeHtml(initials(review.name))}</span>
          <span>
            <strong>${escapeHtml(review.name)}</strong>
            <span class="stars" aria-label="${stars} out of 5">${filled}${empty ? `<span class="off">${empty}</span>` : ""}</span>
          </span>
        </span>
        <p class="recent-text">${escapeHtml(review.text)}</p>
        <span class="recent-biz">
          <img src="https://a.favicon.im/${site.domain}?larger=true" data-fallback="${fallback}" alt="" width="48" height="48">
          <span>
            <strong>${escapeHtml(site.name)}</strong>
            <small>${escapeHtml(site.domain)}</small>
          </span>
        </span>
      </a>`;
    }).join("");
    prev.disabled = page === 0;
    next.disabled = page >= pages - 1;
  }

  prev.addEventListener("click", () => {
    page = Math.max(0, page - 1);
    draw();
  });
  next.addEventListener("click", () => {
    page += 1;
    draw();
  });
  let lastSize = perPage();
  window.addEventListener("resize", () => {
    const size = perPage();
    if (size === lastSize) return;
    lastSize = size;
    page = 0;
    draw();
  });
  draw();
}

renderRecentReviews();

function renderBanks() {
  // Banks for the visitor's region (US for the Americas, Australia east of India, UK otherwise), with our real review counts.
  const grid = document.querySelector("[data-bank]");
  const more = document.querySelector("[data-bank-more]");
  if (!grid || !more) return;
  const initials = (n) => { const w = String(n || "").trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : (w[0] || "?").slice(0, 2)).toUpperCase(); };
  function card(bank) {
    const score = Number(bank.score) || 0;
    const filled = Math.max(0, Math.min(5, Math.round(score)));
    const count = Number(String(bank.count ?? "").replace(/[^0-9]/g, "")) || 0;
    const logo = bank.logo ? `<img src="${escapeHtml(bank.logo)}" alt="" width="64" height="64" loading="lazy">` : `<span class="bank-ini" aria-hidden="true">${escapeHtml(initials(bank.name))}</span>`;
    return `<a class="bank-card" href="${escapeHtml(bank.page || "#")}">
      ${logo}
      <strong>${escapeHtml(bank.name)}</strong>
      <p class="domain">${escapeHtml(bank.domain)}</p>
      <p class="bank-score">
        <span class="stars" aria-label="${score} out of 5">${"★".repeat(filled)}${filled < 5 ? `<span class="off">${"★".repeat(5 - filled)}</span>` : ""}</span>
        <strong>${escapeHtml(score ? score.toFixed(1) : "–")}</strong>
        <span class="count">(${count.toLocaleString("en-GB")} review${count === 1 ? "" : "s"})</span>
      </p>
    </a>`;
  }
  const seeMore = document.createElement("a");
  seeMore.className = more.className; seeMore.href = more.getAttribute("data-bank-href") || "/category/bank"; seeMore.textContent = "See more";
  more.replaceWith(seeMore);
  const cc = new URLSearchParams(location.search).get("cc");
  fetch(`/api/home/banks${cc ? `?cc=${encodeURIComponent(cc)}` : ""}`, { headers: { accept: "application/json" } })
    .then((r) => r.json())
    .then((d) => {
      const list = (d.banks || []).map((b) => {
        if (!b.builtin) return b;
        const s = sites.find((x) => x.domain === b.domain);
        return s && Number(s.count) > 0 ? { ...b, score: s.score, count: s.count, page: s.page || b.page, logo: b.logo || (b.domain === "monzo.com" ? "/assets/img/favicons/monzo.com.svg" : "") } : null;
      }).filter(Boolean).slice(0, 4);
      if (!list.length) { grid.closest("section").hidden = true; return; }
      grid.innerHTML = list.map(card).join("");
      grid.dataset.region = d.region || "";
    })
    .catch(() => { grid.closest("section").hidden = true; });
}

renderBanks();
const search = document.querySelector("[data-search]");
const suggest = document.querySelector("[data-suggest]");
const suggestNote = document.querySelector("[data-suggest-note]");
const searchForm = document.querySelector("[data-site-form]");
let suggestMatches = [];
let suggestActive = -1;

function normalizeQuery(value) {
  return value.trim().toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
}

function siteHaystack(site) {
  return `${site.name} ${site.domain} ${site.keywords || ""}`.toLowerCase();
}

function matchingSites(query) {
  if (!query) return [];
  const hits = sites.filter((site) => siteHaystack(site).includes(query));
  hits.sort((a, b) => (b.page ? 1 : 0) - (a.page ? 1 : 0) || (siteHaystack(b).startsWith(query) ? 1 : 0) - (siteHaystack(a).startsWith(query) ? 1 : 0));
  return hits.slice(0, 7);
}

function openSite(site) {
  if (site.page) {
    window.location.href = site.page;
    return;
  }
  if (!suggestNote) return;
  suggestNote.hidden = false;
  suggestNote.textContent = `${site.name} is in this set. Review pages are open for Total Car Check, Monzo, Tesco and businesses added by our team so far.`;
}

function hideSuggest() {
  if (!suggest) return;
  suggest.hidden = true;
  suggestActive = -1;
  search?.setAttribute("aria-expanded", "false");
}

function showNote(message) {
  if (!suggestNote) return;
  suggestNote.hidden = false;
  suggestNote.textContent = message;
}

function renderSuggest(query) {
  if (!suggest || !search) return;
  suggestMatches = matchingSites(query);
  suggest.innerHTML = "";
  if (!query || suggestMatches.length === 0) {
    hideSuggest();
    return;
  }
  const suggestInitials = (name) => { const w = String(name || "").trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : (w[0] || "?").slice(0, 2)).toUpperCase(); };
  const suggestCount = (site) => { const n = Number(String(site.count ?? "").replace(/[^0-9]/g, "")); return n > 0 ? `<span class="suggest-count"> · ${n.toLocaleString("en-GB")} review${n === 1 ? "" : "s"}</span>` : ""; };
  suggestMatches.forEach((site, index) => {
    const item = document.createElement("li");
    item.setAttribute("role", "presentation");
    const option = document.createElement(site.page ? "a" : "button");
    option.className = "suggest-option";
    option.id = `suggest-${site.id}`;
    option.setAttribute("role", "option");
    if (site.page) option.href = site.page;
    else option.type = "button";
    option.innerHTML = `
      ${site.logo ? `<img class="suggest-logo" src="${escapeHtml(site.logo)}" alt="">` : site.is_manual === false && /^\/business\//.test(site.page || "") ? `<span class="suggest-logo suggest-initials" aria-hidden="true">${escapeHtml(suggestInitials(site.name))}</span>` : `<img class="suggest-logo" src="https://a.favicon.im/${escapeHtml(site.domain)}?larger=true" data-fallback="assets/img/favicons/${escapeHtml(site.domain)}${site.domain === "monzo.com" ? ".svg" : ".png"}" alt="">`}
      <span class="suggest-text"><span class="suggest-name">${escapeHtml(site.name)}</span><span class="suggest-domain">${escapeHtml(site.domain)}${suggestCount(site)}</span></span>
      <span class="suggest-score">${escapeHtml(site.score)}</span>`;
    option.addEventListener("mouseenter", () => setSuggestActive(index));
    if (!site.page) {
      option.addEventListener("click", () => {
        openSite(site);
        hideSuggest();
      });
    }
    item.append(option);
    suggest.append(item);
  });
  suggest.hidden = false;
  search.setAttribute("aria-expanded", "true");
  setSuggestActive(suggestMatches.length === 1 ? 0 : -1);
}

function setSuggestActive(index) {
  suggestActive = index;
  suggest?.querySelectorAll(".suggest-option").forEach((option, i) => {
    option.classList.toggle("is-active", i === index);
    if (i === index) search?.setAttribute("aria-activedescendant", option.id);
  });
  if (index < 0) search?.removeAttribute("aria-activedescendant");
}

function goFromQuery() {
  const query = normalizeQuery(search.value);
  const hits = matchingSites(query);
  const exact = hits.find((site) => site.domain === query || site.name.toLowerCase() === query);
  const chosen = suggestActive >= 0 ? suggestMatches[suggestActive] : exact || (hits.length === 1 ? hits[0] : null);
  if (!query) {
    hideSuggest();
    showNote("Type a site name or domain. Try Tesco, Monzo, or totalcarcheck.co.uk.");
    return;
  }
  if (!chosen) {
    hideSuggest();
    showNote(hits.length > 1
      ? "Pick a site from the list."
      : "No site in this set matches that search.");
    if (hits.length > 1) renderSuggest(query);
    return;
  }
  openSite(chosen);
  if (!chosen.page) hideSuggest();
}

let remoteTimer = 0, remoteSeq = 0;
function remoteSearch(query) {
  clearTimeout(remoteTimer);
  if (!query || query.length < 2 || !window.fetch) return;
  remoteTimer = setTimeout(() => {
    const seq = ++remoteSeq;
    fetch(`/api/businesses?q=${encodeURIComponent(query)}&limit=8`, { credentials: "omit" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !Array.isArray(d.businesses) || seq !== remoteSeq) return;
        d.businesses.forEach((b) => {
          const i = sites.findIndex((x) => x.id === b.id || x.domain === b.domain);
          if (i < 0) sites.push(b); else if (!sites[i].page && b.page) sites[i] = b;
        });
        if (normalizeQuery(search.value) === query) renderSuggest(query);
      }).catch(() => {});
  }, 180);
}
search?.addEventListener("input", () => {
  if (suggestNote) suggestNote.hidden = true;
  const q = normalizeQuery(search.value);
  renderSuggest(q);
  remoteSearch(q);
});
search?.addEventListener("keydown", (event) => {
  if (!suggest || suggest.hidden) {
    if (event.key === "ArrowDown") renderSuggest(normalizeQuery(search.value));
    return;
  }
  if (event.key === "ArrowDown") {
    event.preventDefault();
    setSuggestActive(Math.min(suggestActive + 1, suggestMatches.length - 1));
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    setSuggestActive(Math.max(suggestActive - 1, 0));
  } else if (event.key === "Escape") {
    hideSuggest();
  }
});
searchForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  goFromQuery();
});
document.addEventListener("click", (event) => {
  if (!searchForm?.contains(event.target)) hideSuggest();
});
document.querySelectorAll("[data-cat]").forEach((link) => {
  link.addEventListener("click", () => {
    if (!search) return;
    search.value = link.getAttribute("data-cat") || "";
    search.dispatchEvent(new Event("input"));
    search.focus();
  });
});
document.querySelectorAll("[data-join]").forEach((button) => {
  button.addEventListener("click", () => {
    openLoginModal(button, "Log in or sign up", () => showToast("You're in."));
  });
});
document.querySelector("[data-focus-search]")?.addEventListener("click", (event) => {
  event.preventDefault();
  search?.focus();
  showNote("Search for the company, then write the review on its page.");
});

document.querySelectorAll("[data-accordion] button").forEach((button) => {
  button.addEventListener("click", () => {
    const item = button.closest("[data-accordion]");
    const panel = item.querySelector("[data-panel]");
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
  });
});

const MARKS = {
  linkedin: `<span class="mark"><span class="logo logo-in" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="#fff" d="M6.2 9.2H3.6V20h2.6V9.2zM4.9 4.2A1.5 1.5 0 1 0 4.9 7.2 1.5 1.5 0 0 0 4.9 4.2zM20.4 20h-2.6v-5.3c0-1.3-.5-2.2-1.6-2.2-.9 0-1.4.6-1.6 1.2-.1.2-.1.5-.1.8V20h-2.6V9.2h2.5v1.5c.4-.7 1.2-1.7 2.9-1.7 2.1 0 3.1 1.4 3.1 4V20z"/></svg></span> LinkedIn</span>`,
  facebook: `<span class="mark"><span class="logo logo-fb" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="#fff" d="M14.5 8.5V6.8c0-.7.5-1.1 1.2-1.1H17V3h-2C12.4 3 11 4.4 11 6.6v1.9H9V11h2v8h3.2v-8h2.2l.3-2.5h-2.5z"/></svg></span> Facebook</span>`,
  instagram: `<span class="mark"><span class="logo logo-ig" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.6" cy="7.5" r="1" fill="#fff"/></svg></span> Instagram</span>`,
  google: `<span class="mark"><span class="logo logo-gg" aria-hidden="true"><svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8.1l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.9 2.6-2.7 4.6-5 6l6.3 5.3C39.2 37.4 44 32 44 24c0-1.2-.1-2.3-.4-3.5z"/></svg></span> Google</span>`,
  kyc: `<span class="mark mark-kyc">Verified with KYC</span>`,
  unprompted: `<span class="mark mark-free">Unprompted</span>`
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function starHtml(count) {
  const filled = "★".repeat(count);
  const empty = "★".repeat(5 - count);
  return `<p class="stars" aria-label="${count} out of 5">${filled}${empty ? `<span class="off">${empty}</span>` : ""}</p>`;
}

function renderReviewPage() {
  const root = document.querySelector("[data-review-root]");
  if (!root || root.children.length) return;
  const site = sites.find((item) => item.id === document.body.dataset.site);
  if (!site || !site.reviews) {
    root.innerHTML = `<section class="section"><div class="wrap"><h1>That review page is not available.</h1><p class="quiet"><a href="index.html">Back to search</a></p></div></section>`;
    return;
  }
  document.title = `${site.name} reviews | TrustReviews.io`;
  const reviews = site.reviews.map((review) => `
    <li class="review">
      <div class="review-top">
        <div>
          <h3>${escapeHtml(review.name)}</h3>
          <p class="review-date">${escapeHtml(review.date)}</p>
        </div>
        ${starHtml(review.stars)}
      </div>
      <p>${escapeHtml(review.text)}</p>
      <div class="marks">${(review.marks || []).map((mark) => MARKS[mark] || "").join("")}</div>
      ${review.reply ? `<div class="reply"><p class="reply-by"><img src="https://a.favicon.im/${site.domain}?larger=true" data-fallback="assets/img/favicons/${site.domain}${site.domain === "monzo.com" ? ".svg" : ".png"}" alt=""> ${escapeHtml(site.name)} replied</p><p>${escapeHtml(review.reply)}</p></div>` : ""}
    </li>`).join("");
  root.innerHTML = `
    <section class="hero-slab">
      <div class="wrap">
        <p class="eyebrow"><a href="index.html">Search</a> · ${escapeHtml(site.category || "Reviews")}</p>
        <div class="biz-head">
          <img class="favicon" src="https://a.favicon.im/${site.domain}?larger=true" data-fallback="assets/img/favicons/${site.domain}${site.domain === "monzo.com" ? ".svg" : ".png"}" alt="" width="256" height="256">
          <div>
            <h1>${escapeHtml(site.name)}</h1>
            <p class="hero-line">${escapeHtml(site.domain)}</p>
          </div>
        </div>
        <div class="score-row">
          <strong>${escapeHtml(site.score)}</strong>
          <p>${escapeHtml(site.summary)}</p>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <p class="eyebrow">Checked reviews</p>
        <h2>${escapeHtml(site.heading)}</h2>
        ${site.note ? `<p class="quiet">${escapeHtml(site.note)}</p>` : ""}
        <ul class="reviews">${reviews}</ul>
      </div>
    </section>`;
}

const MARK_TIPS = {
  "Verified with KYC": "This member passed an identity check. A real person was confirmed before the review could go live.",
  "Unprompted": "The member wrote this on their own. The business did not invite them to review.",
  "LinkedIn": "The reviewer linked a LinkedIn account, so readers can see that profile is connected.",
  "Facebook": "The reviewer linked a Facebook account. We do not post on their behalf.",
  "Instagram": "The reviewer linked an Instagram account, shown here as extra context.",
  "Google": "The reviewer linked a Google account, shown here as extra context.",
  "Imported": "Imported by the TrustReviews team from another source. It was not written on TrustReviews, so it did not go through our own sign-up checks.",
  "Verified": "The TrustReviews team checked this review.",
  "Verified purchase": "The reviewer showed proof of buying from this business.",
  "LinkedIn verified": "A LinkedIn account was checked and linked to this profile.",
  "Instagram verified": "An Instagram account was checked and linked to this profile.",
  "Google verified": "A Google account was checked and linked to this profile.",
  "Facebook verified": "A Facebook account was checked and linked to this profile.",
  "X verified": "An X account was checked and linked to this profile.",
  "Companies House verified": "The company was matched to its Companies House record.",
  "Email verified": "The email address was confirmed.",
  "Phone verified": "The phone number was confirmed.",
  "ID document checked": "An identity document was checked.",
  "Address verified": "The address was confirmed."
};

document.querySelectorAll(".mark").forEach((mark) => {
  const label = mark.textContent.replace(/\s+/g, " ").trim();
  const text = MARK_TIPS[label] || (/^Imported from /.test(label) ? MARK_TIPS["Imported"] : "");
  if (!text || mark.querySelector(".mark-info")) return;
  const info = document.createElement("button");
  info.type = "button";
  info.className = "mark-info";
  info.setAttribute("aria-label", `About ${label}`);
  info.textContent = "i";
  const tip = document.createElement("span");
  tip.className = "mark-tip";
  tip.setAttribute("role", "tooltip");
  tip.textContent = text;
  info.append(tip);
  mark.append(info);
});

document.addEventListener("error", (event) => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.fallback) return;
  if (img.getAttribute("src") === img.dataset.fallback) return;
  img.src = img.dataset.fallback;
}, true);

renderReviewPage();

const MONTHS = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11
};

function parseReviewDate(text) {
  const match = String(text || "").trim().match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!match) return 0;
  const month = MONTHS[match[2].toLowerCase()];
  if (month == null) return 0;
  return Date.UTC(Number(match[3]), month, Number(match[1]));
}

function usefulCount(name) {
  let n = 7;
  for (let i = 0; i < name.length; i += 1) n = (n * 31 + name.charCodeAt(i)) % 97;
  return (n % 18) + 3;
}

function usefulLabel(count) {
  return `Found useful by ${count} ${count === 1 ? "user" : "users"}`;
}

const REVIEW_SOURCES = {
  "Lena Ortiz": "google",
  "Tom Reilly": "reviewsio",
  "Ben Walker": "yelp",
  "Nina Fraser": "yelp",
  "Greg Moore": "reviewsio",
  "Amina Yusuf": "google",
  "Owen Price": "reviewsio",
  "Sophie Grant": "yelp"
};

const SOURCE_META = {
  google: ["Google", "assets/img/sources/google.svg"],
  reviewsio: ["Reviews.io", "assets/img/sources/reviewsio-mini.svg?v=2"],
  yelp: ["Yelp", "assets/img/sources/yelp.svg"]
};

function initials(name) {
  const parts = name.split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function initReviewBoard() {
  const list = document.querySelector(".reviews");
  const score = document.querySelector(".score-row");
  if (!list || !score || list.dataset.ready) return;
  list.dataset.ready = "1";
  const items = [...list.querySelectorAll(".review")];
  items.forEach((item) => {
    const label = item.querySelector(".stars")?.getAttribute("aria-label") || "";
    const stars = Number((label.match(/(\d+)/) || [])[1] || 0);
    item.dataset.stars = String(stars);
    const dateText = (item.querySelector(".review-date")?.textContent || "").split("·")[0];
    item.dataset.date = String(parseReviewDate(dateText));
    const name = item.querySelector("h3")?.textContent.trim() || "Review";
    const who = item.querySelector(".review-top > div");
    if (who && !who.querySelector(".avatar")) {
      const text = document.createElement("div");
      while (who.firstChild) text.append(who.firstChild);
      const avatar = document.createElement("span");
      avatar.className = "avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = initials(name);
      who.classList.add("who");
      who.append(avatar, text);
      const source = REVIEW_SOURCES[name];
      if (source) item.querySelector(".marks")?.remove();
      if (source && SOURCE_META[source]) {
        const [label, src] = SOURCE_META[source];
        const flag = document.createElement("p");
        flag.className = "from";
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        flag.append(img, document.createTextNode(`From ${label}`));
        text.append(flag);
      }
    }
    const base = usefulCount(name);
    item.dataset.useful = String(base);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    item.id = `review-${slug}`;
    const top = item.querySelector(".review-top");
    const meta = document.createElement("div");
    meta.className = "review-meta";
    const starsEl = item.querySelector(".stars");
    if (starsEl) meta.append(starsEl);
    const actions = document.createElement("div");
    actions.className = "review-actions";
    const flagButton = document.createElement("button");
    flagButton.type = "button";
    flagButton.className = "icon-btn";
    flagButton.setAttribute("aria-pressed", "false");
    flagButton.setAttribute("aria-label", `Flag ${name}'s review`);
    flagButton.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 2h2v20H6V2zm3 1h10l-2.4 4.2L19 11.4H9V3z"/></svg>`;
    flagButton.addEventListener("click", () => {
      requireLogin(flagButton, "Log in to flag this review", () => {
        if (flagButton.getAttribute("aria-pressed") === "true") {
          showToast("You already flagged this review.");
          return;
        }
        flagButton.setAttribute("aria-pressed", "true");
        showToast("Flagged. We'll look at this review.");
      });
    });
    const usefulButton = document.createElement("button");
    usefulButton.type = "button";
    usefulButton.className = "icon-btn";
    usefulButton.setAttribute("aria-pressed", "false");
    usefulButton.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 10.2V21H3.5V10.2H8zm1.6.1 3.7-6.3c.3-.6 1.1-.8 1.7-.4.3.2.5.6.5 1V9h4.7c1.1 0 1.9 1 1.7 2.1l-1.3 6.6A2 2 0 0 1 18.7 19H9.6V10.3z"/></svg>`;
    const paintUseful = (on) => {
      usefulButton.setAttribute("aria-label", usefulLabel(base + (on ? 1 : 0)));
    };
    paintUseful(false);
    usefulButton.addEventListener("click", () => {
      requireLogin(usefulButton, "Log in to mark this review useful", () => {
        const on = usefulButton.getAttribute("aria-pressed") === "true";
        usefulButton.setAttribute("aria-pressed", String(!on));
        paintUseful(!on);
      });
    });
    const shareButton = document.createElement("button");
    shareButton.type = "button";
    shareButton.className = "icon-btn";
    shareButton.setAttribute("aria-label", `Share ${name}'s review`);
    shareButton.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 5.5 12.6 6.9 16.2 10.5H9a5 5 0 0 0-5 5V19h2v-3.5a3 3 0 0 1 3-3h7.2l-3.6 3.6L14 17.5 20 11.5 14 5.5z"/></svg>`;
    shareButton.addEventListener("click", async () => {
      const link = `${location.href.split("#")[0]}#${item.id}`;
      const copied = await copyText(link);
      showToast(copied ? "Copied" : "Couldn't copy that link.");
    });
    actions.append(flagButton, usefulButton, shareButton);
    meta.append(actions);
    top?.append(meta);
  });

  const breakdown = document.createElement("div");
  breakdown.className = "breakdown";
  score.after(breakdown);
  const tools = document.createElement("div");
  tools.className = "review-tools";
  list.before(tools);
  const empty = document.createElement("p");
  empty.className = "review-empty";
  empty.hidden = true;
  empty.textContent = "No reviews with that score.";
  list.after(empty);

  const server = list.dataset.server === "1";
  let serverCounts = null;
  try { serverCounts = server ? JSON.parse(list.dataset.counts || "{}") : null; } catch (e) { serverCounts = null; }
  const go = (o) => {
    const u = new URL(list.dataset.base || location.pathname, location.origin);
    const v = { stars: Number(list.dataset.stars || 0), sort: list.dataset.sort || "new", ...o };
    if (v.stars) u.searchParams.set("stars", v.stars);
    if (v.sort && v.sort !== "new") u.searchParams.set("sort", v.sort);
    location.href = u.pathname + u.search + "#main";
  };
  let starFilter = server ? Number(list.dataset.stars || 0) : 0;
  let sortMode = server ? ({ new: "newest", old: "latest", best: "best" }[list.dataset.sort] || "newest") : "newest";
  const sorts = [
    ["newest", "Newest"],
    ["latest", "Latest"],
    ["best", "Best"]
  ];
  const sortButtons = sorts.map(([mode, label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sort-btn";
    button.textContent = label;
    button.addEventListener("click", () => {
      if (server) { go({ sort: { newest: "new", latest: "old", best: "best" }[mode] }); return; }
      sortMode = mode;
      applyReviews();
    });
    tools.append(button);
    return button;
  });
  const add = document.createElement("button");
  add.type = "button";
  add.className = "btn btn-mint";
  add.textContent = "Add review";
  tools.append(add);

  function counts() {
    if (serverCounts) return { 1: +serverCounts[1] || 0, 2: +serverCounts[2] || 0, 3: +serverCounts[3] || 0, 4: +serverCounts[4] || 0, 5: +serverCounts[5] || 0 };
    const tally = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    items.forEach((item) => {
      const stars = Number(item.dataset.stars);
      if (tally[stars] != null) tally[stars] += 1;
    });
    return tally;
  }

  function paintBreakdown() {
    const tally = counts();
    const max = Math.max(...Object.values(tally), 1);
    breakdown.innerHTML = "";
    for (let stars = 5; stars >= 1; stars -= 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bar-row" + (starFilter === stars ? " is-on" : "");
      button.setAttribute("aria-pressed", String(starFilter === stars));
      const count = tally[stars];
      const off = "★".repeat(5 - stars);
      button.innerHTML = `<span class="bar-stars" aria-hidden="true">${"★".repeat(stars)}${off ? `<span class="off">${off}</span>` : ""}</span><span class="bar-track"><span class="bar-fill" style="width:${(count / max) * 100}%"></span></span><span class="bar-count">${count}</span>`;
      const starWord = `${stars} star${stars === 1 ? "" : "s"}`;
      button.setAttribute("aria-label", starFilter === stars
        ? `Showing ${count} review${count === 1 ? "" : "s"} with ${starWord}. Show every score.`
        : `${count} review${count === 1 ? "" : "s"} with ${starWord}. Show only these.`);
      button.addEventListener("click", () => {
        if (server) { go({ stars: starFilter === stars ? 0 : stars }); return; }
        starFilter = starFilter === stars ? 0 : stars;
        applyReviews();
      });
      breakdown.append(button);
    }
  }

  function applyReviews() {
    if (server) {
      empty.hidden = true;
      sortButtons.forEach((button, index) => button.classList.toggle("is-on", sorts[index][0] === sortMode));
      paintBreakdown();
      return;
    }
    const sorted = [...items].sort((a, b) => {
      const aStars = Number(a.dataset.stars);
      const bStars = Number(b.dataset.stars);
      const aDate = Number(a.dataset.date);
      const bDate = Number(b.dataset.date);
      if (sortMode === "best" && aStars !== bStars) return bStars - aStars;
      if (sortMode === "latest") return aDate - bDate;
      return bDate - aDate;
    });
    let shown = 0;
    sorted.forEach((item) => {
      const hide = starFilter && Number(item.dataset.stars) !== starFilter;
      item.hidden = hide;
      if (!hide) shown += 1;
      list.append(item);
    });
    empty.hidden = shown > 0;
    sortButtons.forEach((button, index) => {
      button.classList.toggle("is-on", sorts[index][0] === sortMode);
    });
    paintBreakdown();
  }

  applyReviews();
  add.addEventListener("click", () => openReviewModal(add));
}

const COUNTRIES = ["United Kingdom", "Ireland", "France", "Germany", "Spain", "Italy", "Netherlands", "Belgium", "Portugal", "Poland", "Sweden", "Norway", "Denmark", "Finland", "Switzerland", "Austria", "United States", "Canada", "Australia", "New Zealand", "India", "Pakistan", "Nigeria", "South Africa", "United Arab Emirates", "Singapore", "Japan", "Brazil", "Mexico", "China"];

function passwordChecks(value) {
  return {
    length: value.length >= 12,
    lower: /[a-z]/.test(value),
    upper: /[A-Z]/.test(value),
    number: /\d/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value)
  };
}

let memberEmail = "";
let loginPending = null;

function showToast(message) {
  let toast = document.querySelector("[data-toast]");
  if (!toast) {
    toast = document.createElement("p");
    toast.className = "toast";
    toast.dataset.toast = "";
    toast.setAttribute("role", "status");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.hidden = true; }, 2200);
}

function copyText(value) {
  const area = document.createElement("textarea");
  area.value = value;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "0";
  area.style.opacity = "0";
  document.body.append(area);
  area.focus();
  area.select();
  area.setSelectionRange(0, value.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { ok = false; }
  area.remove();
  if (ok) return Promise.resolve(true);
  if (!navigator.clipboard?.writeText) return Promise.resolve(false);
  return navigator.clipboard.writeText(value).then(() => true).catch(() => false);
}

function requireLogin(button, title, action) {
  if (memberEmail) {
    action();
    return;
  }
  openLoginModal(button, title, action);
}

function openLoginModal(returnFocus, title, action) {
  let modal = document.querySelector("[data-login-modal]");
  if (!modal) {
    modal = document.createElement("div");
    modal.className = "modal";
    modal.dataset.loginModal = "";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="login-dialog-title">
        <button class="modal-close" type="button" data-close>Close</button>
        <p class="eyebrow">Members</p>
        <h2 id="login-dialog-title">Log in</h2>
        <form data-login-form>
          <label>Email<input name="email" type="email" required autocomplete="username"></label>
          <label>Password<input name="password" type="password" required autocomplete="current-password"></label>
          <p class="form-error" data-error hidden></p>
          <div class="modal-actions"><button class="btn btn-mint" type="submit">Log in</button></div>
        </form>
      </div>`;
    document.body.append(modal);
    const form = modal.querySelector("[data-login-form]");
    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.closest("[data-close]")) closeLoginModal();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = String(form.elements.namedItem("email").value || "").trim();
      const password = form.elements.namedItem("password").value;
      const slot = form.querySelector("[data-error]");
      let error = "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) error = "Enter the email on your account.";
      else if (!password) error = "Enter your password.";
      slot.hidden = !error;
      slot.textContent = error;
      if (error) return;
      memberEmail = email;
      const next = loginPending;
      closeLoginModal();
      next?.();
    });
  }
  const form = modal.querySelector("[data-login-form]");
  form.reset();
  const slot = form.querySelector("[data-error]");
  slot.hidden = true;
  slot.textContent = "";
  modal.querySelector("#login-dialog-title").textContent = title;
  loginPending = action;
  modal._returnFocus = returnFocus;
  modal.hidden = false;
  document.body.classList.add("is-locked");
  form.elements.namedItem("email").focus();
}

function closeLoginModal() {
  const modal = document.querySelector("[data-login-modal]");
  if (!modal) return;
  loginPending = null;
  modal.hidden = true;
  document.body.classList.remove("is-locked");
  modal._returnFocus?.focus();
}

function openReviewModal(returnFocus) {
  let modal = document.querySelector("[data-review-modal]");
  if (!modal) {
    modal = document.createElement("div");
    modal.className = "modal";
    modal.dataset.reviewModal = "";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="review-dialog-title">
        <button class="modal-close" type="button" data-close>Close</button>
        <p class="eyebrow">Add a review</p>
        <h2 id="review-dialog-title">Write the review</h2>
        <ol class="step-pips">
          <li data-pip="1" aria-current="step">1 Review</li>
          <li data-pip="2">2 Sign up</li>
        </ol>
        <form data-review-form>
          <fieldset data-step="1">
            <label>Title<input name="title" required maxlength="120" autocomplete="off"></label>
            <label>Date of experience<input name="experience" type="date" required></label>
            <label>Review<textarea name="body" required minlength="20" rows="5"></textarea></label>
            <p class="form-error" data-error hidden></p>
            <div class="modal-actions"><button class="btn btn-mint" type="submit">Continue</button></div>
          </fieldset>
          <fieldset data-step="2" hidden disabled>
            <p>Create an account so readers can see who is behind the review.</p>
            <label>First name<input name="first" required autocomplete="given-name"></label>
            <label>Last name<input name="last" required autocomplete="family-name"></label>
            <label>Date of birth<input name="dob" type="date" required autocomplete="bday"></label>
            <label>Country of residence<select name="country" required><option value="">Country of residence</option>${COUNTRIES.map((country) => `<option>${country}</option>`).join("")}</select></label>
            <label>Email<input name="email" type="email" required autocomplete="email"></label>
            <label>Password<span class="password-line"><input name="password" type="password" required autocomplete="new-password"><button class="sort-btn" type="button" data-show-password>Show</button></span></label>
            <ul class="password-rules">
              <li data-rule="length">At least 12 characters</li>
              <li data-rule="lower">A lowercase letter</li>
              <li data-rule="upper">An uppercase letter</li>
              <li data-rule="number">A number</li>
              <li data-rule="symbol">A symbol</li>
            </ul>
            <p class="form-error" data-error hidden></p>
            <div class="modal-actions">
              <button class="btn btn-ghost" type="button" data-back>Back</button>
              <button class="btn btn-mint" type="submit">Create account</button>
            </div>
          </fieldset>
          <div data-step="done" hidden>
            <p>Thanks. We have the review. It stays off the page until the identity check clears.</p>
            <div class="modal-actions"><button class="btn btn-mint" type="button" data-close>Done</button></div>
          </div>
        </form>
      </div>`;
    document.body.append(modal);
    const form = modal.querySelector("[data-review-form]");
    const password = form.querySelector("[name=password]");
    const today = new Date().toISOString().slice(0, 10);
    form.querySelector("[name=experience]").max = today;
    form.querySelector("[name=dob]").max = today;
    modal.querySelector("[data-show-password]").addEventListener("click", () => {
      const show = password.type === "password";
      password.type = show ? "text" : "password";
      modal.querySelector("[data-show-password]").textContent = show ? "Hide" : "Show";
    });
    password.addEventListener("input", () => {
      const checks = passwordChecks(password.value);
      modal.querySelectorAll("[data-rule]").forEach((item) => {
        item.classList.toggle("is-met", checks[item.dataset.rule]);
      });
    });
    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.closest("[data-close]")) closeReviewModal();
    });
    form.querySelector("[data-back]").addEventListener("click", () => showReviewStep(modal, 1));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const step = modal.querySelector("[data-step='2']").hidden ? 1 : 2;
      if (step === 1) {
        const error = reviewStepError(form);
        const slot = modal.querySelector("[data-step='1'] [data-error]");
        slot.hidden = !error;
        slot.textContent = error || "";
        if (!error) showReviewStep(modal, 2);
        return;
      }
      const error = signupStepError(form);
      const slot = modal.querySelector("[data-step='2'] [data-error]");
      slot.hidden = !error;
      slot.textContent = error || "";
      if (error) return;
      password.value = "";
      showReviewStep(modal, "done");
    });
  }
  const form = modal.querySelector("[data-review-form]");
  form.reset();
  modal.querySelectorAll("[data-rule]").forEach((item) => item.classList.remove("is-met"));
  modal.querySelectorAll("[data-error]").forEach((item) => { item.hidden = true; item.textContent = ""; });
  const password = form.querySelector("[name=password]");
  password.type = "password";
  modal.querySelector("[data-show-password]").textContent = "Show";
  modal.hidden = false;
  document.body.classList.add("is-locked");
  showReviewStep(modal, 1);
  form.querySelector("[name=title]").focus();
  modal.dataset.returnFocus = "1";
  modal._returnFocus = returnFocus;
}

function fieldValue(form, name) {
  return form.elements.namedItem(name);
}

function reviewStepError(form) {
  const title = String(fieldValue(form, "title").value || "").trim();
  const body = String(fieldValue(form, "body").value || "").trim();
  const experience = fieldValue(form, "experience").value;
  const today = new Date().toISOString().slice(0, 10);
  if (!title) return "Add a title.";
  if (!experience) return "Add the date of the experience.";
  if (experience > today) return "The date of experience cannot be in the future.";
  if (body.length < 20) return "Write at least a short paragraph.";
  return "";
}

function signupStepError(form) {
  const first = String(fieldValue(form, "first").value || "").trim();
  const last = String(fieldValue(form, "last").value || "").trim();
  const dob = fieldValue(form, "dob").value;
  const today = new Date().toISOString().slice(0, 10);
  const email = String(fieldValue(form, "email").value || "").trim();
  const password = fieldValue(form, "password").value;
  const checks = passwordChecks(password);
  if (!first || !last) return "Add your first and last name.";
  if (!dob) return "Add your date of birth.";
  if (dob > today) return "The date of birth cannot be in the future.";
  if (!fieldValue(form, "country").value) return "Choose a country of residence.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email.";
  if (Object.values(checks).some((ok) => !ok)) return "Choose a stronger password.";
  if (password.toLowerCase() === email.toLowerCase()) return "Use a password that is not your email.";
  return "";
}

function showReviewStep(modal, step) {
  const one = modal.querySelector("[data-step='1']");
  const two = modal.querySelector("[data-step='2']");
  one.hidden = step !== 1;
  two.hidden = step !== 2;
  one.disabled = step !== 1;
  two.disabled = step !== 2;
  modal.querySelector("[data-step='done']").hidden = step !== "done";
  modal.querySelector("[data-pip='1']").setAttribute("aria-current", step === 1 ? "step" : "false");
  modal.querySelector("[data-pip='2']").setAttribute("aria-current", step === 2 ? "step" : "false");
  const title = modal.querySelector("#review-dialog-title");
  title.textContent = step === 2 ? "Sign up" : step === "done" ? "Held for a check" : "Write the review";
  if (step === 2) modal.querySelector("[name=first]").focus();
}

function closeReviewModal() {
  const modal = document.querySelector("[data-review-modal]");
  if (!modal) return;
  modal.hidden = true;
  document.body.classList.remove("is-locked");
  modal._returnFocus?.focus();
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (document.querySelector("[data-login-modal]:not([hidden])")) closeLoginModal();
  else if (document.querySelector("[data-review-modal]:not([hidden])")) closeReviewModal();
});

initReviewBoard();

const demo = document.querySelector("[data-demo]");
demo?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(demo);
  const name = String(data.get("name") || "there").trim();
  demo.hidden = true;
  const thanks = document.querySelector("[data-demo-thanks]");
  thanks.hidden = false;
  thanks.querySelector("[data-demo-name]").textContent = name;
});

// how-it-works row: each card is keyboard-focusable so focus expands it like hover
document.querySelectorAll(".gate-grid li").forEach((li) => { li.tabIndex = 0; });

/* Business data (incl. is_manual) for profile pages: GET /api/business/{id} → window.TR_BUSINESS + "tr:business" event. */
(function () {
  var id = document.body && document.body.getAttribute("data-site");
  if (!id || !window.fetch) return;
  window.TR_BUSINESS_READY = fetch("/api/business/" + encodeURIComponent(id), { credentials: "omit" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      var b = d && d.business ? d.business : null;
      window.TR_BUSINESS = b;
      if (b) document.body.setAttribute("data-is-manual", String(!!b.is_manual));
      try { document.dispatchEvent(new CustomEvent("tr:business", { detail: b })); } catch (e) {}
      return b;
    }).catch(function () { return null; });
})();

/* Reviewer photos on server-rendered reviews: initials first, the photo swaps in once it loads. */
(function () {
  const els = document.querySelectorAll(".avatar[data-av]");
  if (!els.length) return;
  const load = (el) => {
    const img = new Image();
    img.alt = ""; img.width = 96; img.height = 96; img.decoding = "async";
    img.onload = () => { el.textContent = ""; el.classList.add("avatar-photo"); el.append(img); };
    img.src = el.getAttribute("data-av");
    el.removeAttribute("data-av");
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } }), { rootMargin: "300px" });
    els.forEach((el) => io.observe(el));
  } else els.forEach(load);
})();
