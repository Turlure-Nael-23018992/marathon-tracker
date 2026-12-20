(() => {
  "use strict";

  const STORE_KEY = "marathon-tracker:v1";
  const ALL = "*";
  const $ = (id) => document.getElementById(id);
  const view = $("view");

  // ---------- État ----------
  const defaultPrefs = { saga: "mcu", order: "chrono", content: "all", showAlt: true, filter: "all", tab: "seance" };
  const defaults = () => ({ version: 2, entries: {}, customFilms: [], customSagas: [], prefs: { ...defaultPrefs } });

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (!data) return defaults();
      return { ...defaults(), ...data, version: 2, prefs: { ...defaultPrefs, ...(data.prefs || {}) } };
    } catch (e) {
      return defaults();
    }
  }
  let state = load();
  const save = (fromCloud) => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch (e) { toast("Enregistrement impossible : stockage plein"); }
    if (!fromCloud && typeof scheduleSync === "function") scheduleSync();
  };
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  const P = () => state.prefs;
  const sagas = () => SAGAS.concat(state.customSagas);
  const allItems = () => FILMS.concat(state.customFilms.filter((c) => !c.removed));
  const sagaById = (id) => sagas().find((s) => s.id === id);
  const byId = (id) => allItems().find((f) => f.id === id);
  const entry = (id) => state.entries[id] || {};
  const isSerie = (f) => f.kind === "serie" && f.eps > 0;

  // Chaque entrée garde l'heure de sa dernière modif (t) pour fusionner entre appareils.
  // Une entrée vidée reste sous forme { t } pour que l'effacement se propage aussi.
  function setEntry(id, patch) {
    const n = { ...entry(id), ...patch };
    Object.keys(n).forEach((k) => (n[k] === undefined || n[k] === "" || n[k] === 0 || n[k] === false) && delete n[k]);
    n.t = Date.now();
    state.entries[id] = n;
    save();
  }

  // ---------- Utilitaires ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const fmtDate = (iso) => (iso ? iso.split("-").reverse().join("/") : "");
  const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "x";
  const hm = (min) => {
    min = Math.round(min);
    const h = Math.floor(min / 60), m = min % 60;
    return h ? `${h} h${m ? " " + String(m).padStart(2, "0") : ""}` : `${m} min`;
  };
  const buzz = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };
  const hueOf = (f) => (typeof f.hue === "number" ? f.hue : [...f.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7));

  const progress = (f) => {
    const e = entry(f.id);
    if (e.seen) return 1;
    return isSerie(f) ? Math.min((e.ep || 0) / f.eps, 1) : 0;
  };
  const watched = (f) => (f.runtime || 0) * progress(f);
  const kindLabel = (f) =>
    f.kind === "serie" ? `Série, saison ${f.season || 1}${f.eps ? `, ${f.eps} épisodes` : ""}` :
    f.kind === "special" ? "Épisode spécial" : "Film";
  const shortKind = (f) => (f.kind === "serie" ? `S${f.season || 1}` : f.kind === "special" ? "Spécial" : "");

  let toastTimer;
  function toast(msg, undo) {
    const t = $("toast");
    t.innerHTML = `<span>${esc(msg)}</span>` + (undo ? `<button type="button" id="undoBtn">Annuler</button>` : "");
    t.hidden = false;
    if (undo) $("undoBtn").onclick = () => { undo(); t.hidden = true; };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), undo ? 4000 : 1800);
  }

  // ---------- Sélection ----------
  function visible(opts = {}) {
    const { saga, order, content, showAlt } = P();
    const sagaOrder = sagas().map((s) => s.id);
    return allItems()
      .filter((f) => (opts.saga || saga) === ALL || f.saga === (opts.saga || saga))
      .filter((f) => content === "all" || (content === "film" ? f.kind === "film" : f.kind !== "film"))
      .filter((f) => showAlt || !f.alt)
      .sort((a, b) =>
        a.saga !== b.saga ? sagaOrder.indexOf(a.saga) - sagaOrder.indexOf(b.saga) : (a[order] ?? 9999) - (b[order] ?? 9999));
  }
  const nextOf = (list) => list.find((f) => !entry(f.id).seen);
  // numéro de chaque titre dans l'ordre affiché (repart de 1 à chaque saga)
  function numbering(list) {
    const map = {}, count = {};
    list.forEach((f) => { count[f.saga] = (count[f.saga] || 0) + 1; map[f.id] = count[f.saga]; });
    return map;
  }

  // ---------- Barre du haut + ambiance ----------
  const TABS = ["seance", "liste", "mur", "bilan"];
  const tick = `<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
  const img = (f, cls = "art", size = "w342") => `<img class="${cls}" src="${artFor(f, size)}" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=Art.url(byIdGlobal('${f.id}'))">`;
  window.byIdGlobal = (id) => byId(id);
  const recapOf = (f) => (typeof RECAPS !== "undefined" && RECAPS[f.id]) || f.recap || "";

  function renderBar() {
    const s = P().saga === ALL ? { short: "Tout" } : sagaById(P().saga) || SAGAS[0];
    $("sagaName").textContent = s.short || s.name;
    const content = { all: "tout", film: "films", serie: "séries" }[P().content];
    $("optsBtn").innerHTML = `<b>${P().order === "chrono" ? "Chrono" : "Sortie"}</b>, ${content}`;
    document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === P().tab));
    document.querySelector(".tabs").style.setProperty("--i", Math.max(0, TABS.indexOf(P().tab)));
    const list = visible();
    const focus = nextOf(list) || list[list.length - 1];
    const amb = $("ambientImg");
    const src = focus ? artFor(focus, "w342") : "";
    if (amb.dataset.src !== src) { amb.dataset.src = src; if (src) amb.src = src; amb.hidden = !src; }
  }

  // ---------- Vue Séance ----------
  function heroHTML(f, n) {
    const e = entry(f.id);
    let actions, extra = "";
    if (isSerie(f)) {
      const ep = e.ep || 0;
      extra = `<div class="ep-dots" aria-label="${ep} épisodes vus sur ${f.eps}">${Array.from({ length: f.eps }, (_, i) => `<i class="${i < ep ? "on" : ""}"></i>`).join("")}</div>`;
      actions = `<button class="btn btn-light" data-act="ep" data-id="${esc(f.id)}">Épisode ${ep + 1} vu</button>
        <button class="btn btn-glass glass" data-act="seen" data-id="${esc(f.id)}">Saison vue</button>`;
    } else {
      actions = `<button class="btn btn-light" data-act="seen" data-id="${esc(f.id)}">${f.kind === "special" ? "J'ai vu ce spécial" : "J'ai vu ce film"}</button>
        <button class="btn btn-glass btn-round glass" data-act="open" data-id="${esc(f.id)}" aria-label="Ouvrir la fiche">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg></button>`;
    }
    const meta = [f.year, f.phase ? `Phase ${f.phase}` : null, f.runtime ? `${hm(f.runtime)}` : null].filter(Boolean).join(", ");
    return `
      <article class="hero">
        ${img(f, "art", "w780")}
        <div class="hero-top">
          <span class="pill glass">N° ${n}</span>
          <span class="pill glass">${esc(kindLabel(f))}</span>
          ${f.alt ? `<span class="pill glass">Univers alternatif</span>` : ""}
        </div>
        <div class="hero-panel glass">
          <button class="hero-title marquee" data-act="open" data-id="${esc(f.id)}">${esc(f.title)}</button>
          <div class="hero-meta">${esc(meta)}</div>
          ${extra}
          <div class="perfo"></div>
          <div class="hero-actions">${actions}</div>
        </div>
      </article>`;
  }

  const cardHTML = (f, n) => `
    <button class="card" data-act="open" data-id="${esc(f.id)}">
      <span class="thumb">${img(f)}<span class="num-badge glass">${n}</span></span>
      <span class="t">${esc(f.title)}</span>
      <span class="s">${esc(f.kind === "film" ? "Film" : shortKind(f) === "Spécial" ? "Spécial" : `Saison ${f.season}`)}${f.runtime ? `, ${hm(f.runtime)}` : ""}</span>
    </button>`;

  const lastHTML = (f, end, lead = "") => `
    <button class="last glass" data-act="open" data-id="${esc(f.id)}">
      ${lead}${img(f, "")}
      <span><span class="t">${esc(f.title)}</span><br><span class="s">${esc(kindLabel(f).split(",").slice(0, 2).join(","))}${entry(f.id).date ? `, vu le ${fmtDate(entry(f.id).date)}` : ""}</span></span>
      <span class="end">${end || ""}</span>
    </button>`;

  function renderSeance() {
    const list = visible();
    const num = numbering(list);
    const seenN = list.filter((f) => entry(f.id).seen).length;
    const total = list.reduce((a, f) => a + (f.runtime || 0), 0);
    const done = list.reduce((a, f) => a + watched(f), 0);
    const next = nextOf(list);
    const hasData = Object.values(state.entries).some((e) => e.seen || e.rating || e.comment || e.ep);
    let html = (cloud.available && !cloud.user && hasData && !P().hideCloudTip ? `
      <div class="cloud-tip glass"><button class="cloud-tip-main" data-act="account"><b>Sauvegarde tes notes</b><span>Crée un compte pour les retrouver sur tous tes appareils.</span></button>
      <button class="x" data-act="hideTip" aria-label="Masquer">✕</button></div>` : "") + `
      <div class="progress-line"><span><strong>${seenN} sur ${list.length}</strong> vus</span>
      <span>${next ? `encore <strong>${hm(total - done)}</strong>` : ""}</span></div>
      <div class="track"><i style="width:${total ? (done / total) * 100 : 0}%"></i></div>`;

    if (!list.length) {
      html += `<div class="empty">Aucun titre à afficher. Change de saga ou de contenu avec les boutons du haut.</div>`;
    } else if (next) {
      html += heroHTML(next, num[next.id]);
      const rc = recapOf(next);
      if (rc) html += `<section class="recap glass"><h4>À savoir avant de lancer</h4><p>${esc(rc)}</p></section>`;
      const after = list.slice(list.indexOf(next) + 1).filter((f) => !entry(f.id).seen).slice(0, 10);
      if (after.length) html += `<div class="section-title"><h3>Ensuite</h3><span>${list.length - seenN - 1} restants</span></div><div class="carousel">${after.map((f) => cardHTML(f, num[f.id])).join("")}</div>`;
    } else {
      const lastF = list[list.length - 1];
      html += `<article class="hero">${img(lastF)}<div class="hero-panel glass">
        <div class="hero-title marquee">Marathon terminé</div>
        <div class="hero-meta">${list.length} titres, ${hm(done)} devant l'écran.</div>
        <div class="perfo"></div>
        <div class="hero-actions" style="grid-template-columns:1fr"><button class="btn btn-light" data-act="tab" data-tab="bilan">Voir mon bilan</button></div>
      </div></article>`;
    }

    const last = list.filter((f) => entry(f.id).seen)
      .sort((a, b) => (entry(b.id).date || "").localeCompare(entry(a.id).date || "") || list.indexOf(b) - list.indexOf(a))[0];
    if (last) {
      const r = entry(last.id).rating;
      html += `<div class="section-title"><h3>Dernier vu</h3></div>` + lastHTML(last, r ? `${r}/10` : "Noter");
    }
    view.innerHTML = html;
  }

  // ---------- Vue Liste ----------
  function ring(p) {
    const c = 2 * Math.PI * 20;
    return `<svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" stroke-dasharray="${c * p} ${c}"/></svg>`;
  }

  function rowHTML(f, n, isNext) {
    const e = entry(f.id);
    const bits = [];
    if (f.kind !== "film") bits.push(`<span class="tag">${esc(f.kind === "serie" ? `Saison ${f.season}` : "Spécial")}</span>`);
    if (f.alt) bits.push(`<span class="tag alt">Univers alt.</span>`);
    bits.push(`<span>${f.year || ""}</span>`);
    if (isSerie(f) && !e.seen && e.ep) bits.push(`<span>${e.ep}/${f.eps} ép.</span>`);
    else if (f.runtime) bits.push(`<span>${hm(f.runtime)}</span>`);
    if (e.rating) bits.push(`<span class="score">${e.rating}/10</span>`);
    if (e.comment) bits.push(`<span aria-label="commentaire">✎</span>`);
    const p = progress(f);
    const checkInner = e.seen ? tick : p > 0 ? `${ring(p)}<span class="part">${e.ep}</span>` : "";
    return `
      <div class="row-wrap${e.seen ? " is-seen" : ""}">
        <div class="row${e.seen ? " seen" : ""}${isNext ? " is-next" : ""}" data-act="open" data-id="${esc(f.id)}" tabindex="0" role="button">
          <span class="thumb">${img(f, "")}<b class="marquee">${n}</b></span>
          <span class="main"><span class="t">${esc(f.title)}</span><span class="s">${bits.join("")}</span></span>
          <button class="check" data-act="check" data-id="${esc(f.id)}" aria-label="${e.seen ? "Marquer comme pas vu" : "Marquer comme vu"}">${checkInner}</button>
        </div>
      </div>`;
  }

  function renderListe() {
    const list = visible();
    const num = numbering(list);
    const next = nextOf(list);
    const f = P().filter;
    let html = `<div class="chips">
      ${[["all", "Tous"], ["todo", "À voir"], ["seen", "Vus"]].map(([v, l]) => `<button class="chip-btn glass${f === v ? " on" : ""}" data-act="filter" data-v="${v}">${l}</button>`).join("")}
    </div>`;
    const groups = [];
    list.forEach((it) => {
      const label = P().order === "chrono" ? it.section || "" : it.phase ? `Phase ${it.phase}` : "";
      const key = `${it.saga}|${label}`;
      let g = groups[groups.length - 1];
      if (!g || g.key !== key) groups.push((g = { key, saga: it.saga, label, items: [] }));
      g.items.push(it);
    });
    let shown = 0;
    groups.forEach((g) => {
      const rows = g.items.filter((it) => f === "all" || (f === "seen") === !!entry(it.id).seen);
      if (!rows.length) return;
      shown += rows.length;
      const seen = g.items.filter((it) => entry(it.id).seen).length;
      const sagaName = sagaById(g.saga)?.short || sagaById(g.saga)?.name || "";
      const label = g.label || sagaName;
      html += `<div class="group-head"><span class="marquee">${esc(P().saga === ALL && g.label ? `${sagaName}, ${label}` : label)}</span><span>${seen}/${g.items.length}</span></div>
        <div class="rows">${rows.map((it) => rowHTML(it, num[it.id], next && next.id === it.id)).join("")}</div>`;
    });
    if (!shown) html += `<div class="empty">${f === "seen" ? "Rien de vu pour l'instant. Coche ton premier titre dans « Tous »." : "Tout est vu ici."}</div>`;
    else html += `<p class="hint">Glisse une ligne vers la droite pour la cocher.</p>`;
    view.innerHTML = html;
  }

  // ---------- Vue Affiches ----------
  function renderMur() {
    const list = visible();
    const num = numbering(list);
    if (!list.length) { view.innerHTML = `<div class="empty">Aucun titre à afficher.</div>`; return; }
    view.innerHTML = `<div class="wall">${list.map((f) => {
      const e = entry(f.id);
      const p = progress(f);
      const cls = e.seen ? " lit" : p > 0 ? " partial" : "";
      return `
        <button class="poster${cls}" data-act="open" data-id="${esc(f.id)}" aria-label="${esc(f.title)}${e.seen ? ", vu" : ""}">
          <span class="frame">
            ${img(f, "")}
            ${f.kind !== "film" ? `<span class="pk pill glass">${esc(f.kind === "serie" ? `Saison ${f.season}` : "Spécial")}</span>` : ""}
            ${e.seen ? `<span class="stamp marquee">VU${e.rating ? `<small>${e.rating}/10</small>` : ""}</span>` : ""}
            <span class="pt marquee">${esc(f.title)}</span>
            ${isSerie(f) && !e.seen && p > 0 ? `<span class="ep-bar"><i style="width:${p * 100}%"></i></span>` : ""}
          </span>
          <span class="cap"><span>N° ${num[f.id]}</span><span>${f.year || ""}</span></span>
        </button>`;
    }).join("")}</div>`;
  }

  // ---------- Vue Bilan ----------
  function renderBilan() {
    const list = visible();
    const seen = list.filter((f) => entry(f.id).seen);
    const done = list.reduce((a, f) => a + watched(f), 0);
    const total = list.reduce((a, f) => a + (f.runtime || 0), 0);
    const ratings = list.map((f) => entry(f.id).rating).filter(Boolean);
    const avg = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1).replace(".", ",") : "–";
    const eps = list.filter(isSerie).reduce((a, f) => a + (entry(f.id).seen ? f.eps : entry(f.id).ep || 0), 0);

    let html = accountCardHTML() + `
      <div class="big-stat"><div class="marquee">${hm(done)}</div>
      <p>devant l'écran, sur ${hm(total)} au total (${total ? Math.round((done / total) * 100) : 0} %)</p></div>
      <div class="stat-row">
        <div class="stat glass"><b>${seen.length}</b><span>titres vus sur ${list.length}</span></div>
        <div class="stat glass"><b>${avg}</b><span>note moyenne</span></div>
        <div class="stat glass"><b>${eps}</b><span>épisodes vus</span></div>
      </div>`;

    const phases = [...new Set(list.map((f) => f.phase).filter(Boolean))].sort((a, b) => a - b);
    if (phases.length) {
      html += `<div class="section-title"><h3>Par phase</h3></div><div class="panel glass"><div class="phase-bars">${phases.map((ph) => {
        const items = list.filter((f) => f.phase === ph);
        const p = items.reduce((a, f) => a + progress(f), 0) / items.length;
        return `<div class="pb-line"><span class="marquee">Phase ${ph}</span><div class="track"><i style="width:${p * 100}%"></i></div><span class="n">${items.filter((f) => entry(f.id).seen).length}/${items.length}</span></div>`;
      }).join("")}</div></div>`;
    }

    const counts = Array.from({ length: 10 }, (_, i) => ratings.filter((r) => r === i + 1).length);
    const max = Math.max(1, ...counts);
    html += `<div class="section-title"><h3>Tes notes</h3><span>${ratings.length} notés</span></div>`;
    html += ratings.length
      ? `<div class="panel glass"><div class="histo">${counts.map((c, i) => `<div><i class="${c ? "" : "zero"}" style="height:${(c / max) * 100}%" title="${c} titre(s) à ${i + 1}/10"></i><span>${i + 1}</span></div>`).join("")}</div></div>`
      : `<p class="note">Note un titre depuis sa fiche pour voir la répartition ici.</p>`;

    const top = list.filter((f) => entry(f.id).rating).sort((a, b) => entry(b.id).rating - entry(a.id).rating || list.indexOf(a) - list.indexOf(b)).slice(0, 5);
    if (top.length) {
      html += `<div class="section-title"><h3>Ton top ${top.length}</h3></div><div class="podium">${top.map((f, i) =>
        lastHTML(f, `${entry(f.id).rating}/10`, `<span class="rank marquee">${i + 1}</span>`)).join("")}</div>`;
    }

    html += `<div class="section-title"><h3>Données</h3></div>
      <div class="settings glass">
        <button data-act="tmdb">Affiches officielles ${Posters.enabled ? `<span class="badge">activées</span>` : ""}</button>
        <button data-act="add">Ajouter un film ou une série</button>
        <button data-act="newSaga">Créer une saga</button>
        <button data-act="export">Exporter une sauvegarde</button>
        <button data-act="import">Importer une sauvegarde</button>
        <button class="danger" data-act="reset">Effacer la progression affichée</button>
      </div>
      <p class="note">${Posters.enabled ? "Affiches fournies par TMDB. Cette app utilise l'API TMDB sans être approuvée ni certifiée par TMDB. " : "Sans affiches officielles, chaque titre a une illustration générée. "}Tu peux aussi mettre ta propre photo depuis la fiche d'un titre. Durées approximatives. Tout reste sur ce téléphone.</p>`;
    view.innerHTML = html;
  }

  function render() {
    renderBar();
    ({ seance: renderSeance, liste: renderListe, mur: renderMur, bilan: renderBilan }[P().tab] || renderSeance)();
  }

  // ---------- Actions ----------
  function snapshot(id) {
    const prev = state.entries[id] ? { ...state.entries[id] } : null;
    return () => { if (prev) state.entries[id] = prev; else delete state.entries[id]; save(); render(); };
  }
  function setSeen(id, seen) {
    const f = byId(id);
    const e = entry(id);
    const patch = { seen, date: seen ? e.date || today() : e.date };
    if (isSerie(f)) patch.ep = seen ? f.eps : e.ep === f.eps ? 0 : e.ep;
    setEntry(id, patch);
  }
  function toggleSeen(id) {
    const undo = snapshot(id);
    const seen = !entry(id).seen;
    setSeen(id, seen);
    buzz();
    render();
    toast(seen ? `${byId(id).title} : vu` : "Marqué comme pas vu", undo);
  }
  function addEpisode(id, delta) {
    const f = byId(id);
    const e = entry(id);
    const ep = Math.max(0, Math.min(f.eps, (e.seen ? f.eps : e.ep || 0) + delta));
    const seen = ep === f.eps;
    setEntry(id, { ep, seen, date: seen ? e.date || today() : e.date });
    buzz();
    return { ep, seen };
  }

  // ---------- Feuilles ----------
  const sheet = $("sheet");
  let sheetCtx = null;
  function openSheet(html, ctx = {}) {
    sheetCtx = ctx;
    sheet.innerHTML = `<div class="sheet-head"><div class="grabber"></div></div>${html}`;
    sheet.style.translate = "";
    sheet.hidden = false;
    $("backdrop").hidden = false;
    sheet.scrollTop = 0;
    document.body.style.overflow = "hidden";
  }
  function closeSheet() {
    if (sheetCtx && sheetCtx.onClose) sheetCtx.onClose();
    sheet.hidden = true;
    $("backdrop").hidden = true;
    document.body.style.overflow = "";
    sheetCtx = null;
    render();
  }

  function filmSheet(id, opts = {}) {
    const f = byId(id);
    if (!f) return;
    const e = entry(id);
    const meta = [kindLabel(f), f.year, f.phase ? `phase ${f.phase}` : null, f.runtime ? `≈ ${hm(f.runtime)}` : null].filter(Boolean).join(", ");
    const custom = state.customFilms.some((c) => c.id === id);
    openSheet(`
      <div class="film-hero">${img(f, "", "w780")}
        <div class="img-btns">
          ${Posters.enabled ? `<button class="pill glass" data-act="pickPoster">Changer d'affiche</button>` : ""}
          <button class="pill glass" data-act="pickImg">${Images.has(id) ? "Changer la photo" : "Ma photo"}</button>
        </div>
        <div class="txt"><div class="marquee">${esc(f.title)}</div><p>${esc(meta)}${f.alt ? ". Univers alternatif." : ""}</p></div>
      </div>
      ${recapOf(f) ? `<div class="recap-in"><h4>À savoir</h4><p>${esc(recapOf(f))}</p></div>` : ""}
      ${isSerie(f) ? `<div class="field"><span>Épisodes vus</span>
        <div class="stepper"><button data-act="epm" aria-label="Un épisode de moins">−</button>
        <output class="marquee" id="epOut">${e.seen ? f.eps : e.ep || 0}<small> / ${f.eps}</small></output>
        <button data-act="epp" aria-label="Un épisode de plus">+</button></div></div>` : ""}
      <div class="group">
        <label class="toggle-row">${f.kind === "serie" ? "Saison vue" : "Vu"}<input type="checkbox" class="switch" id="fsSeen" ${e.seen ? "checked" : ""}></label>
        <label class="field-inline">Date<input type="date" id="fsDate" value="${esc(e.date || "")}"></label>
      </div>
      <div class="field"><span>Note <b id="fsRateLbl" class="score">${e.rating ? `${e.rating}/10` : ""}</b></span>
        <div class="punches" id="fsRate">${punches(e.rating)}</div></div>
      <label class="field"><span>Commentaire</span><textarea id="fsComment" placeholder="Ton avis, les scènes post-génériques, les théories…">${esc(e.comment || "")}</textarea></label>
      <div class="sheet-actions">
        ${Images.has(id) ? `<button class="btn btn-glass glass" data-act="rmImg">Retirer la photo</button>` : ""}
        ${custom ? `<button class="btn btn-line" data-act="delete">Supprimer</button>` : ""}
        <button class="btn btn-light" data-act="close">OK</button>
      </div>`, { id, onClose: flushComment });
    if (opts.rate) toast("Vu ! Donne-lui une note.");
  }
  const punches = (r) => Array.from({ length: 10 }, (_, i) =>
    `<button data-act="rate" data-r="${i + 1}" class="${r === i + 1 ? "on" : r > i ? "in" : ""}" aria-label="${i + 1} sur 10">${i + 1}</button>`).join("");

  let commentTimer;
  function flushComment() {
    clearTimeout(commentTimer);
    const ta = $("fsComment");
    if (ta && sheetCtx && sheetCtx.id) setEntry(sheetCtx.id, { comment: ta.value.trim() ? ta.value : undefined });
  }

  function sagaSheet() {
    const item = (id, name) => {
      const list = visible({ saga: id });
      const p = list.length ? list.reduce((a, f) => a + progress(f), 0) / list.length : 0;
      const cover = nextOf(list) || list[0];
      return `<button class="saga-item${P().saga === id ? " on" : ""}" data-act="pickSaga" data-v="${esc(id)}">
        ${cover ? img(cover, "") : ""}<span class="info"><span class="marquee">${esc(name)}</span><br><small>${list.filter((f) => entry(f.id).seen).length} vus sur ${list.length}</small>
        <div class="track"><i style="width:${p * 100}%"></i></div></span></button>`;
    };
    openSheet(`<h2>Sagas</h2>
      ${sagas().map((s) => item(s.id, s.name)).join("")}
      ${sagas().length > 1 ? item(ALL, "Toutes les sagas") : ""}
      <div class="sheet-actions"><button class="btn btn-glass glass" data-act="newSaga">Créer une saga</button></div>`);
  }

  function optsSheet() {
    const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-act="pref" data-k="${key}" data-v="${v}" class="${P()[key] === v ? "on" : ""}">${l}</button>`).join("")}</div>`;
    openSheet(`<h2>Affichage</h2>
      <div class="field"><span>Ordre</span>${seg("order", [["chrono", "Chronologique"], ["release", "Sortie"]])}</div>
      <div class="field"><span>Contenu</span>${seg("content", [["all", "Tout"], ["film", "Films"], ["serie", "Séries"]])}</div>
      <div class="group"><label class="toggle-row"><span>Univers alternatifs<small>What If…?, X-Men '97, Marvel Zombies…</small></span>
        <input type="checkbox" class="switch" id="optAlt" ${P().showAlt ? "checked" : ""}></label></div>
      <div class="sheet-actions"><button class="btn btn-light" data-act="close">OK</button></div>`);
  }

  function addSheet() {
    const cur = P().saga === ALL ? "mcu" : P().saga;
    openSheet(`<h2>Ajouter un titre</h2>
      <label class="field"><span>Titre</span><input id="afTitle" autocomplete="off"></label>
      <div class="field"><span>Type</span><div class="seg" id="afKind">
        <button data-act="afKind" data-v="film" class="on">Film</button><button data-act="afKind" data-v="serie">Série</button><button data-act="afKind" data-v="special">Spécial</button></div></div>
      <label class="field"><span>Saga</span><select id="afSaga">${sagas().map((s) => `<option value="${esc(s.id)}" ${s.id === cur ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></label>
      <div class="row2">
        <label class="field"><span>Année</span><input id="afYear" type="number" inputmode="numeric" placeholder="2024"></label>
        <label class="field"><span>Durée (min)</span><input id="afRuntime" type="number" inputmode="numeric" placeholder="120"></label>
      </div>
      <div class="row2" id="afSerie" hidden>
        <label class="field"><span>Saison</span><input id="afSeason" type="number" inputmode="numeric" value="1"></label>
        <label class="field"><span>Épisodes</span><input id="afEps" type="number" inputmode="numeric" placeholder="8"></label>
      </div>
      <label class="field"><span>Position chronologique</span><input id="afPos" type="number" inputmode="decimal" placeholder="Vide = à la fin"></label>
      <p class="note">5 le place en 5ᵉ position, 5.5 entre le 5ᵉ et le 6ᵉ.</p>
      <div class="sheet-actions"><button class="btn btn-glass glass" data-act="close">Annuler</button><button class="btn btn-light" data-act="addSave">Ajouter</button></div>`, { kind: "film" });
  }

  function newSagaSheet() {
    openSheet(`<h2>Créer une saga</h2>
      <label class="field"><span>Nom</span><input id="asName" placeholder="Star Wars, Harry Potter…" autocomplete="off"></label>
      <label class="field"><span>Nom court, pour l'en-tête</span><input id="asShort" placeholder="Star Wars" autocomplete="off"></label>
      <div class="sheet-actions"><button class="btn btn-glass glass" data-act="close">Annuler</button><button class="btn btn-light" data-act="sagaSave">Créer</button></div>`);
  }

  // ---------- Événements ----------
  document.querySelector(".tabs").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-tab]");
    if (!b) return;
    P().tab = b.dataset.tab; save(); render(); window.scrollTo(0, 0);
  });
  $("sagaBtn").addEventListener("click", sagaSheet);
  $("optsBtn").addEventListener("click", optsSheet);
  $("backdrop").addEventListener("click", closeSheet);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !sheet.hidden) closeSheet();
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.classList && ev.target.classList.contains("row")) { ev.preventDefault(); filmSheet(ev.target.dataset.id); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) flushComment(); });

  let suppressClick = false;
  view.addEventListener("click", (ev) => {
    if (suppressClick) { suppressClick = false; return; }
    const el = ev.target.closest("[data-act]");
    if (!el) return;
    const { act, id } = el.dataset;
    if (act === "open") filmSheet(id);
    else if (act === "check") { ev.stopPropagation(); toggleSeen(id); }
    else if (act === "seen") {
      setSeen(id, true); buzz(); render();
      filmSheet(id, { rate: true });
    } else if (act === "ep") {
      const r = addEpisode(id, 1); render();
      if (r.seen) filmSheet(id, { rate: true }); else toast(`Épisode ${r.ep} vu`);
    } else if (act === "filter") { P().filter = el.dataset.v; save(); render(); }
    else if (act === "tab") { P().tab = el.dataset.tab; save(); render(); window.scrollTo(0, 0); }
    else if (act === "add") addSheet();
    else if (act === "newSaga") newSagaSheet();
    else if (act === "export") exportData();
    else if (act === "import") $("importFile").click();
    else if (act === "reset") resetData();
    else if (act === "tmdb") tmdbSheet();
    else if (act === "account") accountSheet();
    else if (act === "hideTip") { P().hideCloudTip = true; save(true); render(); }
  });

  sheet.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-act]");
    if (!el) return;
    const act = el.dataset.act;
    const id = sheetCtx && sheetCtx.id;
    if (act === "close") closeSheet();
    else if (act === "rate") {
      const r = Number(el.dataset.r);
      const nr = entry(id).rating === r ? undefined : r;
      setEntry(id, { rating: nr });
      $("fsRate").innerHTML = punches(nr);
      $("fsRateLbl").textContent = nr ? `${nr}/10` : "";
      buzz();
    } else if (act === "epp" || act === "epm") {
      const f = byId(id);
      const r = addEpisode(id, act === "epp" ? 1 : -1);
      $("epOut").innerHTML = `${r.ep}<small> / ${f.eps}</small>`;
      $("fsSeen").checked = r.seen;
      $("fsDate").value = entry(id).date || "";
    } else if (act === "delete") {
      const f = byId(id);
      if (!confirm(`Supprimer « ${f.title} » ?`)) return;
      state.customFilms = state.customFilms.map((c) => (c.id === id ? { ...c, removed: true, t: Date.now() } : c));
      state.entries[id] = { t: Date.now() };
      save(); sheetCtx.onClose = null; closeSheet();
    } else if (act === "pickSaga") { P().saga = el.dataset.v; save(); closeSheet(); window.scrollTo(0, 0); }
    else if (act === "pref") {
      P()[el.dataset.k] = el.dataset.v; save();
      el.parentElement.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === el));
      renderBar();
    } else if (act === "newSaga") newSagaSheet();
    else if (act === "afKind") {
      sheetCtx.kind = el.dataset.v;
      el.parentElement.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === el));
      $("afSerie").hidden = el.dataset.v !== "serie";
    } else if (act === "addSave") saveCustom();
    else if (act === "pickImg") $("imageFile").click();
    else if (act === "pickPoster") posterPicker(id);
    else if (act === "choosePoster") {
      const c = sheetCtx.cands[Number(el.dataset.i)];
      Posters.choose(sheetCtx.id, c); buzz(); toast("Affiche choisie"); filmSheet(sheetCtx.id);
    } else if (act === "backFilm") filmSheet(sheetCtx.id);
    else if (act === "tmdbSave") tmdbSave(false);
    else if (act === "authMode") { sheetCtx.mode = el.dataset.v; accountSheet(sheetCtx.mode); }
    else if (act === "authGo") authGo();
    else if (act === "authReset") authReset();
    else if (act === "authGoogle") authGoogle();
    else if (act === "signOut") { Cloud.signOut().then(() => { toast("Déconnecté. Tes notes restent sur ce téléphone."); closeSheet(); }); }
    else if (act === "tmdbReload") tmdbSave(true);
    else if (act === "rmImg") { Images.remove(id).then(() => { toast("Photo retirée"); filmSheet(id); syncImage(id, true); }); }
    else if (act === "sagaSave") saveSaga();
  });

  sheet.addEventListener("change", (ev) => {
    const id = sheetCtx && sheetCtx.id;
    if (ev.target.id === "fsSeen") {
      setSeen(id, ev.target.checked); buzz();
      $("fsDate").value = entry(id).date || "";
      const f = byId(id);
      if (isSerie(f)) $("epOut").innerHTML = `${entry(id).ep || 0}<small> / ${f.eps}</small>`;
    } else if (ev.target.id === "fsDate") setEntry(id, { date: ev.target.value || undefined });
    else if (ev.target.id === "optAlt") { P().showAlt = ev.target.checked; save(); }
    else if (ev.target.id === "tmdbOn") { Posters.setEnabled(ev.target.checked); }
  });
  sheet.addEventListener("input", (ev) => {
    if (ev.target.id !== "fsComment") return;
    clearTimeout(commentTimer);
    commentTimer = setTimeout(flushComment, 400);
  });

  // Fermer une feuille en la tirant vers le bas
  (() => {
    let startY = null, dy = 0;
    sheet.addEventListener("pointerdown", (ev) => {
      if (!ev.target.closest(".sheet-head")) return;
      startY = ev.clientY; dy = 0;
      sheet.setPointerCapture(ev.pointerId);
    });
    sheet.addEventListener("pointermove", (ev) => {
      if (startY === null) return;
      dy = Math.max(0, ev.clientY - startY);
      sheet.style.translate = `0 ${dy}px`;
    });
    const end = () => {
      if (startY === null) return;
      startY = null;
      if (dy > 90) closeSheet();
      else sheet.style.translate = "";
    };
    sheet.addEventListener("pointerup", end);
    sheet.addEventListener("pointercancel", end);
  })();

  // Glisser une ligne vers la droite pour la cocher
  (() => {
    let s = null;
    view.addEventListener("pointerdown", (ev) => {
      const row = ev.target.closest(".row");
      if (!row || ev.target.closest(".check") || ev.pointerType === "mouse" && ev.button !== 0) return;
      s = { x: ev.clientX, y: ev.clientY, row, locked: false, dx: 0 };
    });
    view.addEventListener("pointermove", (ev) => {
      if (!s) return;
      const dx = ev.clientX - s.x, dy = ev.clientY - s.y;
      if (!s.locked) {
        if (Math.abs(dy) > 10) { s = null; return; }
        if (dx > 10 && dx > Math.abs(dy)) { s.locked = true; s.row.classList.add("dragging"); s.row.parentElement.classList.add("swiping"); }
        else return;
      }
      s.dx = Math.max(0, Math.min(dx, 140));
      s.row.style.transform = `translateX(${s.dx}px)`;
    });
    const end = () => {
      if (!s) return;
      const { row, locked, dx } = s;
      s = null;
      if (!locked) return;
      row.classList.remove("dragging");
      row.style.transform = "";
      setTimeout(() => row.parentElement && row.parentElement.classList.remove("swiping"), 250);
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 350);
      if (dx > 80) toggleSeen(row.dataset.id);
    };
    view.addEventListener("pointerup", end);
    view.addEventListener("pointercancel", end);
  })();

  // ---------- Comptes et synchronisation ----------
  const cloud = { available: false, user: null, status: "", lastSync: 0, unsub: null, timer: null, pushing: false };

  function mergeRemote(remote) {
    // renvoie { changed: le local a bougé, localNewer: le local a des choses que le cloud n'a pas }
    let changed = false, localNewer = false;
    const re = remote.entries || {};
    const ids = new Set([...Object.keys(re), ...Object.keys(state.entries)]);
    ids.forEach((id) => {
      const L = state.entries[id], R = re[id];
      const lt = L ? L.t || 0 : -1, rt = R ? R.t || 0 : -1;
      if (rt > lt) { state.entries[id] = R; changed = true; }
      else if (lt > rt) localNewer = true;
    });
    const mergeList = (key) => {
      const map = new Map(state[key].map((x) => [x.id, x]));
      (remote[key] || []).forEach((r) => {
        const l = map.get(r.id);
        if (!l || (r.t || 0) > (l.t || 0)) { map.set(r.id, r); changed = true; }
        else if ((l.t || 0) > (r.t || 0)) localNewer = true;
      });
      state[key].forEach((l) => { if (!(remote[key] || []).some((r) => r.id === l.id)) localNewer = true; });
      state[key] = [...map.values()];
    };
    mergeList("customFilms");
    mergeList("customSagas");
    if (remote.tmdb && Posters.absorb(remote.tmdb)) changed = true;
    const pd = Posters.dump();
    if (pd.key && (!remote.tmdb || !remote.tmdb.key || Object.keys(pd.map).length > Object.keys(remote.tmdb.map || {}).length)) localNewer = true;
    return { changed, localNewer };
  }

  function payload() {
    return { v: 2, entries: state.entries, customFilms: state.customFilms, customSagas: state.customSagas, tmdb: Posters.dump(), updatedAt: Date.now() };
  }

  function scheduleSync() {
    if (!cloud.user) return;
    clearTimeout(cloud.timer);
    cloud.timer = setTimeout(pushNow, 1200);
  }
  async function pushNow() {
    if (!cloud.user) return;
    try { await Cloud.save(cloud.user.uid, payload()); }
    catch (e) { cloud.status = "Synchro en attente"; }
  }
  window.onPostersChange = () => scheduleSync();

  async function syncImage(id, removed) {
    if (!cloud.user) return;
    try {
      if (removed) await Cloud.deleteImage(cloud.user.uid, id);
      else { const d = await Images.dataUrl(id); if (d) await Cloud.putImage(cloud.user.uid, id, d); }
    } catch (e) {}
  }
  async function syncAllImages() {
    try {
      const remote = await Cloud.listImages(cloud.user.uid);
      for (const [id, v] of Object.entries(remote)) if (!Images.has(id) && v.data) await Images.putDataUrl(id, v.data);
      for (const id of Images.ids()) if (!remote[id]) await syncImage(id);
      render();
    } catch (e) {}
  }

  function onUser(u) {
    if (cloud.unsub) { cloud.unsub(); cloud.unsub = null; }
    cloud.user = u;
    if (!u) { cloud.status = ""; render(); return; }
    cloud.status = "Synchronisation…";
    let first = true;
    cloud.unsub = Cloud.subscribe(u.uid, (data, meta) => {
      if (data) {
        const { changed, localNewer } = mergeRemote(data);
        if (changed) { save(true); render(); }
        if (localNewer || first) scheduleSync();
      } else {
        pushNow(); // premier compte : on envoie tout ce qui est sur ce téléphone
      }
      if (!meta.fromCache && !meta.hasPendingWrites) { cloud.status = "Synchronisé"; cloud.lastSync = Date.now(); }
      else if (meta.fromCache) cloud.status = "Hors ligne, synchro dès le retour du réseau";
      if (first) { first = false; syncAllImages(); }
      refreshAccountUI();
    }, () => { cloud.status = "Synchro impossible pour l'instant"; refreshAccountUI(); });
    render();
  }

  function refreshAccountUI() {
    const s = $("cloudStatus");
    if (s) s.textContent = cloud.status;
    if (P().tab === "bilan" && sheet.hidden) render();
  }

  function accountCardHTML() {
    if (!cloud.available) return "";
    if (cloud.user) return `<button class="account glass" data-act="account">
        <span class="avatar">${esc((cloud.user.email || "?")[0].toUpperCase())}</span>
        <span><b>${esc(cloud.user.email || "Compte Google")}</b><br><small>${esc(cloud.status || "Connecté")}</small></span></button>`;
    return `<button class="account glass" data-act="account"><span class="avatar">☁︎</span>
        <span><b>Se connecter</b><br><small>Sauvegarde tes notes et retrouve-les partout</small></span></button>`;
  }

  const authErr = (e) => ({
    "auth/invalid-credential": "E-mail ou mot de passe incorrect.",
    "auth/wrong-password": "E-mail ou mot de passe incorrect.",
    "auth/user-not-found": "Aucun compte avec cet e-mail. Crée-le avec « Créer un compte ».",
    "auth/email-already-in-use": "Un compte existe déjà avec cet e-mail. Connecte-toi.",
    "auth/weak-password": "Mot de passe trop court : 6 caractères minimum.",
    "auth/invalid-email": "Cet e-mail n'est pas valide.",
    "auth/missing-password": "Entre ton mot de passe.",
    "auth/network-request-failed": "Pas de connexion internet.",
    "auth/too-many-requests": "Trop d'essais. Réessaie dans quelques minutes.",
    "auth/popup-blocked": "La fenêtre Google a été bloquée. Utilise plutôt ton e-mail.",
    "auth/popup-closed-by-user": "Connexion Google annulée.",
    "auth/operation-not-supported-in-this-environment": "Google ne marche pas dans l'app installée. Utilise ton e-mail.",
    "auth/unauthorized-domain": "Ce site n'est pas autorisé dans Firebase (Authentication › Paramètres › Domaines autorisés)."
  }[e && e.code] || "Impossible de se connecter. Réessaie.");

  function accountSheet(mode) {
    if (!cloud.available) {
      openSheet(`<h2>Compte</h2><p class="sheet-text">Les comptes ne sont pas encore activés sur cette version de l'app.</p>
        <div class="sheet-actions"><button class="btn btn-light" data-act="close">OK</button></div>`);
      return;
    }
    if (cloud.user) {
      openSheet(`<h2>Ton compte</h2>
        <div class="group"><div class="toggle-row"><span>${esc(cloud.user.email || "Compte Google")}<small id="cloudStatus">${esc(cloud.status)}</small></span></div></div>
        <p class="sheet-text">Tes vus, épisodes, notes, commentaires, photos et affiches sont sauvegardés et synchronisés sur tous les appareils où tu te connectes.</p>
        <div class="sheet-actions"><button class="btn btn-glass glass" data-act="signOut">Se déconnecter</button><button class="btn btn-light" data-act="close">OK</button></div>`);
      return;
    }
    mode = mode || (sheetCtx && sheetCtx.mode) || "in";
    openSheet(`<h2>${mode === "up" ? "Créer un compte" : "Se connecter"}</h2>
      <p class="sheet-text">Tes notes seront sauvegardées en ligne et fusionnées avec celles déjà sur ce téléphone.</p>
      <div class="seg"><button data-act="authMode" data-v="in" class="${mode === "in" ? "on" : ""}">Connexion</button><button data-act="authMode" data-v="up" class="${mode === "up" ? "on" : ""}">Nouveau compte</button></div>
      <label class="field"><span>E-mail</span><input id="auEmail" type="email" autocomplete="email" inputmode="email" autocapitalize="off"></label>
      <label class="field"><span>Mot de passe</span><input id="auPw" type="password" autocomplete="${mode === "up" ? "new-password" : "current-password"}" placeholder="${mode === "up" ? "6 caractères minimum" : ""}"></label>
      <p class="note" id="auMsg"></p>
      <div class="sheet-actions"><button class="btn btn-light" data-act="authGo">${mode === "up" ? "Créer mon compte" : "Se connecter"}</button></div>
      ${mode === "in" ? `<div class="sheet-actions"><button class="btn btn-glass glass" data-act="authReset">Mot de passe oublié</button></div>` : ""}
      <div class="sheet-actions"><button class="btn btn-glass glass" data-act="authGoogle">Continuer avec Google</button></div>`, { mode });
  }
  async function authGo() {
    const email = $("auEmail").value.trim(), pw = $("auPw").value, msg = $("auMsg");
    msg.textContent = "Un instant…";
    try {
      if (sheetCtx.mode === "up") await Cloud.signUp(email, pw); else await Cloud.signIn(email, pw);
      closeSheet(); toast(sheetCtx && sheetCtx.mode === "up" ? "Compte créé, tes notes sont sauvegardées" : "Connecté, synchronisation en cours");
    } catch (e) { msg.textContent = authErr(e); }
  }
  async function authReset() {
    const email = $("auEmail").value.trim(), msg = $("auMsg");
    if (!email) { msg.textContent = "Entre ton e-mail, puis appuie à nouveau sur « Mot de passe oublié »."; return; }
    try { await Cloud.reset(email); msg.textContent = "E-mail envoyé. Suis le lien pour choisir un nouveau mot de passe."; }
    catch (e) { msg.textContent = authErr(e); }
  }
  async function authGoogle() {
    const msg = $("auMsg");
    try { await Cloud.google(); closeSheet(); toast("Connecté, synchronisation en cours"); }
    catch (e) { if (msg) msg.textContent = authErr(e); }
  }

  function startCloud() {
    if (!window.FIREBASE_CONFIG || !window.FIREBASE_CONFIG.apiKey) return;
    const s = document.createElement("script");
    s.src = "cloud.js";
    s.onload = () => {
      try {
        if (window.Cloud && Cloud.init(window.FIREBASE_CONFIG)) { cloud.available = true; Cloud.onUser(onUser); render(); }
      } catch (e) {}
    };
    document.head.appendChild(s);
  }

  // ---------- Affiches TMDB ----------
  function tmdbSheet(msg = "") {
    openSheet(`<h2>Affiches officielles</h2>
      <p class="sheet-text">L'app peut charger les vraies affiches depuis TMDB, la base de films utilisée par Letterboxd. Il te faut une clé API gratuite, pour un usage personnel :</p>
      <ol class="steps">
        <li>Crée un compte sur <b>themoviedb.org</b>.</li>
        <li>Va dans <b>Paramètres › API</b> et demande une clé <b>Developer</b>.</li>
        <li>Copie la <b>clé API</b> ou le <b>jeton d'accès en lecture</b>, puis colle-le ici.</li>
      </ol>
      <label class="field"><span>Clé ou jeton TMDB</span><input id="tmdbKey" value="${esc(Posters.key)}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Colle ta clé ici"></label>
      ${Posters.key ? `<div class="group"><label class="toggle-row">Afficher les affiches<input type="checkbox" class="switch" id="tmdbOn" ${Posters.enabled ? "checked" : ""}></label></div>` : ""}
      <p class="note" id="tmdbMsg">${esc(msg || (Posters.count() ? `${Posters.count()} affiches enregistrées.` : ""))}</p>
      <div class="sheet-actions">
        ${Posters.count() ? `<button class="btn btn-glass glass" data-act="tmdbReload">Tout recharger</button>` : ""}
        <button class="btn btn-light" data-act="tmdbSave">${Posters.count() ? "Compléter" : "Charger les affiches"}</button>
      </div>
      <p class="note">Cette app utilise l'API TMDB sans être approuvée ni certifiée par TMDB. Les affiches sont gardées sur ton téléphone pour le hors ligne.</p>`);
  }
  async function tmdbSave(force) {
    const k = $("tmdbKey").value.trim();
    if (!k) { toast("Colle d'abord ta clé TMDB"); return; }
    Posters.setKey(k);
    const msg = $("tmdbMsg");
    msg.textContent = "Vérification de la clé…";
    try { await Posters.test(); }
    catch (e) { msg.textContent = e.message === "cle" ? "Clé refusée par TMDB. Vérifie que tu as copié la clé en entier." : "Impossible de joindre TMDB. Vérifie ta connexion."; return; }
    Posters.setEnabled(true);
    const items = allItems();
    try {
      const r = await Posters.loadAll(items, (d, t) => { msg.textContent = `Chargement des affiches : ${d} sur ${t}`; }, force);
      tmdbSheet(`${Posters.count()} affiches chargées${r.missing ? `, ${r.missing} introuvables (illustration gardée)` : ""}. Si une affiche ne va pas, change-la depuis la fiche du titre.`);
      renderBar();
    } catch (e) { msg.textContent = "Clé refusée par TMDB."; }
  }
  async function posterPicker(id) {
    const f = byId(id);
    openSheet(`<h2>Choisir l'affiche</h2><p class="sheet-text">${esc(f.title)}</p><div class="picker" id="pickerGrid"><p class="note">Recherche sur TMDB…</p></div>
      <div class="sheet-actions"><button class="btn btn-glass glass" data-act="backFilm">Retour</button></div>`, { id, cands: [] });
    try {
      const cands = await Posters.candidates(f);
      if (!sheetCtx || sheetCtx.id !== id) return;
      sheetCtx.cands = cands;
      $("pickerGrid").innerHTML = cands.length ? cands.map((c, i) => `
        <button class="pick" data-act="choosePoster" data-i="${i}"><img src="${Posters.thumb(c.path)}" alt="" loading="lazy"><span>${esc(c.label)}</span></button>`).join("")
        : `<p class="note">Aucun résultat sur TMDB pour ce titre.</p>`;
    } catch (e) { $("pickerGrid").innerHTML = `<p class="note">TMDB ne répond pas. Réessaie plus tard.</p>`; }
  }

  // ---------- Ajouts ----------
  function saveCustom() {
    const title = $("afTitle").value.trim();
    if (!title) { toast("Donne un titre"); $("afTitle").focus(); return; }
    const kind = sheetCtx.kind;
    const saga = $("afSaga").value;
    const year = Number($("afYear").value) || new Date().getFullYear();
    const runtime = Number($("afRuntime").value) || undefined;
    const season = kind === "serie" ? Number($("afSeason").value) || 1 : undefined;
    const eps = kind === "serie" ? Number($("afEps").value) || undefined : undefined;
    const same = allItems().filter((f) => f.saga === saga);
    const maxOf = (k) => same.reduce((m, f) => Math.max(m, f[k] || 0), 0);
    const raw = $("afPos").value.trim().replace(",", ".");
    let chrono = maxOf("chrono") + 1;
    if (raw && !isNaN(Number(raw))) { const p = Number(raw); chrono = Number.isInteger(p) ? p - 0.5 : p; }
    const before = same.filter((f) => (f.year || 0) <= year);
    const release = (before.length ? Math.max(...before.map((f) => f.release || 0)) : 0) + 0.5;
    let id = `custom-${slug(title)}${season ? "-s" + season : ""}`;
    while (byId(id)) id += "-2";
    state.customFilms.push({ id, saga, kind, title, year, runtime, season, eps, chrono, release, custom: true, t: Date.now() });
    save(); closeSheet(); toast("Titre ajouté");
  }
  function saveSaga() {
    const name = $("asName").value.trim();
    if (!name) { toast("Donne un nom"); $("asName").focus(); return; }
    let id = `saga-${slug(name)}`;
    while (sagaById(id)) id += "-2";
    state.customSagas.push({ id, name, short: $("asShort").value.trim() || name, t: Date.now() });
    P().saga = id; save(); closeSheet();
    toast("Saga créée, ajoute ses titres dans Bilan");
  }

  // ---------- Sauvegarde ----------
  async function exportData() {
    let images = {};
    try { images = await Images.exportAll(); } catch (e) {}
    const json = JSON.stringify({ ...state, images, exportedAt: new Date().toISOString() });
    const name = `marathon-sauvegarde-${today()}.json`;
    const file = new File([json], name, { type: "application/json" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Sauvegarde Marathon" }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $("importFile").addEventListener("change", async (ev) => {
    const f = ev.target.files[0];
    ev.target.value = "";
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data.entries !== "object") throw new Error("format");
      if (!confirm("Remplacer ta progression actuelle par cette sauvegarde ?")) return;
      state = {
        ...defaults(),
        entries: data.entries,
        customFilms: Array.isArray(data.customFilms) ? data.customFilms : [],
        customSagas: Array.isArray(data.customSagas) ? data.customSagas : [],
        prefs: { ...defaultPrefs, ...(data.prefs || {}) }
      };
      try { await Images.importAll(data.images); } catch (e) {}
      save(); render(); toast("Sauvegarde importée");
    } catch (e) { toast("Ce fichier n'est pas une sauvegarde Marathon"); }
  });
  function resetData() {
    const list = visible();
    if (!confirm(`Effacer vus, épisodes, notes et commentaires des ${list.length} titres affichés ?`)) return;
    const now = Date.now();
    list.forEach((f) => { state.entries[f.id] = { t: now }; });
    save(); render(); toast("Progression effacée");
  }

  $("imageFile").addEventListener("change", async (ev) => {
    const file = ev.target.files[0];
    ev.target.value = "";
    const id = sheetCtx && sheetCtx.id;
    if (!file || !id) return;
    try { flushComment(); await Images.set(id, file); toast("Photo ajoutée"); filmSheet(id); syncImage(id); }
    catch (e) { toast("Impossible de lire cette image"); }
  });

  render();
  Images.loadAll().then(render);
  startCloud();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
