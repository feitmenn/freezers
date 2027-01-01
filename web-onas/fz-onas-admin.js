/* Admin, záložka videí: jedno nahrání pro úvod i O nás. Krátký náhled do karty (640×360, 7 s, bez zvuku) se udělá rovnou v prohlížeči.
   Soubor načítá fz-onas.js, až když admin záložku otevře. V hero-videos.json přibývá u videa: onas, nahled {url,key,type}, nahledObr. */
(function () {
  "use strict";
  if (window.fzOnasAdmin) return; window.fzOnasAdmin = 1;
  var F = "hero-videos.json", DELKA = 7, MB = 1048576;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var vOnas = function (x) { return x.onas == null ? x.enabled !== false : !!x.onas; };
  var css = document.createElement("style");
  css.textContent = '.fzoa{display:grid;gap:18px;font-family:Inter,sans-serif}.fzoa h3,.fzoa h4,.fzoa p{margin:0}.fzoa .dz{display:grid;place-items:center;gap:6px;min-height:150px;padding:20px;text-align:center;border:2px dashed rgba(120,150,210,.45);border-radius:16px;cursor:pointer;transition:border-color .2s,background-color .2s}.fzoa .dz:hover,.fzoa .dz.nad,.fzoa .dz:focus-within{border-color:#4F8CFF;background:rgba(79,140,255,.08)}.fzoa .dz b{font-size:18px}.fzoa .dz input{position:absolute;opacity:0;width:1px;height:1px}' +
    '.fzoa .nv{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:18px;padding:16px;border:1px solid rgba(120,150,210,.28);border-radius:16px}.fzoa .nv video{width:100%;aspect-ratio:16/9;object-fit:cover;background:#000;border-radius:10px;display:block}.fzoa [hidden]{display:none!important}.fzoa .nv .ud{display:grid;gap:14px;align-content:start}.fzoa label.t{display:grid;gap:6px;font-weight:600;font-size:15px}.fzoa input[type=text]{width:100%;padding:0 12px!important;box-sizing:border-box;min-height:42px}.fzoa input[type=range]{width:100%;accent-color:#4F8CFF;height:28px}' +
    '.fzoa .kde{display:flex;flex-wrap:wrap;gap:8px}.fzoa .kde label{display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:0 13px;border:1px solid rgba(120,150,210,.35);border-radius:10px;font-weight:600;font-size:15px;cursor:pointer}.fzoa .kde input{width:18px;height:18px;margin:0;accent-color:#2F6FE0}.fzoa .kde label:has(:checked){background:rgba(79,140,255,.16);border-color:#4F8CFF}' +
    '.fzoa .ak{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.fzoa .pg{height:6px;border-radius:6px;background:rgba(120,150,210,.25);overflow:hidden}.fzoa .pg i{display:block;height:100%;width:0;background:#4F8CFF;transition:width .2s}.fzoa .ms{font-size:15px;line-height:1.5}.fzoa .ms.er{color:#ff8a8a}' +
    '.fzoa .it{display:grid;grid-template-columns:168px minmax(0,1fr) auto;gap:16px;align-items:center;padding:12px;border:1px solid rgba(120,150,210,.22);border-radius:14px}.fzoa .it+.it{margin-top:10px}.fzoa .it .ob{width:168px;aspect-ratio:16/9;border-radius:9px;overflow:hidden;background:#000}.fzoa .it .ob>*{width:100%;height:100%;object-fit:cover;display:block}.fzoa .it .st{display:grid;gap:10px;min-width:0}.fzoa .it .st input[type=text]{font-weight:700}.fzoa .it .ms{opacity:.8}.fzoa .it .ov{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}.fzoa .it .ov button{min-height:40px}' +
    '@media(max-width:760px){.fzoa .nv,.fzoa .it{grid-template-columns:1fr}.fzoa .it .ob{width:100%}.fzoa .it .ov{justify-content:flex-start}}';
  document.head.appendChild(css);

  /* ---------- náhled do karty ---------- */
  function otevriVideo(src) {
    return new Promise(function (ok, no) {
      var v = document.createElement("video"), t = setTimeout(function () { no(new Error("Video se nepodařilo otevřít.")); }, 30000);
      v.muted = v.defaultMuted = true; v.playsInline = true; v.preload = "auto"; v.src = src;
      v.onloadeddata = function () { clearTimeout(t); ok(v); };
      v.onerror = function () { clearTimeout(t); no(new Error("Tohle video prohlížeč neumí přehrát, na webu by taky nehrálo. Ulož ho jako MP4 (H.264) a zkus to znovu.")); };
    });
  }
  var skoc = function (v, s) { return new Promise(function (ok) { var t = setTimeout(ok, 4000); v.onseeked = function () { clearTimeout(t); ok(); }; v.currentTime = s; }); };
  var naBlob = function (c, typ, q) { return new Promise(function (ok) { c.toBlob(ok, typ, q); }); };
  var naData = function (b) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(b); }); };
  function kresli(v, c) { var w = v.videoWidth, h = v.videoHeight, k = Math.max(c.width / w, c.height / h); c.getContext("2d").drawImage(v, (c.width - w * k) / 2, (c.height - h * k) / 2, w * k, h * k); }
  async function udelejNahled(blob, od, hlas) {
    var u = URL.createObjectURL(blob), v = await otevriVideo(u).catch(function (e) { URL.revokeObjectURL(u); throw e; });
    try {
      od = Math.max(0, Math.min(od || 0, Math.max(0, (v.duration || 0) - 2))); await skoc(v, od);
      var m = document.createElement("canvas"); m.width = 480; m.height = 270; kresli(v, m);
      var ob = await naBlob(m, "image/webp", .62); if (!ob || ob.type !== "image/webp") ob = await naBlob(m, "image/jpeg", .7);
      var out = { obr: await naData(ob), blob: null, type: "" };
      var c = document.createElement("canvas"); c.width = 640; c.height = 360; kresli(v, c);
      var typ = window.MediaRecorder && c.captureStream && ["video/mp4;codecs=avc1.4D401F", "video/mp4;codecs=avc1.42E01E", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0];
      if (!typ) return out; // starý prohlížeč: karta ukáže jen obrázek
      var kusy = [], rec = new MediaRecorder(c.captureStream(30), { mimeType: typ, videoBitsPerSecond: 620000 }), delka = Math.min(DELKA, (v.duration || DELKA) - od);
      rec.ondataavailable = function (e) { e.data && e.data.size && kusy.push(e.data); };
      var hotovo = new Promise(function (ok, no) { rec.onstop = ok; rec.onerror = function () { no(new Error("Náhled se nepodařilo nahrát.")); }; });
      await v.play(); rec.start(500);
      await new Promise(function (ok) {
        var t0 = performance.now(), iv = setInterval(function () {
          kresli(v, c); var s = v.currentTime - od; hlas && hlas(Math.min(1, s / delka));
          if (s >= delka - .03 || v.ended || performance.now() - t0 > (delka + 15) * 1000) { clearInterval(iv); ok(); }
        }, 33);
      });
      v.pause(); rec.stop(); await hotovo;
      var b = new Blob(kusy, { type: typ.split(";")[0] }); if (b.size > 20000) { out.blob = b; out.type = b.type; }
      return out;
    } finally { v.removeAttribute("src"); v.load(); URL.revokeObjectURL(u); }
  }

  /* ---------- nahrání do úložiště po částech ---------- */
  var hl = function () { return { "Content-Type": "application/json", "X-Session-Token": getSessionToken() || "" }; };
  async function volej(cesta, telo) { var r = await fetch(STEAM_API_URL + cesta, { method: "POST", headers: hl(), body: JSON.stringify(telo) }), j = await r.json().catch(function () { return {}; }); if (!r.ok) throw new Error(j.error || "Chyba " + r.status); return j; }
  function kus(url, b, hlas) { return new Promise(function (ok, no) { var x = new XMLHttpRequest(); x.open("PUT", url); x.setRequestHeader("X-Session-Token", getSessionToken() || ""); x.upload.onprogress = function (e) { e.lengthComputable && hlas(e.loaded / e.total); }; x.onload = function () { var j = {}; try { j = JSON.parse(x.responseText); } catch (e) {} x.status >= 200 && x.status < 300 ? ok(j) : no(new Error(j.error || "Chyba " + x.status)); }; x.onerror = function () { no(new Error("Spojení vypadlo.")); }; x.send(b); }); }
  async function nahraj(b, jmeno, hlas) {
    var typ = b.type === "video/webm" ? "video/webm" : "video/mp4", j = await volej("/admin/media/mpu/create", { name: jmeno, type: typ }), P = 50 * MB, n = Math.max(1, Math.ceil(b.size / P)), casti = [];
    try {
      for (var i = 0; i < n; i++) {
        var k = b.slice(i * P, Math.min(b.size, (i + 1) * P)), ok = null, ch = null;
        for (var z = 0; z < 3 && !ok; z++) { try { ok = await kus(STEAM_API_URL + "/admin/media/mpu/part?key=" + encodeURIComponent(j.key) + "&uploadId=" + encodeURIComponent(j.uploadId) + "&part=" + (i + 1), k, function (x) { hlas && hlas((i * P + x * k.size) / b.size); }); } catch (e) { ch = e; } }
        if (!ok) throw ch; casti.push({ partNumber: ok.partNumber, etag: ok.etag });
      }
      var c = await volej("/admin/media/mpu/complete", { key: j.key, uploadId: j.uploadId, parts: casti }); return { url: c.url, key: j.key };
    } catch (e) { volej("/admin/media/mpu/abort", { key: j.key, uploadId: j.uploadId }).catch(function () {}); throw e; }
  }
  var smazSoubor = function (k) { return k ? volej("/admin/media/delete", { key: k }).catch(function () {}) : null; };

  /* ---------- seznam videí ---------- */
  var data = { items: [] };
  async function nactiData() { var j = null; try { j = await window.fzGhPublic(F); } catch (e) {} data = j && Array.isArray(j.items) ? j : { items: [] }; }
  // změna se dělá nad čerstvým souborem, ať se dva admini nepřepíšou
  async function uloz(zmena, proc) { if (!window.fzGhUpdate) throw new Error("Nejsi přihlášený."); data = await window.fzGhUpdate(F, function (j) { j = j && Array.isArray(j.items) ? j : { items: [] }; zmena(j.items); return j; }, proc, { items: [] }) || data; if (!Array.isArray(data.items)) await nactiData(); }
  var na = function (l, id, f) { var i = l.findIndex(function (x) { return x.id === id; }); if (i >= 0) f(l[i], i); };
  async function dodelejNahled(it, blob, od, hlas) {
    var n = await udelejNahled(blob, od, function (p) { hlas("Dělám náhled do karty, nech okno otevřené.", p); }), up = null;
    if (n.blob) up = await nahraj(n.blob, "nahled-" + (it.name || "video"), function (p) { hlas("Nahrávám náhled.", p); });
    return { nahledObr: n.obr, nahled: up ? { url: up.url, key: up.key, type: n.type } : null };
  }

  function panel(p) {
    var box = document.createElement("div"); box.className = "fzoa"; box.setAttribute("data-noi18n", "");
    box.innerHTML = '<div><h3>Videa na úvod a do O nás</h3><p class="admin-hint" style="margin-top:8px">Video nahraješ jednou a vybereš, kde se ukáže. Na úvodu hraje přes celou obrazovku. V O nás je v kartě a po kliknutí se otevře ve velkém. V kartách jsou první dvě videa ze seznamu, další se v okně přelistují.</p></div>' +
      '<label class="dz"><input type="file" accept="video/mp4,video/webm"><b>Přetáhni sem video, nebo klikni</b><span class="admin-hint">MP4 nebo WebM. Nejlíp 1080p a 10 až 30 sekund.</span></label><div class="nove"></div><div><h4 style="margin-bottom:12px">Nahraná videa</h4><div class="se"><p class="admin-hint">Načítám.</p></div></div>';
    p.appendChild(box);
    var dz = box.querySelector(".dz"), inp = dz.querySelector("input"), nove = box.querySelector(".nove"), se = box.querySelector(".se"), pracuje = false;
    inp.onchange = function () { inp.files[0] && vyber(inp.files[0]); inp.value = ""; };
    ["dragover", "dragenter"].forEach(function (e) { dz.addEventListener(e, function (x) { x.preventDefault(); dz.classList.add("nad"); }); });
    ["dragleave", "drop"].forEach(function (e) { dz.addEventListener(e, function (x) { x.preventDefault(); dz.classList.remove("nad"); }); });
    dz.addEventListener("drop", function (x) { var f = x.dataTransfer.files[0]; f && vyber(f); });

    async function vyber(f) {
      if (pracuje) return;
      if (!/^video\/(mp4|webm)$/.test(f.type)) { nove.innerHTML = '<p class="ms er">Jde nahrát jen MP4 nebo WebM. Video z iPhonu (.mov) nejdřív ulož jako MP4.</p>'; return; }
      if (f.size > 5120 * MB) { nove.innerHTML = '<p class="ms er">Video má víc než 5 GB, to je moc.</p>'; return; }
      var u = URL.createObjectURL(f), cisty = f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim(); if (/^[0-9a-f ]{12,}$/i.test(cisty)) cisty = "";
      nove.innerHTML = '<div class="nv"><video muted autoplay playsinline></video><div class="ud"><label class="t">Název<input type="text" maxlength="60" placeholder="Např. Ace na Mirage" value="' + esc(cisty) + '"></label><div class="kde"><label><input type="checkbox" class="u" checked>Úvod</label><label><input type="checkbox" class="o" checked>O nás</label></div>' +
        '<label class="t"><span>Začátek náhledu v kartě: <b class="od">0 s</b></span><input type="range" min="0" max="0" step="0.1" value="0"></label><div class="ak"><button type="button" class="submit-btn go">Nahrát video</button><button type="button" class="btn-ghost ne">Zrušit</button></div><div class="pg" hidden><i></i></div><p class="ms" role="status"></p></div></div>';
      var q = function (s) { return nove.querySelector(s); }, v = q("video"), r = q("input[type=range]"), ms = q(".ms"), pg = q(".pg"), od = 0;
      var hlas = function (t, x, er) { ms.textContent = t; ms.classList.toggle("er", !!er); pg.hidden = x == null; if (x != null) pg.firstChild.style.width = Math.round(x * 100) + "%"; };
      v.muted = true; v.src = u;
      v.onloadedmetadata = function () { r.max = Math.max(0, v.duration - 2).toFixed(1); if (f.size > 60 * MB) hlas("Video má " + Math.round(f.size / MB) + " MB. Na mobilu se na úvodu místo něj ukáže jiný klip, aby se stránka nenačítala dlouho."); };
      v.onerror = function () { if (!v.getAttribute("src")) return; hlas("Tohle video prohlížeč neumí přehrát, na webu by taky nehrálo. Ulož ho jako MP4 (H.264).", null, 1); q(".go").disabled = true; };
      v.ontimeupdate = function () { if (v.currentTime > od + DELKA || v.currentTime < od - .6) v.currentTime = od; };
      v.onended = function () { v.currentTime = od; v.play().catch(function () {}); };
      r.oninput = function () { od = +r.value; q(".od").textContent = od.toFixed(1).replace(".", ",") + " s"; v.currentTime = od; };
      var zavri = function () { v.onerror = null; v.removeAttribute("src"); v.load(); URL.revokeObjectURL(u); nove.innerHTML = ""; };
      q(".ne").onclick = function () { if (!pracuje) zavri(); };
      q(".go").onclick = async function () {
        if (pracuje) return; var uvod = q(".u").checked, onas = q(".o").checked, it = { id: Date.now().toString(36), name: q("input[type=text]").value.trim() || "Video", enabled: uvod, onas: onas, size: f.size }, up = null, n = null, chN = "";
        if (!uvod && !onas) { hlas("Vyber aspoň jedno místo, kde se má video ukázat.", null, 1); return; }
        pracuje = true; nove.querySelectorAll("button,input").forEach(function (x) { x.disabled = true; }); v.pause();
        try {
          try { n = await dodelejNahled(it, f, od, hlas); } catch (e) { chN = " Náhled do karty se nepovedl, zkus ho pak udělat tlačítkem v seznamu."; }
          up = await nahraj(f, it.name, function (x) { hlas("Nahrávám video, " + Math.round(x * 100) + " % z " + Math.round(f.size / MB) + " MB.", x); });
          it.url = up.url; it.key = up.key; if (n) { it.nahledObr = n.nahledObr; if (n.nahled) it.nahled = n.nahled; }
          hlas("Ukládám.", 1); await uloz(function (l) { l.push(it); }, "Videa: přidáno " + it.name);
          zavri(); nove.innerHTML = '<p class="ms" role="status">Hotovo, video je na webu. Uvidíš ho po obnovení stránky.' + chN + "</p>"; seznam();
        } catch (e) {
          if (up) smazSoubor(up.key); if (n && n.nahled) smazSoubor(n.nahled.key);
          hlas("Nahrání se nepovedlo: " + (e.message || e) + " Zkus to znovu.", null, 1); nove.querySelectorAll("button,input").forEach(function (x) { x.disabled = false; });
        }
        pracuje = false;
      };
    }

    function seznam() {
      if (!data.items.length) { se.innerHTML = '<p class="admin-hint">Zatím tu nic není. Na úvodu hraje výchozí klip Freezers a v O nás je místo klipu poslední zápas.</p>'; return; }
      se.innerHTML = data.items.map(function (x, i) {
        var hot = x.nahled || /mxeouvo7|mybk5887/.test(x.url || ""); // první dva klipy mají náhled v souborech webu
        return '<div class="it" data-id="' + esc(x.id) + '"><div class="ob">' + (x.nahledObr ? '<img alt="" src="' + esc(x.nahledObr) + '">' : '<video muted playsinline preload="metadata" src="' + esc(x.url) + '#t=0.5"></video>') + '</div><div class="st"><input type="text" maxlength="60" aria-label="Název videa" value="' + esc(x.name) + '"><div class="kde"><label><input type="checkbox" class="u"' + (x.enabled !== false ? " checked" : "") + '>Úvod</label><label><input type="checkbox" class="o"' + (vOnas(x) ? " checked" : "") + '>O nás</label></div><p class="ms" role="status">' + (hot ? "Náhled do karty je hotový." : "Náhled do karty chybí, v kartě bude jen obrázek.") + '</p></div><div class="ov">' + (hot ? "" : '<button type="button" class="submit-btn nh">Udělat náhled</button>') + '<button type="button" class="btn-ghost up" aria-label="Posunout výš"' + (i ? "" : " disabled") + '>Výš</button><button type="button" class="btn-ghost dn" aria-label="Posunout níž"' + (i < data.items.length - 1 ? "" : " disabled") + '>Níž</button><button type="button" class="admin-delete-btn dl">Smazat</button></div></div>';
      }).join("");
      se.querySelectorAll(".it").forEach(function (el) {
        var id = el.dataset.id, q = function (s) { return el.querySelector(s); }, ms = q(".ms"), it = data.items.filter(function (x) { return x.id === id; })[0];
        var zmen = async function (f, proc, text) { if (pracuje) return seznam(); pracuje = true; ms.classList.remove("er"); ms.textContent = "Ukládám."; try { await uloz(f, proc); pracuje = false; seznam(); var n = se.querySelector('[data-id="' + CSS.escape(id) + '"] .ms'); if (n && text) n.textContent = text; } catch (e) { pracuje = false; seznam(); var m = se.querySelector('[data-id="' + CSS.escape(id) + '"] .ms'); if (m) { m.textContent = "Nepovedlo se uložit: " + (e.message || e); m.classList.add("er"); } } };
        q("input[type=text]").onchange = function () { var n = this.value.trim(); if (n) zmen(function (l) { na(l, id, function (x) { x.name = n; }); }, "Videa: název " + n, "Název uložen."); };
        q(".u").onchange = function () { var z = this.checked; zmen(function (l) { na(l, id, function (x) { if (x.onas == null) x.onas = x.enabled !== false; x.enabled = z; }); }, "Videa: úvod " + (z ? "zapnuto" : "vypnuto"), z ? "Hraje na úvodu." : "Na úvodu už nehraje."); };
        q(".o").onchange = function () { var z = this.checked; zmen(function (l) { na(l, id, function (x) { x.onas = z; }); }, "Videa: O nás " + (z ? "zapnuto" : "vypnuto"), z ? "Je v O nás." : "V O nás už není."); };
        var posun = function (o) { zmen(function (l) { na(l, id, function (x, i) { var j = i + o; if (j < 0 || j >= l.length) return; l[i] = l[j]; l[j] = x; }); }, "Videa: pořadí", "Pořadí uloženo."); };
        q(".up").onclick = function () { posun(-1); }; q(".dn").onclick = function () { posun(1); };
        q(".dl").onclick = function () { if (!confirm("Smazat video „" + it.name + "“ z úvodu i z O nás? Nejde to vrátit.")) return; zmen(function (l) { na(l, id, function (x, i) { l.splice(i, 1); }); }, "Videa: smazáno " + it.name).then(function () { if (!data.items.some(function (x) { return x.id === id; })) { smazSoubor(it.key); if (it.nahled) smazSoubor(it.nahled.key); } }); };
        if (q(".nh")) q(".nh").onclick = async function () {
          if (pracuje) return; pracuje = true; el.querySelectorAll("button,input").forEach(function (x) { x.disabled = true; });
          var hlas = function (t, x) { ms.classList.remove("er"); ms.textContent = t + (x == null ? "" : " " + Math.round(x * 100) + " %"); };
          try { hlas("Stahuju video."); var r = await fetch(it.url); if (!r.ok) throw new Error("Video nejde stáhnout."); var n = await dodelejNahled(it, await r.blob(), 0, hlas); pracuje = false; await zmen(function (l) { na(l, id, function (x) { x.nahledObr = n.nahledObr; if (n.nahled) x.nahled = n.nahled; }); }, "Videa: náhled " + it.name); }
          catch (e) { pracuje = false; el.querySelectorAll("button,input").forEach(function (x) { x.disabled = false; }); ms.textContent = "Náhled se nepovedl: " + (e.message || e); ms.classList.add("er"); }
        };
      });
    }
    nactiData().then(seznam);
  }

  // starý obsah záložky zůstane v kódu webu, jen se schová a místo něj je tenhle
  function hlidej() {
    var p = document.querySelector('#adminPanelOverlay [data-panel="herovid"]') || document.querySelector('[data-panel="herovid"]'); if (!p) return;
    var uprav = function () { if (!p.querySelector("#hvList") || p.querySelector(".fzoa")) return; [].forEach.call(p.children, function (x) { x.style.display = "none"; x.setAttribute("aria-hidden", "true"); }); panel(p); };
    new MutationObserver(uprav).observe(p, { childList: true }); uprav();
  }
  hlidej();
})();
