/* VoiceFlow chat widget + lead collector — deploy build 2026-12-18
   Self-contained, no dependencies, no cookies, no API keys.
   Leads post to the owner's Google Form "Website chat leads — all domains"
   (formResponse, no-cors). Rule-based answers only; a human replies by email.
   Config: auto-detected per hostname below, or window.VF_CHAT_CONFIG override. */
(function () {
  "use strict";
  if (window.__vfChatLoaded) return;
  window.__vfChatLoaded = true;

  var ENDPOINT = "https://docs.google.com/forms/d/e/1FAIpQLScKtjSRNRr6VTK7NWegWBil7txn8pdsh4PRBhz0RMr6qgrzcA/formResponse";
  var ENTRY = {
    name: "entry.1242133405", email: "entry.1497724087", phone: "entry.1941539714",
    website: "entry.1318793340", interest: "entry.2095037025", message: "entry.14267107",
    page: "entry.1363023742", source: "entry.296872034", consent: "entry.1736247218"
  };
  var CONSENT = "Contact me about my enquiry by email or phone";

  /* Per-domain identity. email = published domain@ address where delivery is
     verified; empty string hides the mailto fallback (never invent one). */
  var SITES = {
    "sipuesco.com":            { name: "SIPUES CO", color: "#0f766e", email: "domain@sipuesco.com", tag: "Web apps, software & e-commerce for local businesses", ask: "Tell me about your project — or tap a topic below." },
    "bixmd.com":               { name: "BixMD", color: "#1d4ed8", email: "domain@bixmd.com", tag: "Denial management for medical practices", ask: "Questions about denials, audits or pricing? I can collect your details for a callback." },
    "biothrone.com":           { name: "BioThrone", color: "#047857", email: "domain@biothrone.com", tag: "Eco-friendly toilet freshener, made in USA", ask: "Want ordering, wholesale or product info? Leave your details and we'll reply." },
    "bamboopulp.com":          { name: "BambooPulp", color: "#4d7c0f", email: "domain@bamboopulp.com", tag: "Bamboo pulp, explained with sources", ask: "Sourcing, private label or research questions — leave your details." },
    "casilleroenlinea.com":    { name: "CasilleroEnLinea", color: "#b45309", email: "domain@casilleroenlinea.com", tag: "Casillero virtual y logística", lang: "es", ask: "¿Preguntas sobre tarifas, envíos o tu casillero? Déjame tus datos." },
    "keycryptosafe.com":       { name: "KeyCryptoSafe", color: "#7c3aed", email: "", tag: "Offline crypto key storage", ask: "Product or ordering questions? Leave your details and we'll reply by email." },
    "need-taxi.com":           { name: "Need-Taxi", color: "#ca8a04", email: "domain@need-taxi.com", tag: "Taxi & transfer comparisons", ask: "Need a ride quote or partner info? Leave your details." },
    "orlandovacationshome.com":{ name: "Orlando Vacations Home", color: "#0369a1", email: "domain@orlandovacationshome.com", tag: "Orlando vacation home guide", ask: "Planning an Orlando stay or listing a home? Leave your details." },
    "tissuepaperapp.com":      { name: "TissuePaper App", color: "#0e7490", email: "domain@tissuepaperapp.com", tag: "Compare tissue paper true cost", ask: "Vendor, wholesale or app questions? Leave your details." },
    "tissuepaper.app":         { name: "TissuePaper App", color: "#0e7490", email: "domain@tissuepaper.app", tag: "Compare tissue paper true cost", ask: "Vendor, wholesale or app questions? Leave your details." },
    "consumertissuepaper.com": { name: "ConsumerTissuePaper.com", color: "#166534", email: "domain@consumertissuepaper.com", tag: "Independent guide — domain available for acquisition", ask: "Interested in acquiring this domain, or a tissue-industry question? Leave your details." }
  };
  var BUY = ["buybathroomtissue.com","buyfacialtissue.com","buyjumbotoiletpaper.com","buypaperdispenser.com","buypapernapkin.com","buypapernapkins.com","buypapertoilet.com","buypapertowels.com","buytissuepaper.com"];
  BUY.forEach(function (d) {
    var label = d.replace(".com", "").replace(/^buy/, "Buy ").replace(/([a-z])([A-Z])/g, "$1 $2");
    SITES[d] = { name: d, color: "#166534", email: "domain@" + d, tag: "US brands, buying guides & true-cost tools",
      ask: "Buying in bulk, wholesale, or interested in this domain? Leave your details and we'll reply." };
  });

  var host = location.hostname.replace(/^www\./, "");
  var cfg = Object.assign({ name: host, color: "#0f766e", email: "", tag: "", ask: "How can we help? Leave your details and we'll reply by email." },
    SITES[host] || {}, window.VF_CHAT_CONFIG || {});
  var es = cfg.lang === "es" || (document.documentElement.lang || "").indexOf("es") === 0;
  var T = es ? {
    open: "Abrir chat", close: "Cerrar chat", title: "Chat", sub: "Asistente automático — respondemos por correo",
    send: "Enviar", ph: "Escribe aquí…", skip: "Omitir", yes: "Sí, enviar", restart: "Nueva consulta",
    qName: "¿Tu nombre?", qEmail: "¿Tu correo electrónico?", qPhone: "¿Tu teléfono? (opcional)",
    qMsg: "Cuéntame en una frase qué necesitas.", badEmail: "Ese correo no parece válido — ¿lo revisas?",
    consent: "Al enviar aceptas que te contactemos sobre tu consulta por correo o teléfono.",
    done: "¡Gracias! Tu mensaje fue enviado. Te responderemos por correo.",
    fail: "No pude enviarlo automáticamente.", mail: "Enviar por correo",
    interests: ["Cotización / precios", "Pregunta de producto", "Alianza / mayorista", "Adquirir este dominio", "Soporte", "Otro"]
  } : {
    open: "Open chat", close: "Close chat", title: "Chat", sub: "Automated assistant — we reply by email",
    send: "Send", ph: "Type here…", skip: "Skip", yes: "Yes, send it", restart: "New enquiry",
    qName: "What's your name?", qEmail: "What's your email address?", qPhone: "Phone number? (optional)",
    qMsg: "In one line, what do you need?", badEmail: "That email doesn't look valid — mind checking it?",
    consent: "By sending, you agree we may contact you about your enquiry by email or phone.",
    done: "Thanks! Your message was sent. We'll reply by email.",
    fail: "I couldn't send that automatically.", mail: "Send by email instead",
    interests: ["Quote / pricing", "Product question", "Partnership / wholesale", "Acquire this domain", "Support", "Other"]
  };
  /* Form Interest values are fixed English options; map ES labels back. */
  var INTEREST_VALUES = ["Quote / pricing", "Product question", "Partnership / wholesale", "Acquire this domain", "Support", "Other"];

  var css = [
    "#vf-bubble{position:fixed;right:18px;bottom:18px;z-index:2147483000;width:56px;height:56px;border-radius:50%;border:0;cursor:pointer;background:" + cfg.color + ";color:#fff;box-shadow:0 6px 24px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center}",
    "#vf-bubble:focus-visible,#vf-panel button:focus-visible,#vf-panel input:focus-visible{outline:3px solid #111;outline-offset:2px}",
    "#vf-panel{position:fixed;right:18px;bottom:86px;z-index:2147483000;width:min(360px,calc(100vw - 24px));max-height:min(560px,calc(100dvh - 110px));display:none;flex-direction:column;background:#fff;color:#111;border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,.32);overflow:hidden;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}",
    "#vf-panel.open{display:flex}",
    "#vf-head{background:" + cfg.color + ";color:#fff;padding:14px 16px}",
    "#vf-head b{display:block;font-size:16px}#vf-head span{font-size:12.5px;opacity:.92}",
    "#vf-log{padding:14px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;background:#f6f7f8}",
    ".vf-msg{max-width:86%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-break:break-word}",
    ".vf-bot{background:#fff;border:1px solid #e2e5e8;align-self:flex-start;border-bottom-left-radius:4px}",
    ".vf-me{background:" + cfg.color + ";color:#fff;align-self:flex-end;border-bottom-right-radius:4px}",
    "#vf-quick{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px;background:#f6f7f8}",
    "#vf-quick button{min-height:40px;padding:8px 12px;border-radius:999px;border:1.5px solid " + cfg.color + ";background:#fff;color:#111;cursor:pointer;font:inherit;font-size:13.5px}",
    "#vf-form{display:flex;gap:8px;padding:10px;border-top:1px solid #e2e5e8;background:#fff}",
    "#vf-input{flex:1;min-height:44px;padding:10px 12px;border:1.5px solid #c9ced4;border-radius:10px;font:inherit;min-width:0}",
    "#vf-send{min-height:44px;padding:10px 16px;border:0;border-radius:10px;background:" + cfg.color + ";color:#fff;cursor:pointer;font:inherit;font-weight:600}",
    "#vf-foot{padding:8px 14px 12px;font-size:12px;color:#555;background:#fff}",
    "#vf-foot a{color:" + cfg.color + "}",
    "@media (prefers-reduced-motion:reduce){#vf-panel,#vf-bubble{transition:none}}"
  ].join("\n");

  var style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);

  var bubble = document.createElement("button");
  bubble.id = "vf-bubble"; bubble.type = "button"; bubble.setAttribute("aria-label", T.open);
  bubble.setAttribute("aria-expanded", "false");
  bubble.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" fill="currentColor"/></svg>';

  var panel = document.createElement("section");
  panel.id = "vf-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", cfg.name + " " + T.title);
  panel.innerHTML =
    '<div id="vf-head"><b></b><span></span></div>' +
    '<div id="vf-log" aria-live="polite"></div><div id="vf-quick"></div>' +
    '<form id="vf-form"><input id="vf-input" autocomplete="off" maxlength="500"><button id="vf-send" type="submit"></button></form>' +
    '<div id="vf-foot"></div>';
  panel.querySelector("#vf-head b").textContent = cfg.name;
  panel.querySelector("#vf-head span").textContent = T.sub + (cfg.tag ? " · " + cfg.tag : "");
  panel.querySelector("#vf-send").textContent = T.send;
  var input = panel.querySelector("#vf-input"); input.placeholder = T.ph;
  var log = panel.querySelector("#vf-log"), quick = panel.querySelector("#vf-quick"), foot = panel.querySelector("#vf-foot");
  foot.textContent = T.consent + (cfg.email ? " " : "");
  if (cfg.email) {
    var a = document.createElement("a"); a.href = "mailto:" + cfg.email; a.textContent = cfg.email; foot.appendChild(a);
  }
  document.body.appendChild(bubble); document.body.appendChild(panel);

  var lead = { interest: "", name: "", email: "", phone: "", message: "" };
  var step = "interest", started = Date.now(), greeted = false;

  function say(text, mine) {
    var d = document.createElement("div");
    d.className = "vf-msg " + (mine ? "vf-me" : "vf-bot"); d.textContent = text;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  }
  function setQuick(labels, fn) {
    quick.innerHTML = "";
    (labels || []).forEach(function (label, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = label;
      b.addEventListener("click", function () { fn(label, i); });
      quick.appendChild(b);
    });
  }
  function askInterest() {
    step = "interest";
    setQuick(T.interests, function (label, i) { pickInterest(i, label); });
  }
  function pickInterest(i, label) {
    lead.interest = INTEREST_VALUES[i]; say(label, true); setQuick([]);
    step = "name"; say(T.qName); input.focus();
  }
  function summary() {
    return [lead.interest, lead.name, lead.email, lead.phone, lead.message].filter(Boolean).join("\n");
  }
  function submit() {
    step = "sending"; setQuick([]);
    var body = new URLSearchParams();
    body.set(ENTRY.name, lead.name); body.set(ENTRY.email, lead.email);
    body.set(ENTRY.phone, lead.phone); body.set(ENTRY.website, host);
    body.set(ENTRY.interest, lead.interest); body.set(ENTRY.message, lead.message);
    body.set(ENTRY.page, location.href);
    body.set(ENTRY.source, "chat-widget" + (location.search ? " " + location.search.slice(0, 200) : ""));
    body.set(ENTRY.consent, CONSENT);
    fetch(ENDPOINT, { method: "POST", mode: "no-cors", body: body })
      .then(function () { step = "done"; say(T.done); setQuick([T.restart], restart); })
      .catch(function () {
        step = "done"; say(T.fail);
        if (cfg.email) {
          var href = "mailto:" + cfg.email + "?subject=" + encodeURIComponent(lead.interest + " — " + host) +
            "&body=" + encodeURIComponent(summary());
          setQuick([T.mail, T.restart], function (label) {
            if (label === T.mail) location.href = href; else restart();
          });
        } else setQuick([T.restart], restart);
      });
  }
  function restart() {
    lead = { interest: "", name: "", email: "", phone: "", message: "" };
    say(cfg.ask); askInterest(); input.focus();
  }
  function faq(text) {
    var t = text.toLowerCase();
    if (/(price|pricing|cost|quote|precio|cotiza)/.test(t))
      return es ? "Los precios dependen del alcance — déjame tus datos y te enviamos una cotización." :
        "Pricing depends on scope — leave your details here and we'll send a proper quote.";
    if (/(acquire|buy (this|the) domain|domain for sale|adquirir|comprar.*dominio)/.test(t))
      return es ? "Este dominio puede estar disponible para adquisición. Déjame tus datos y tu oferta o pregunta." :
        "This domain may be available for acquisition. Leave your details and your offer or question.";
    if (/(wholesale|bulk|partner|mayorista|alianza)/.test(t))
      return es ? "Trabajamos con socios y mayoristas — déjame tus datos y te contactamos." :
        "We work with partners and wholesale buyers — leave your details and we'll reach out.";
    if (/(email|contact|phone|call|correo|contacto|teléfono)/.test(t))
      return cfg.email ? (es ? "Puedes escribirnos a " : "You can email us at ") + cfg.email +
        (es ? " — o deja tu mensaje aquí." : " — or leave your message right here.") :
        (es ? "Déjame tu mensaje aquí y te respondemos por correo." : "Leave your message here and we'll reply by email.");
    return null;
  }
  function handle(text) {
    text = (text || "").trim().slice(0, 500);
    if (!text) return;
    say(text, true);
    if (step === "interest") {
      var ans = faq(text); if (ans) say(ans);
      lead.message = text; step = "name";
      say((es ? "Para responderte, " : "So we can reply — ") + T.qName); setQuick([]); return;
    }
    if (step === "name") { lead.name = text; step = "email"; say(T.qEmail); return; }
    if (step === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) { say(T.badEmail); return; }
      lead.email = text; step = "phone"; say(T.qPhone);
      setQuick([T.skip], function () { say(T.skip, true); setQuick([]); step = "message"; say(T.qMsg); });
      return;
    }
    if (step === "phone") { lead.phone = text; setQuick([]); step = "message"; say(T.qMsg); return; }
    if (step === "message") {
      lead.message = lead.message ? lead.message + " — " + text : text;
      step = "confirm"; say(summary() + "\n\n" + T.consent);
      setQuick([T.yes], function () { say(T.yes, true); submit(); });
      return;
    }
  }
  panel.querySelector("#vf-form").addEventListener("submit", function (e) {
    e.preventDefault(); var v = input.value; input.value = ""; handle(v);
  });
  function toggle(open) {
    panel.classList.toggle("open", open);
    bubble.setAttribute("aria-expanded", String(open));
    bubble.setAttribute("aria-label", open ? T.close : T.open);
    if (open && !greeted) { greeted = true; say(cfg.ask); askInterest(); }
    if (open) input.focus();
  }
  bubble.addEventListener("click", function () { toggle(!panel.classList.contains("open")); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("open")) { toggle(false); bubble.focus(); }
  });
})();
