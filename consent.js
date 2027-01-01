(() => {
  "use strict";
  const ID = "1012094515012936";
  const KEY = "dd-ad-consent-v1";
  const TTL = 180 * 24 * 60 * 60 * 1000;
  let active = false, started = false;
  function read() {
    try {
      const p = JSON.parse(localStorage.getItem(KEY));
      return p && ["accept","reject"].includes(p.choice) &&
        Number.isFinite(p.time) && p.time <= Date.now() &&
        Date.now() - p.time < TTL ? p.choice : null;
    } catch (_) { return null; }
  }
  function save(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({choice, time: Date.now()})); } catch (_) {}
  }
  function clearCookies() {
    for (const name of ["_fbp","_fbc"]) {
      document.cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax";
      document.cookie = name + "=; Max-Age=0; Path=/; Domain=" + location.hostname + "; SameSite=Lax";
    }
  }
  function start() {
    if (started || read() !== "accept") return;
    started = active = true;
    const q = window.fbq = function() {
      if (q.callMethod) q.callMethod.apply(q, arguments);
      else q.queue.push(arguments);
    };
    window._fbq = q;
    q.push = q; q.loaded = true; q.version = "2.0"; q.queue = [];
    q("consent", "grant");
    q("set", "autoConfig", false, ID);
    q("init", ID);
    q("track", "PageView");
    if (document.body.dataset.page === "book") {
      q("track", "ViewContent", {content_name:"Snow White for President",content_ids:["9781919226712","9781919226705"],content_type:"product_group"});
    }
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }
  const panel = document.createElement("section");
  panel.className = "consent-panel";
  panel.setAttribute("aria-labelledby","consent-title");
  panel.lang = "en";
  panel.hidden = true;
  panel.innerHTML = '<h2 id="consent-title">Your privacy choices</h2><p>With your permission, we use Meta Pixel and advertising cookies to measure ads and personalise advertising on Meta. Meta receives information about page visits and clicks to the bookseller. This choice is for adults (18+); otherwise choose Reject. You can use the entire site without accepting. <a href="/privacy/">Privacy and cookie notice</a>.</p><div class="consent-actions"><button type="button" data-choice="accept">Accept advertising cookies</button><button type="button" data-choice="reject">Reject advertising cookies</button></div>';
  document.body.appendChild(panel);
  let opener = null;
  function show(trigger) {
    opener = trigger || null;
    panel.hidden = false;
    if (trigger) panel.querySelector("button").focus();
  }
  function hide() {
    panel.hidden = true;
    if (opener) opener.focus();
    opener = null;
  }
  function stop() {
    active = false;
    if (window.fbq && started) window.fbq("consent","revoke");
    clearCookies();
    if (started) location.reload();
  }
  panel.addEventListener("click", event => {
    const button = event.target.closest("[data-choice]");
    if (!button) return;
    const choice = button.dataset.choice;
    save(choice);
    hide();
    if (choice === "accept") start();
    else stop();
  });
  document.querySelectorAll("[data-cookie-settings]").forEach(button => {
    button.hidden = false;
    button.addEventListener("click", () => show(button));
  });
  function buy(event) {
    const link = event.target.closest("a[data-edition]");
    if (!link || !active || !window.fbq) return;
    if (event.type === "auxclick" && event.button !== 1) return;
    if (read() !== "accept") { stop(); return; }
    window.fbq("trackCustom","BuyClick",{
      content_name:"Snow White for President",
      edition:link.dataset.edition,
      content_ids:[link.dataset.isbn],
      content_type:"product"
    });
  }
  document.addEventListener("click",buy);
  document.addEventListener("auxclick",buy);
  window.addEventListener("storage",event => {
    if (event.key !== KEY && event.key !== null) return;
    if (read() !== "accept") { stop(); if (!read()) show(); else hide(); }
    else { hide(); start(); }
  });
  window.addEventListener("pageshow",() => {
    if (started && read() !== "accept") stop();
  });
  const choice = read();
  if (choice === "accept") start();
  else { clearCookies(); if (!choice) show(); }
  setInterval(() => { if (started && read() !== "accept") stop(); }, 1000);
})();
