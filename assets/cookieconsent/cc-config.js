/* TrustReviews.io cookie consent configuration.
   Built on orestbida/cookieconsent v3.3.0 (MIT) - loaded from cookieconsent.umd.js (self-hosted).
   Load order: cookieconsent.umd.js, then this file (both with `defer`). */
(function () {
  "use strict";

  /* ---- Google Consent Mode v2: defaults = denied until the visitor chooses.
     Harmless if no Google tag is present; required before any gtag/GTM loads. */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  if (!window.__trCmDefault) {
    window.__trCmDefault = true;
    gtag("consent", "default", {
      ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
      analytics_storage: "denied", functionality_storage: "denied",
      personalization_storage: "denied", security_storage: "granted",
      wait_for_update: 500
    });
    gtag("set", "ads_data_redaction", true);
  }
  function syncGoogle() {
    var CC = window.CookieConsent; if (!CC) return;
    var s = CC.acceptedCategory("statistics"), m = CC.acceptedCategory("marketing"), p = CC.acceptedCategory("preferences");
    gtag("consent", "update", {
      analytics_storage: s ? "granted" : "denied",
      ad_storage: m ? "granted" : "denied",
      ad_user_data: m ? "granted" : "denied",
      ad_personalization: m ? "granted" : "denied",
      functionality_storage: p ? "granted" : "denied",
      personalization_storage: p ? "granted" : "denied"
    });
    window.dataLayer.push({ event: "cookie_consent_update", cc_statistics: s, cc_marketing: m, cc_preferences: p });
  }

  /* ---- Wordmark: original inline SVG cookie + "CookieConsent" text ---- */
  var COOKIE_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path fill="#14e5c5" d="M12 2a10 10 0 1 0 10 10 3.2 3.2 0 0 1-3.6-3.2A3.2 3.2 0 0 1 15 5.4 3.4 3.4 0 0 1 12 2z"/>' +
    '<circle cx="8" cy="9" r="1.5" fill="#0c3035"/><circle cx="7.6" cy="14.6" r="1.3" fill="#0c3035"/>' +
    '<circle cx="12.4" cy="12.2" r="1.1" fill="#0c3035"/><circle cx="12.6" cy="17.4" r="1.4" fill="#0c3035"/>' +
    '<circle cx="17" cy="14.8" r="1.1" fill="#0c3035"/></svg>';
  var WORDMARK = '<span class="ccw" role="img" aria-label="CookieConsent">' + COOKIE_SVG +
    '<span class="ccw-text" aria-hidden="true"><b>Cookie</b><i>Consent</i></span></span>';
  function titled(t) { return WORDMARK + '<span class="ccw-title">' + t + '</span>'; }

  var COOKIE_POLICY = "/privacy#cookies"; // change if the cookie policy lives elsewhere
  var SITE = location.hostname.replace(/^www\./, "");

  /* No floating button: preferences reopen from the footer "Cookie settings" link. */
  /* Any element with data-cc-settings (e.g. footer link) opens preferences */
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-cc-settings]");
    if (el && window.CookieConsent) { e.preventDefault(); window.CookieConsent.showPreferences(); }
  });

  function start() {
    var CC = window.CookieConsent;
    if (!CC) { console.warn("[cookieconsent] library not loaded"); return; }
    CC.run({
      revision: 1,                       // bump to re-ask everyone after policy changes
      mode: "opt-in",
      autoShow: true,
      hideFromBots: true,
      disablePageInteraction: false,
      cookie: { name: "tr_cc", expiresAfterDays: 182, sameSite: "Lax", useLocalStorage: false },
      guiOptions: {
        consentModal: { layout: "bar inline", position: "bottom", equalWeightButtons: true, flipButtons: false },
        preferencesModal: { layout: "box", position: "right", equalWeightButtons: true, flipButtons: false }
      },
      categories: {
        necessary: { enabled: true, readOnly: true },
        preferences: { enabled: false },
        statistics: {
          enabled: false,
          autoClear: { cookies: [{ name: /^_ga/ }, { name: "_gid" }, { name: /^_clck|^_clsk/ }] }
        },
        marketing: {
          enabled: false,
          autoClear: { cookies: [{ name: "_fbp" }, { name: "_fbc" }, { name: /^_gcl_/ }, { name: "_ttp" }] }
        }
      },
      onFirstConsent: function () { syncGoogle(); },
      onConsent: function () { syncGoogle(); },
      onChange: function () { syncGoogle(); },
      language: {
        default: "en",
        translations: {
          en: {
            consentModal: {
              title: titled("This website uses cookies"),
              description:
                "We use cookies to keep " + SITE + " secure and working and, if you allow it, to remember choices such as notices you have closed. " +
                "We don't use advertising or tracking cookies today. Necessary cookies are always on. You can change or withdraw your consent at any time from <strong>Cookie settings</strong>. " +
                '<a href="' + COOKIE_POLICY + '">Read our cookie policy</a>.',
              acceptAllBtn: "Accept all",
              acceptNecessaryBtn: "Reject all",
              showPreferencesBtn: "Customise"
            },
            preferencesModal: {
              title: titled("Cookie preferences"),
              acceptAllBtn: "Accept all",
              acceptNecessaryBtn: "Reject all",
              savePreferencesBtn: "Save my choices",
              closeIconLabel: "Close cookie preferences",
              serviceCounterLabel: "Service|Services",
              sections: [
                { title: "Your privacy choices",
                  description: "Choose which kinds of cookies and similar technologies " + SITE + " may use. Your choice is saved for 6 months on this device." },
                { title: "Necessary <span class=\"pm__badge\">Always on</span>",
                  description: "Needed for the site to work: security, sign-in, load balancing and remembering this cookie choice. They cannot be switched off.",
                  linkedCategory: "necessary",
                  cookieTable: {
                    headers: { name: "Cookie", domain: "Domain", desc: "Purpose" },
                    body: [
                      { name: "dtr_sess", domain: SITE, desc: "Keeps you signed in (HttpOnly, up to 30 days)." },
                      { name: "tr_cc", domain: SITE, desc: "Stores your cookie choices (6 months)." },
                      { name: "__cf_bm, cf_clearance", domain: "Cloudflare", desc: "Bot and attack protection, incl. Turnstile on forms." }
                    ]
                  } },
                { title: "Preferences",
                  description: "Remember settings you choose, such as dismissed notices and display options, so the site works the way you like. Stored on this device only.",
                  linkedCategory: "preferences" },
                { title: "Statistics",
                  description: "Help us understand how visitors use the site so we can improve it. Not used today: nothing in this category is set.",
                  linkedCategory: "statistics",
                  cookieTable: {
                    headers: { name: "Cookie", domain: "Domain", desc: "Purpose" },
                    body: [
                      { name: "_ga, _ga_*", domain: SITE, desc: "Google Analytics, if enabled: distinguishes visitors." }
                    ]
                  } },
                { title: "Marketing",
                  description: "Used to show relevant adverts and measure campaigns. Not used today: nothing in this category is set.",
                  linkedCategory: "marketing" },
                { title: "More information",
                  description: 'Questions about how we use cookies? <a href="/contact">Contact us</a> or read our <a href="' + COOKIE_POLICY + '">cookie policy</a>.' }
              ]
            }
          }
        }
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
