/* O nás: karty v prostoru, které se po kliknutí narovnají do okna. Běží jen na hlavním webu (ne member., academy., nabor.).
   Texty mají obě řeči v data-cs a data-en, přepnutí jazyka je jen vymění. Náhledy klipů: /app/onas/klipy.json */
(function () {
  "use strict";
  // admin videí (i na member.): načte se, až když někdo záložku otevře
  var nactiAdmin = function () { if (document.getElementById("fzOnasAdmJs")) return; var s = document.createElement("script"); s.id = "fzOnasAdmJs"; s.src = "/app/fz-onas-admin.js?v=1"; document.head.appendChild(s); };
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('[data-tab="herovid"]')) nactiAdmin(); }, true);
  if (/^(member|academy|nabor)\./.test(location.hostname) || !document.getElementById("fSpons")) return;
  var D = document, W = window, B = D.body, H = D.documentElement;
  var klid = W.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false }, mys = W.matchMedia ? matchMedia("(hover:hover) and (pointer:fine)") : { matches: false };
  var maly = function () { return innerWidth < 768; };
  var sit = navigator.connection || {}, setri = function () { return !!(sit.saveData || /(^|-)(2g|3g)$/.test(sit.effectiveType || "")); };
  var en = function () { return typeof fzLang !== "undefined" ? fzLang === "en" : H.lang === "en"; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var T = function (cs, e) { return ' data-cs="' + esc(cs) + '" data-en="' + esc(e) + '">' + esc(en() ? e : cs); };      // text prvku
  var A = function (cs, e) { return ' data-acs="' + esc(cs) + '" data-aen="' + esc(e) + '" aria-label="' + esc(en() ? e : cs) + '"'; }; // popis pro čtečky
  function rec(kde) {
    kde.querySelectorAll("[data-cs]").forEach(function (x) { x.textContent = x.getAttribute(en() ? "data-en" : "data-cs"); });
    kde.querySelectorAll("[data-acs]").forEach(function (x) { x.setAttribute("aria-label", x.getAttribute(en() ? "data-aen" : "data-acs")); });
  }
  var ico = function (d, plna) { return '<svg viewBox="0 0 24 24" aria-hidden="true" ' + (plna ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + ">" + d + "</svg>"; };
  var I = { hraj: ico('<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/>', 1), stop: ico('<rect x="6" y="4" width="4.2" height="16" rx="1.2"/><rect x="13.8" y="4" width="4.2" height="16" rx="1.2"/>', 1), x: ico('<path d="M18 6 6 18M6 6l12 12"/>'), vl: ico('<path d="m15 18-6-6 6-6"/>'), vp: ico('<path d="m9 18 6-6-6-6"/>'), zv: ico('<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.4 6.2a8.2 8.2 0 0 1 0 11.6"/>'), ti: ico('<path d="M11 5 6.5 9H3v6h3.5L11 19zM22 9.5l-5 5M17 9.5l5 5"/>'), ce: ico('<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M16 21h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>') };
  var roh = '<i class="r r1"></i><i class="r r2"></i><i class="r r3"></i><i class="r r4"></i>';

  /* ---------- data ---------- */
  var data = { klipy: [], main: [], acad: [], zapasy: [] };
  function nacti(f) {
    return new Promise(function (ok) {
      var n = 0;
      (function zkus() {
        if (typeof ghFetchPublic === "function") return Promise.resolve().then(function () { return ghFetchPublic(f); }).then(ok, function () { ok(null); });
        if (n++ > 200) return ok(null);
        setTimeout(zkus, 50);
      })();
    });
  }
  var nazev = function (s) { s = String(s || "").trim(); return !s || /\.(mp4|webm|mov|mkv)$/i.test(s) || /^[0-9a-f_-]{12,}$/i.test(s) || !/[a-zá-ž]{3}/i.test(s) ? "" : s; };
  var ROLE = { awp: "AWP", awper: "AWP", igl: "IGL", rifler: "Rifler", support: "Support", lurker: "Lurker", lurk: "Lurker", entry: "Entry fragger", "entry fragger": "Entry fragger", entryfragger: "Entry fragger", captain: "Captain", coach: "Coach" };
  function hraci(l) {
    return (Array.isArray(l) ? l : []).filter(function (p) { return p && p.name; }).map(function (p) {
      var t = String(p.type || "").toLowerCase(), r = String(p.role || "").trim(), rl = ROLE[r.toLowerCase()] || (r ? r[0].toUpperCase() + r.slice(1) : "");
      var cs = rl === "Captain" ? "Kapitán" : rl === "Coach" ? "Trenér" : rl, e = rl;
      if (t === "sub") { cs = cs ? cs + ", náhradník" : "Náhradník"; e = e ? e + ", substitute" : "Substitute"; }
      return { n: String(p.name), cs: cs, en: e, z: String(p.profile && p.profile.country || p.country || "").toLowerCase(), p: t === "coach" || t === "staff" || rl === "Coach" ? 2 : t === "sub" ? 1 : 0 };
    }).sort(function (a, b) { return a.p - b.p; });
  }
  function zapasy(m) {
    var tm = {}; (m && Array.isArray(m.teams) ? m.teams : []).forEach(function (t) { if (t) tm[t.id] = t.name; });
    return (m && Array.isArray(m.matches) ? m.matches : []).map(function (z) {
      var mp = (z && Array.isArray(z.maps) ? z.maps : []).filter(function (x) { return x && x.us != null && x.them != null && x.us !== "" && x.them !== "" && (+x.us || +x.them); });
      if (!mp.length || !(Date.parse(z.date) <= Date.now())) return null;
      var v = 0, p = 0, k = 0; mp.forEach(function (x) { k += +x.us; +x.us > +x.them ? v++ : +x.us < +x.them && p++; });
      return { d: Date.parse(z.date), s: tm[z.teamId] || "", mp: mp, kola: k, a: mp.length === 1 ? +mp[0].us : v, b: mp.length === 1 ? +mp[0].them : p, v: v > p ? 1 : v < p ? -1 : 0, scrim: z.kind === "scrim", ev: String(z.event || "") };
    }).filter(Boolean).sort(function (a, b) { return b.d - a.d; });
  }
  var den = function (t, e) { return new Date(t).toLocaleDateString(e ? "en-GB" : "cs-CZ", e ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "numeric", year: "numeric" }); };

  /* ---------- sekce ---------- */
  var S = D.createElement("section"); S.id = "fzOnas"; S.className = "fzon"; S.setAttribute("data-noi18n", ""); S.setAttribute("aria-labelledby", "fzonH");
  S.innerHTML = '<div class="fzon-in"><div class="fzon-t"><h2 id="fzonH"><span' + T("Poznej", "Meet") + "</span><br>Freezers</h2><p" +
    T("Jsme český CS2 tým s hlavní sestavou a Academy. Trénujeme každý týden a hrajeme ligy, cupy a scrimy.", "We are a Czech CS2 team with a Main lineup and an Academy. We practice every week and play leagues, cups and scrims.") +
    '</p><a class="fzon-b" href="/o-nas"></a></div><div class="fzon-scene"><div class="fzon-tilt"><div class="fzon-floor"></div></div></div></div>';
  var scena = S.querySelector(".fzon-scene"), naklon = S.querySelector(".fzon-tilt"), plocha = S.querySelector(".fzon-floor"), tl = S.querySelector(".fzon-b");
  var naOnas = function () { return B.getAttribute("data-pt-sec") === "about"; };
  function umisti() {
    var o = naOnas(), kotva = D.getElementById(o ? "about" : "fSpons"); if (!kotva) return;
    if (o ? kotva.previousElementSibling !== S : kotva.nextElementSibling !== S) o ? kotva.before(S) : kotva.after(S);
    tl.href = o ? "/nabor" : "/o-nas"; tl.setAttribute("data-cs", o ? "Přidej se k nám" : "Víc o týmu"); tl.setAttribute("data-en", o ? "Join us" : "More about the team");
    var l = plocha.querySelector(".s-l a"); if (l) { l.href = o ? "/" : "/o-nas"; l.setAttribute("data-acs", o ? "Úvod webu" : "O nás"); l.setAttribute("data-aen", o ? "Home" : "About us"); }
    rec(S);
  }
  var karta = function (mist, trida, klic, vnitrek, popis, odkaz, navrch) {
    return '<div class="fzon-s s-' + mist + '"><div class="fzon-bob"><div class="fzon-l">' + (odkaz ? '<a href="' + odkaz + '"' : '<button type="button" aria-haspopup="dialog" data-k="' + klic + '"') + ' class="fzon-c ' + trida + '"' + popis + ">" +
      '<span class="v">' + vnitrek + "</span>" + (navrch || "") + roh + (odkaz ? "</a>" : "</button>") + "</div></div></div>";
  };
  var kKlip = function (mist, i) {
    var n = nazev(data.klipy[i].name);
    return karta(mist, "fzon-k", "klip:" + i, "",  A("Přehrát klip" + (n ? " " + n : " " + (i + 1)), "Play clip" + (n ? " " + n : " " + (i + 1))), "", '<span class="pk"><span class="st"></span><span class="pl"><b>' + I.hraj + "</b>" + (n ? "<span>" + esc(n) + "</span>" : "") + "</span></span>");
  };
  var vys = function (z) { return '<span class="' + (z.v > 0 ? "win" : z.v < 0 ? "los" : "") + '">' + z.a + "</span> : " + z.b; };
  var slovo = function (z) { return z.v > 0 ? ["výhra", "win"] : z.v < 0 ? ["prohra", "loss"] : ["remíza", "draw"]; };
  var kZapas = function (mist) {
    var z = data.zapasy[0], w = slovo(z);
    return karta(mist, "fzon-z", "forma", '<span class="h"' + T("Poslední zápas", "Latest match") + '</span><span class="x"><b>' + esc(z.s || "Freezers") + "</b><em>" + vys(z) + '</em></span><span class="m"' + T(den(z.d), den(z.d, 1)) + "</span>", A("Poslední zápas: " + z.s + " " + z.a + " : " + z.b + ", " + w[0], "Latest match: " + z.s + " " + z.a + " : " + z.b + ", " + w[1]));
  };
  var kAcad = function (mist) { return karta(mist, "fzon-z", "sestava", '<span class="h">Academy</span><span class="x"><b>' + esc(data.acad.filter(function (p) { return p.p < 2; }).slice(0, 2).map(function (p) { return p.n; }).join(", ")) + '</b></span><span class="m"' + T("Celá sestava", "Full lineup") + "</span>", A("Sestava Academy", "Academy lineup")); };
  var kNabor = function (mist) { return karta(mist, "fzon-z", "", '<span class="h"' + T("Nábor", "Recruitment") + '</span><span class="x"><b' + T("Přidej se k nám", "Join us") + '</b></span><span class="m">Main, Academy</span>', A("Nábor do týmu", "Team recruitment"), "/nabor"); };
  var kWeb = function (mist) { return karta(mist, "fzon-z", "", '<span class="h">CS2</span><span class="x"><b>Freezers Esports</b></span><span class="m"' + T("Novinky", "News") + "</span>", A("Novinky", "News"), "/novinky"); };
  function vykresli() {
    var siroke = data.klipy.slice(0, 2).map(function (k, i) { return function (m) { return kKlip(m, i); }; });
    if (data.zapasy.length) siroke.push(kZapas); if (data.acad.length) siroke.push(kAcad); siroke.push(kNabor, kWeb);
    var hr = data.main.filter(function (p) { return !p.p; }); if (hr.length < 4) hr = data.main.filter(function (p) { return p.p < 2; }); hr = hr.slice(0, 7); var dl = hr.some(function (p) { return p.n.length > 10; });
    var r = hr.length ? karta("r", "fzon-j", "sestava", '<span class="h">Main</span>' + hr.map(function (p) { return '<span class="n' + (dl ? " d" : "") + '">' + esc(p.n) + "</span>"; }).join(""), A("Sestava Main a Academy: " + hr.map(function (p) { return p.n; }).join(", "), "Main and Academy lineup: " + hr.map(function (p) { return p.n; }).join(", ")))
      : karta("r", "fzon-j", "", '<span class="h"' + T("Sestava", "Lineup") + '</span><span class="n">Main</span><span class="n">Academy</span>', A("Roster", "Roster"), "/roster");
    var z8 = data.zapasy.slice(0, 8).reverse(), mx = Math.max.apply(0, z8.map(function (z) { return z.kola; }).concat(1)), vh = z8.filter(function (z) { return z.v > 0; }).length;
    var f = z8.length ? karta("f", "fzon-f", "forma", '<span class="h"><span' + T("Forma", "Form") + "</span><span" + T(vh + " z " + z8.length + " výher", vh + " of " + z8.length + " won") + '</span></span><span class="g">' + z8.map(function (z) { return '<i class="' + (z.v > 0 ? "w" : "") + '" style="--h:' + Math.max(8, Math.round(100 * z.kola / mx)) + '%"></i>'; }).join("") + "</span>", A("Forma: vyhráno " + vh + " z posledních " + z8.length + " zápasů", "Form: " + vh + " wins in the last " + z8.length + " matches"))
      : karta("f", "fzon-z", "", '<span class="h"' + T("Zápasy", "Matches") + '</span><span class="x"><b' + T("Výsledky a rozpis", "Results and schedule") + '</b></span><span class="m"></span>', A("Zápasy", "Matches"), "/zapasy");
    var l = karta("l", "fzon-g", "", '<img src="/app/freezers-logo.svg" alt="" width="648" height="568">', A("O nás", "About us"), "/o-nas");
    plocha.innerHTML = siroke[0]("a") + r + siroke[1]("b") + f + l;
    nahledy.length = 0; blizkoHotovo = false;
    umisti(); if (jeBlizko) pripravNahledy(); prehravej();
  }

  /* ---------- náhledy: načtou se, až když je sekce blízko, hrají, jen když jsou vidět ---------- */
  var mapa = null, nahledy = [], jeBlizko = false, blizkoHotovo = false, jeVidet = false;
  async function pripravNahledy() {
    if (blizkoHotovo) return; blizkoHotovo = true;
    if (!mapa) { try { mapa = (await (await fetch("/app/onas/klipy.json")).json()).klipy || {}; } catch (e) { mapa = {}; } }
    plocha.querySelectorAll(".fzon-k").forEach(function (c) {
      var k = data.klipy[+c.dataset.k.slice(5)], v = c.querySelector(".v"); if (!k || v.querySelector("video,img")) return;
      var n = mapa[k.url], vl = k.nahled, jen = klid.matches || setri(), obr = n ? "/app/onas/" + n + ".webp" : k.poster || "";
      k.obr = obr;
      if (obr) { var im = new Image(); im.alt = ""; im.decoding = "async"; im.onerror = function () { im.remove(); }; im.src = obr; v.prepend(im); }
      if (jen || (!n && !vl && obr)) return;
      var vi = D.createElement("video"); vi.muted = vi.defaultMuted = true; vi.loop = true; vi.playsInline = true; vi.setAttribute("muted", ""); vi.setAttribute("playsinline", ""); vi.tabIndex = -1; vi.disablePictureInPicture = true;
      if (vl) { vi.preload = "auto"; vi.src = vl.url; vi.onplaying = function () { vi.classList.add("jede"); }; nahledy.push(vi); }
      else if (n) { vi.preload = "auto"; vi.innerHTML = '<source src="/app/onas/' + n + '.webm" type="video/webm"><source src="/app/onas/' + n + '.mp4" type="video/mp4">'; vi.onplaying = function () { vi.classList.add("jede"); }; nahledy.push(vi); }
      else { vi.preload = "metadata"; vi.src = k.url + "#t=0.5"; vi.onloadeddata = function () { vi.classList.add("jede"); }; } // klip bez náhledu: jen snímek z videa
      v.appendChild(vi);
    });
    prehravej();
  }
  function prehravej() {
    var hraj = jeVidet && !okno && !D.hidden && !B.classList.contains("page-open") && !klid.matches;
    nahledy.forEach(function (v) { if (hraj) { var p = v.play(); p && p.catch && p.catch(function () {}); } else v.pause(); });
    S.classList.toggle("fzon-stop", !jeVidet || !!okno || D.hidden);
  }
  D.addEventListener("visibilitychange", prehravej);

  /* ---------- náklon za myší, nejvýš 4 stupně ---------- */
  var cx = 0, cy = 0, x = 0, y = 0, bezi = 0;
  function krok() {
    x += (cx - x) * .09; y += (cy - y) * .09;
    var konec = Math.abs(cx - x) + Math.abs(cy - y) < .01;
    naklon.style.transform = "rotateX(" + (-y).toFixed(3) + "deg) rotateY(" + x.toFixed(3) + "deg)";
    bezi = konec || okno ? 0 : requestAnimationFrame(krok);
  }
  function mir(a, b) { cx = a; cy = b; if (!bezi && !okno) bezi = requestAnimationFrame(krok); }
  S.addEventListener("pointermove", function (e) {
    if (!mys.matches || klid.matches || maly() || okno) return;
    var r = S.getBoundingClientRect(); mir(Math.max(-4, Math.min(4, ((e.clientX - r.left) / r.width - .5) * 8)), Math.max(-4, Math.min(4, ((e.clientY - r.top) / r.height - .5) * 8)));
  }, { passive: true });
  S.addEventListener("pointerleave", function () { mir(0, 0); });

  /* ---------- okno ---------- */
  var okno = null;
  // čtyři rohy karty na obrazovce, i když je naklopená
  function rohy(c) { var r = c.querySelectorAll(":scope>i.r"); if (r.length !== 4 || !c.offsetParent) return null; return [].map.call(r, function (q) { var b = q.getBoundingClientRect(); return [b.left, b.top]; }); }
  // matice, která obdélník w × h přenese přesně na čtyři body
  function matice(w, h, p) {
    var x0 = p[0][0], y0 = p[0][1], x1 = p[1][0], y1 = p[1][1], x2 = p[2][0], y2 = p[2][1], x3 = p[3][0], y3 = p[3][1];
    var a1 = x1 - x2, a2 = x3 - x2, a3 = x0 - x1 + x2 - x3, b1 = y1 - y2, b2 = y3 - y2, b3 = y0 - y1 + y2 - y3, d = a1 * b2 - a2 * b1;
    if (Math.abs(d) < 1e-6) return "none";
    var g = (a3 * b2 - a2 * b3) / d, k = (a1 * b3 - a3 * b1) / d;
    return "matrix3d(" + [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(function (q) { return +q.toFixed(9); }).join() + ")";
  }
  var vlajka = function (z) { return /^[a-z]{2}$/.test(z) ? '<img src="/app/flags/' + z + '.svg" alt="' + z.toUpperCase() + '" onerror="this.replaceWith(document.createElement(\'u\'))">' : "<u></u>"; };
  var seznam = function (n, l) { return l.length ? "<div><h4>" + n + "</h4><ul>" + l.map(function (p) { return "<li>" + vlajka(p.z) + "<b>" + esc(p.n) + "</b>" + (p.cs ? "<span" + T(p.cs, p.en) + "</span>" : "") + "</li>"; }).join("") + "</ul></div>" : ""; };
  var hlava = function (nadpis, navic) { return '<div class="fzon-hd"><h3 id="fzonD"' + nadpis + "</h3>" + (navic || "") + '<button type="button" class="fzon-ib zav"' + A("Zavřít", "Close") + ">" + I.x + "</button></div>"; };
  function obsah(klic) {
    if (klic === "sestava") return hlava(T("Sestava", "Lineup")) + '<div class="fzon-ob" tabindex="-1"><div class="fzon-2">' + seznam("Main", data.main) + seznam("Academy", data.acad) + '</div></div><div class="fzon-ft"><a class="fzon-b" href="/roster"' + T("Otevřít roster", "Open roster") + "</a></div>";
    if (klic === "forma") return hlava(T("Poslední zápasy", "Latest matches")) + '<div class="fzon-ob" tabindex="-1"><ul class="fzon-zl">' + data.zapasy.slice(0, 8).map(function (z) {
      var k = z.scrim ? ["Scrim", "Scrim"] : z.ev ? [z.ev, z.ev] : ["Zápas", "Match"];
      return "<li><b>" + esc(z.s || "?") + "</b><strong>" + vys(z) + "</strong><p" + T(k[0] + ", " + den(z.d), k[1] + ", " + den(z.d, 1)) + "</p><p>" + esc(z.mp.map(function (m) { return m.map + " " + m.us + ":" + m.them; }).join(", ")) + "</p></li>";
    }).join("") + '</ul></div><div class="fzon-ft"><a class="fzon-b" href="/zapasy"' + T("Všechny zápasy", "All matches") + "</a></div>";
    var vic = data.klipy.length > 1;
    return hlava(">", vic ? '<span class="po"></span><button type="button" class="fzon-ib kpr"' + A("Předchozí klip", "Previous clip") + ">" + I.vl + '</button><button type="button" class="fzon-ib kda"' + A("Další klip", "Next clip") + ">" + I.vp + "</button>" : "") +
      '<div class="fzon-cele"><div class="fzon-vw"><video playsinline muted loop preload="none"></video><div class="nc"></div><div class="er"><span' + T("Klip se nepodařilo načíst. Zkontroluj připojení.", "The clip could not be loaded. Check your connection.") + '</span><button type="button"' + T("Zkusit znovu", "Try again") + '</button></div></div><div class="fzon-ct"><button type="button" class="fzon-ib khr"></button><input type="range" min="0" max="1000" value="0" step="1"' + A("Posun v klipu", "Seek") + '><span class="ti">0:00 / 0:00</span><button type="button" class="fzon-ib kzu"></button><button type="button" class="fzon-ib kce"' + A("Celá obrazovka", "Full screen") + ">" + I.ce + "</button></div></div>";
  }
  function prehravac(o, i) {
    var q = function (s) { return o.p.querySelector(s); }, v = q("video"), r = q("input"), vw = q(".fzon-vw"), tah = false;
    var cas = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); };
    var popis = function (b, cs, e, ik) { if (b.dataset.acs !== cs) { b.dataset.acs = cs; b.dataset.aen = e; b.innerHTML = ik; } b.setAttribute("aria-label", en() ? e : cs); };
    function stav() {
      popis(q(".khr"), v.paused ? "Přehrát" : "Pozastavit", v.paused ? "Play" : "Pause", v.paused ? I.hraj : I.stop);
      popis(q(".kzu"), v.muted ? "Zapnout zvuk" : "Vypnout zvuk", v.muted ? "Turn sound on" : "Turn sound off", v.muted ? I.ti : I.zv);
    }
    function ukaz() { var d = v.duration || 0, p = d ? v.currentTime / d : 0; if (!tah) r.value = Math.round(p * 1000); r.style.setProperty("--fz-po", r.value / 10 + "%"); var t = cas(v.currentTime) + " / " + cas(d); if (q(".ti").textContent !== t) { q(".ti").textContent = t; r.setAttribute("aria-valuetext", t); } }
    var hraj = function () { var p = v.play(); p && p.catch && p.catch(function () { stav(); }); };
    var tik = function () { v.paused ? hraj() : v.pause(); };
    function nahraj(n) {
      i = (n + data.klipy.length) % data.klipy.length; var k = data.klipy[i], nz = nazev(k.name), h = q("h3");
      h.dataset.cs = nz || "Klip " + (i + 1); h.dataset.en = nz || "Clip " + (i + 1); h.textContent = en() ? h.dataset.en : h.dataset.cs;
      if (q(".po")) q(".po").textContent = i + 1 + " / " + data.klipy.length;
      vw.classList.remove("chyba"); vw.classList.add("cte"); k.obr ? v.poster = k.obr : v.removeAttribute("poster"); r.value = 0;
      if (!o.hot) { o.pak = function () { nahraj(i); }; return; } // velký soubor až po přechodu, ať přechod necuká
      v.src = k.url; ukaz(); hraj();
    }
    v.muted = true;
    v.addEventListener("play", stav); v.addEventListener("pause", stav); v.addEventListener("timeupdate", ukaz); v.addEventListener("loadedmetadata", ukaz);
    v.addEventListener("waiting", function () { vw.classList.add("cte"); }); v.addEventListener("playing", function () { vw.classList.remove("cte"); }); v.addEventListener("canplay", function () { vw.classList.remove("cte"); });
    v.addEventListener("error", function () { if (v.getAttribute("src")) { vw.classList.remove("cte"); vw.classList.add("chyba"); } });
    v.addEventListener("volumechange", function () { if (!v.muted) D.querySelectorAll("video,audio").forEach(function (j) { if (j !== v && !j.muted) { j.muted = true; } }); stav(); });
    v.onclick = tik; q(".khr").onclick = tik; q(".kzu").onclick = function () { v.muted = !v.muted; if (!v.muted && !v.volume) v.volume = 1; };
    r.oninput = function () { tah = true; if (v.duration) v.currentTime = r.value / 1000 * v.duration; ukaz(); }; r.onchange = function () { tah = false; };
    q(".er button").onclick = function () { nahraj(i); };
    q(".kce").onclick = function () { var c = q(".fzon-cele"); if (D.fullscreenElement || D.webkitFullscreenElement) (D.exitFullscreen || D.webkitExitFullscreen).call(D); else if (c.requestFullscreen) c.requestFullscreen().catch(function () {}); else if (c.webkitRequestFullscreen) c.webkitRequestFullscreen(); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); };
    if (q(".kpr")) { q(".kpr").onclick = function () { nahraj(i - 1); }; q(".kda").onclick = function () { nahraj(i + 1); }; }
    o.p.addEventListener("keydown", function (e) { if (e.target === r || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === " " && !e.target.closest("button,a")) { e.preventDefault(); tik(); } else if (e.key === "m") q(".kzu").click(); else if (e.key === "f") q(".kce").click(); });
    o.konec = function () { v.pause(); v.removeAttribute("src"); v.load(); };
    o.rec = stav; stav(); nahraj(i);
  }
  function licovka(o, c) { // kopie karty přes celé okno, aby přechod začal přesně jejím vzhledem
    var w = c.offsetWidth, h = c.offsetHeight, f = D.createElement("div"), k = c.cloneNode(true), v = c.querySelector("video"); if (!w) return;
    f.className = "fzon-face fzon"; f.setAttribute("aria-hidden", "true"); k.removeAttribute("data-k"); k.tabIndex = -1; k.classList.remove("skryta");
    var kv = k.querySelector("video"); if (kv) { if (v.videoWidth) { var pl = D.createElement("canvas"); pl.width = v.videoWidth; pl.height = v.videoHeight; pl.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover"; try { pl.getContext("2d").drawImage(v, 0, 0); kv.replaceWith(pl); } catch (e) { kv.remove(); } } else kv.remove(); }
    f.style.cssText = "width:" + w + "px;height:" + h + "px;background:none;overflow:visible;transform:scale(" + o.w / w + "," + o.h / h + ")"; f.appendChild(k); o.p.appendChild(f); o.f = f;
  }
  function otevri(c) {
    if (okno) return;
    var klic = c.dataset.k, o = okno = { c: c, k: klic, t: 0, cil: 1, cas: 0 }, lis = innerWidth - H.clientWidth;
    prehravej();
    var q0 = rohy(c);
    var d = o.d = D.createElement("div"); d.className = "fzon-dlg" + (B.classList.contains("theme-light") ? " sv" : ""); d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "fzonD"); d.setAttribute("data-noi18n", ""); d.setAttribute("data-lenis-prevent", "");
    d.innerHTML = '<div class="fzon-bd"></div><div class="fzon-p' + (klic.slice(0, 4) === "klip" ? " kl" : "") + '"><div class="o">' + obsah(klic) + "</div></div>";
    o.p = d.querySelector(".fzon-p"); o.bd = d.firstChild; o.ob = d.querySelector(".o");
    o.ztlum = [].filter.call(B.children, function (q) { return !q.inert && !/^(SCRIPT|STYLE|LINK)$/.test(q.tagName); }); o.ztlum.forEach(function (q) { q.inert = true; });
    B.appendChild(d); H.classList.add("fzon-lock"); if (lis > 0) { o.pr = B.style.paddingRight; B.style.paddingRight = lis + "px"; o.lis = 1; }
    try { W.fzLenis && W.fzLenis.stop(); } catch (e) {}
    var r = o.p.getBoundingClientRect(); o.x = r.left; o.y = r.top; o.w = o.p.offsetWidth; o.h = o.p.offsetHeight;
    o.q = q0; if (q0 && !klid.matches) { licovka(o, c); c.classList.add("skryta"); }
    try { history.pushState(Object.assign({}, history.state, { fzOnas: 1 }), "", location.href); o.hist = 1; } catch (e) {}
    d.querySelector(".zav").onclick = o.bd.onclick = function () { zavri(); };
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { if (!D.fullscreenElement) { e.preventDefault(); e.stopPropagation(); zavri(); } return; }
      if (e.key !== "Tab") return;
      var f = [].filter.call(d.querySelectorAll("button,a[href],input"), function (q) { return q.offsetParent && !q.closest(".fzon-face"); }); if (!f.length) return;
      var i = f.indexOf(D.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    });
    d.addEventListener("click", function (e) { var a = e.target.closest("a[href]"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); var h = a.getAttribute("href"); zavri(function () { W.fzNavigate ? W.fzNavigate(h) : location.assign(h); }); });
    if (klic.slice(0, 4) === "klip") prehravac(o, +klic.slice(5));
    d.querySelector(".zav").focus({ preventScroll: true });
    hybej();
  }
  var ease = function (t) { return t < 0 ? 0 : t > 1 ? 1 : t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function hybej() {
    var o = okno; if (!o) return; cancelAnimationFrame(o.raf);
    if (klid.matches || !o.q) { o.t = o.cil; kresli(o); if (!o.cil) uklid(o); return; }
    o.cas = 0;
    o.raf = requestAnimationFrame(function jed(n) {
      if (o.cas) o.t += (o.cil ? 1 : -1) * Math.min(90, n - o.cas) / 450; else o.od = n; o.cas = n;
      if (n - o.od > 800) o.t = o.cil; // pomalé zařízení: radši rovnou konec
      var hot = o.cil ? o.t >= 1 : o.t <= 0; if (hot) o.t = o.cil;
      kresli(o); if (!hot) o.raf = requestAnimationFrame(jed); else if (!o.cil) uklid(o);
    });
  }
  function kresli(o) {
    var e = ease(o.t); o.bd.style.opacity = e;
    if (o.t >= 1) { o.p.style.transform = ""; o.ob.style.opacity = ""; if (o.f) o.f.style.visibility = "hidden"; if (!o.hot) { o.hot = 1; var k = o.pak; o.pak = null; k && k(); } return; }
    if (!o.q) { o.p.style.opacity = o.t; return; }
    var b = [[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]].map(function (c, i) { return [o.q[i][0] - o.x + (c[0] - o.q[i][0] + o.x) * e, o.q[i][1] - o.y + (c[1] - o.q[i][1] + o.y) * e]; });
    o.p.style.transform = matice(o.w, o.h, b); o.ob.style.opacity = Math.max(0, Math.min(1, (e - .25) / .5));
    if (o.f) { o.f.style.visibility = ""; o.f.style.opacity = Math.max(0, Math.min(1, 1 - (e - .15) / .55)); }
  }
  function zavri(potom) {
    var o = okno; if (!o || !o.cil) return; if (potom) o.potom = potom;
    if (o.hist) { o.hist = 0; o.zpet = 1; history.back(); setTimeout(function () { if (okno === o && o.cil) zaviram(o); }, 250); } else zaviram(o);
  }
  function zaviram(o) {
    if (!o.cil) return; o.cil = 0; o.hist = 0; if (D.fullscreenElement) D.exitFullscreen().catch(function () {});
    o.konec && o.konec();
    var r = o.p.getBoundingClientRect(); if (o.t >= 1) { o.p.style.transform = ""; r = o.p.getBoundingClientRect(); o.x = r.left; o.y = r.top; if (o.f && (o.w !== o.p.offsetWidth || o.h !== o.p.offsetHeight)) { var s = [o.p.offsetWidth, o.p.offsetHeight]; o.f.style.transform = "scale(" + s[0] / o.c.offsetWidth + "," + s[1] / o.c.offsetHeight + ")"; o.w = s[0]; o.h = s[1]; } }
    o.q = o.potom ? null : rohy(o.c); // po přechodu jinam se karta nemá kam vrátit
    if (!o.q) { o.t = 0; } hybej();
  }
  function uklid(o) {
    o.d.remove(); o.ztlum.forEach(function (q) { q.inert = false; }); H.classList.remove("fzon-lock"); if (o.lis) B.style.paddingRight = o.pr || "";
    try { W.fzLenis && !D.querySelector(".modal-overlay.show") && W.fzLenis.start(); } catch (e) {}
    o.c.classList.remove("skryta"); okno = null; prehravej();
    if (o.potom) o.potom(); else if (o.c.isConnected) o.c.focus({ preventScroll: true });
  }
  // zpět v prohlížeči zavře okno a router webu se o tom nedozví
  W.addEventListener("popstate", function (e) { var o = okno; if (!o || !(o.hist || o.zpet)) return; o.zpet = 0; e.stopImmediatePropagation(); zaviram(o); }, true);
  plocha.addEventListener("click", function (e) { var c = e.target.closest("button.fzon-c"); if (c) otevri(c); });
  addEventListener("resize", function () { var o = okno; if (o && o.cil && o.t < 1) { o.t = 1; kresli(o); } });

  /* ---------- příchod při posunutí: prvek je vidět i bez něj a kdo jede rychle, uvidí ho hned ---------- */
  var KR = "cubic-bezier(.2,.7,.2,1)", videno = new WeakSet();
  function prijd(el, po, jen) {
    if (klid.matches || !el || !el.animate) return;
    el.animate(jen ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(24px)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 600, delay: po || 0, easing: KR, fill: "backwards" });
  }
  var posY = 0, posT = 0, rych = 0;
  addEventListener("scroll", function () { var t = performance.now(), dt = t - posT; if (dt > 8) { rych = Math.abs(scrollY - posY) / dt; posY = scrollY; posT = t; } }, { passive: true });
  var hlidac = W.IntersectionObserver && new IntersectionObserver(function (l) {
    l.forEach(function (z) {
      if (!z.isIntersecting || videno.has(z.target)) return; videno.add(z.target); hlidac.unobserve(z.target);
      if (rych > 3.5 || z.intersectionRatio > .6) return;
      if (z.target === S.firstChild) { [].forEach.call(S.querySelector(".fzon-t").children, function (c, i) { prijd(c, i * 80); }); prijd(scena, 120, 1); plocha.querySelectorAll(".fzon-f .g i").forEach(function (c, i) { c.animate && c.animate([{ transform: "scaleY(.05)" }, { transform: "none" }], { duration: 700, delay: 260 + i * 55, easing: KR, fill: "backwards" }); }); }
      else prijd(z.target, z.target.id === "ptScrim" ? 110 : 0);
    });
  }, { threshold: [0, .6] });

  /* ---------- poslední výhra: světlo po okraji ---------- */
  var ram = D.createElement("span"); ram.className = "fzon-beam"; ram.setAttribute("aria-hidden", "true"); ram.innerHTML = "<i></i>";
  function vyhra() {
    var k = ["ptLast", "ptScrim"].map(function (i) { return D.getElementById(i); }).filter(function (q) { return q && !q.hidden && q.querySelector(".rs.pt-w"); })[0];
    if (k ? ram.parentNode !== k : ram.parentNode) k ? k.appendChild(ram) : ram.remove();
  }

  function start() {
    vykresli();
    new MutationObserver(function () { umisti(); prehravej(); }).observe(B, { attributes: true, attributeFilter: ["data-pt-sec", "class"] });
    D.addEventListener("fz:lang", vse); new MutationObserver(vse).observe(H, { attributes: true, attributeFilter: ["lang"] });
    if (W.IntersectionObserver) {
      new IntersectionObserver(function (l) { if (l[l.length - 1].isIntersecting) { this.jb = 1; jeBlizko = true; pripravNahledy(); } }, { rootMargin: "120px 0px" }).observe(scena);
      new IntersectionObserver(function (l) { jeVidet = l[l.length - 1].isIntersecting; prehravej(); }, { threshold: .05 }).observe(scena);
      hlidac.observe(S.firstChild);
      ["ptLast", "ptScrim"].forEach(function (i) { var k = D.getElementById(i); if (k) hlidac.observe(k); });
    } else { jeBlizko = jeVidet = true; pripravNahledy(); }
    ["ptLast", "ptScrim"].forEach(function (i) { var k = D.getElementById(i); if (k) new MutationObserver(vyhra).observe(k, { childList: true, attributes: true, attributeFilter: ["hidden"] }); }); vyhra();
    Promise.all([nacti("hero-videos.json"), nacti("roster.json"), nacti("matches.json")]).then(function (v) {
      data.klipy = (v[0] && Array.isArray(v[0].items) ? v[0].items : []).filter(function (k) { return k && (k.onas == null ? k.enabled !== false : k.onas) && /^(https?:|\/)/.test(k.url || ""); }).map(function (k) { return { name: k.name, url: k.url, poster: k.nahledObr || k.poster, nahled: k.nahled && /^https?:/.test(k.nahled.url || "") ? k.nahled : null }; });
      var r = v[1] || {}; data.main = hraci(r.a); data.acad = hraci(r.c); data.zapasy = zapasy(v[2]);
      if (okno) return; vykresli();
    });
  }
  function vse() { rec(S); if (okno) { rec(okno.d); okno.rec && okno.rec(); } }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
})();
