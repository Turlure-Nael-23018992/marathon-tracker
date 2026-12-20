(() => {
  "use strict";

  const STORE_KEY = "marathon-tracker:v1";
  const ALL = "*";
  const $ = (id) => document.getElementById(id);

  // ---------- État ----------
  const defaults = () => ({
    version: 1,
    entries: {},        // filmId -> { seen, date, rating, comment }
    customFilms: [],    // films ajoutés à la main
    customSagas: [],    // sagas créées à la main
    prefs: { saga: "mcu", order: "chrono", filter: "all" }
  });

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaults();
      const data = JSON.parse(raw);
      const d = defaults();
      return { ...d, ...data, prefs: { ...d.prefs, ...(data.prefs || {}) } };
    } catch (e) {
      return defaults();
    }
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      toast("Impossible d'enregistrer : stockage plein ?");
    }
  }

  // Demande au navigateur de ne pas effacer les données
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  const sagas = () => SAGAS.concat(state.customSagas);
  const films = () => FILMS.concat(state.customFilms);
  const sagaById = (id) => sagas().find((s) => s.id === id);
  const entry = (id) => state.entries[id] || {};

  function setEntry(id, patch) {
    const next = { ...entry(id), ...patch };
    // on ne garde pas d'entrée vide
    if (!next.seen && !next.date && !next.rating && !next.comment) delete state.entries[id];
    else state.entries[id] = next;
    save();
  }

  // ---------- Utilitaires ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "x";
  const fmtDate = (iso) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };

  let toastTimer;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 1800);
  }

  // ---------- Liste ----------
  function visibleFilms() {
    const { saga, order } = state.prefs;
    const sagaOrder = sagas().map((s) => s.id);
    return films()
      .filter((f) => saga === ALL || f.saga === saga)
      .sort((a, b) =>
        saga === ALL && a.saga !== b.saga
          ? sagaOrder.indexOf(a.saga) - sagaOrder.indexOf(b.saga)
          : (a[order] ?? 9999) - (b[order] ?? 9999)
      );
  }

  function render() {
    const { saga, filter, order } = state.prefs;
    const sel = $("sagaSelect");
    sel.innerHTML =
      sagas().map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("") +
      `<option value="${ALL}">Toutes les sagas</option>`;
    if (saga !== ALL && !sagaById(saga)) state.prefs.saga = "mcu";
    sel.value = state.prefs.saga;

    document.querySelectorAll("#orderSeg button").forEach((b) => b.classList.toggle("on", b.dataset.v === order));
    document.querySelectorAll("#filterSeg button").forEach((b) => b.classList.toggle("on", b.dataset.v === filter));

    const list = visibleFilms();
    const seenCount = list.filter((f) => entry(f.id).seen).length;
    const rated = list.map((f) => entry(f.id).rating).filter(Boolean);
    $("progressCount").textContent = `${seenCount} / ${list.length} vus`;
    $("progressAvg").textContent = rated.length ? `moyenne ${(rated.reduce((a, b) => a + b, 0) / rated.length).toFixed(1)}/10` : "";
    $("progressBar").style.width = list.length ? `${(seenCount / list.length) * 100}%` : "0";

    const next = list.find((f) => !entry(f.id).seen);
    const nextBtn = $("nextBtn");
    if (next) {
      nextBtn.innerHTML = `Prochain : <b>${esc(next.title)}</b>`;
      nextBtn.dataset.id = next.id;
      nextBtn.disabled = false;
    } else {
      nextBtn.innerHTML = list.length ? "🏆 Marathon terminé !" : "Aucun film";
      nextBtn.dataset.id = "";
      nextBtn.disabled = true;
    }

    const html = [];
    let lastSaga = null;
    let n = 0;
    for (const f of list) {
      if (f.saga !== lastSaga) {
        n = 0;
        lastSaga = f.saga;
        if (saga === ALL) html.push(`<div class="group-title">${esc(sagaById(f.saga)?.name || f.saga)}</div>`);
      }
      n++;
      const e = entry(f.id);
      if (filter === "seen" && !e.seen) continue;
      if (filter === "todo" && e.seen) continue;
      const bits = [];
      if (f.year) bits.push(`<span>${esc(f.year)}</span>`);
      if (f.phase) bits.push(`<span class="chip">Phase ${esc(f.phase)}</span>`);
      if (e.rating) bits.push(`<span class="chip note">${e.rating}/10</span>`);
      if (e.comment) bits.push(`<span class="chip has-comment">note</span>`);
      if (e.seen && e.date) bits.push(`<span>vu le ${fmtDate(e.date)}</span>`);
      html.push(`
        <div class="film${e.seen ? " seen" : ""}${next && next.id === f.id ? " is-next" : ""}" data-id="${esc(f.id)}" role="button" tabindex="0">
          <div class="num">${n}</div>
          <div class="info">
            <div class="title">${esc(f.title)}</div>
            <div class="sub">${bits.join("")}</div>
          </div>
          <button class="check" data-check aria-label="${e.seen ? "Marquer non vu" : "Marquer vu"}">✓</button>
        </div>`);
    }
    $("list").innerHTML = html.length ? html.join("") : `<div class="empty">Rien à afficher ici.</div>`;
  }

  function toggleSeen(id) {
    const e = entry(id);
    const seen = !e.seen;
    setEntry(id, { seen, date: seen ? e.date || today() : e.date });
    if (seen) toast("Vu ✓");
    render();
  }

  // ---------- Feuilles (bottom sheets) ----------
  let openSheetEl = null;
  function openSheet(el) {
    closeSheet();
    openSheetEl = el;
    $("backdrop").hidden = false;
    el.hidden = false;
  }
  function closeSheet() {
    if (openSheetEl) openSheetEl.hidden = true;
    openSheetEl = null;
    $("backdrop").hidden = true;
  }

  // Détail d'un film
  let currentId = null;
  function openFilm(id) {
    const f = films().find((x) => x.id === id);
    if (!f) return;
    currentId = id;
    const e = entry(id);
    $("fsTitle").textContent = f.title;
    const meta = [sagaById(f.saga)?.short || sagaById(f.saga)?.name, f.year, f.phase ? `Phase ${f.phase}` : null].filter(Boolean);
    $("fsMeta").textContent = meta.join(" · ");
    $("fsSeen").checked = !!e.seen;
    $("fsDate").value = e.date || "";
    $("fsComment").value = e.comment || "";
    $("fsDelete").hidden = !state.customFilms.some((c) => c.id === id);
    renderRating(e.rating);
    openSheet($("filmSheet"));
  }

  function renderRating(r) {
    $("fsRating").innerHTML = Array.from({ length: 10 }, (_, i) =>
      `<button data-r="${i + 1}" class="${r === i + 1 ? "on" : ""}">${i + 1}</button>`).join("");
    $("fsRatingLabel").textContent = r ? `${r}/10` : "";
  }

  $("fsSeen").addEventListener("change", (ev) => {
    const seen = ev.target.checked;
    const date = seen ? $("fsDate").value || today() : $("fsDate").value;
    $("fsDate").value = date;
    setEntry(currentId, { seen, date });
    render();
  });
  $("fsDate").addEventListener("change", (ev) => {
    setEntry(currentId, { date: ev.target.value });
    render();
  });
  $("fsRating").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-r]");
    if (!b) return;
    const r = Number(b.dataset.r);
    const nextR = entry(currentId).rating === r ? 0 : r; // re-taper = effacer
    setEntry(currentId, { rating: nextR || undefined });
    renderRating(nextR);
    render();
  });
  let commentTimer;
  $("fsComment").addEventListener("input", (ev) => {
    clearTimeout(commentTimer);
    const id = currentId;
    const value = ev.target.value;
    commentTimer = setTimeout(() => { setEntry(id, { comment: value }); render(); }, 300);
  });
  function flushComment() {
    clearTimeout(commentTimer);
    if (currentId && !$("filmSheet").hidden) setEntry(currentId, { comment: $("fsComment").value });
  }
  $("fsClose").addEventListener("click", () => { flushComment(); closeSheet(); render(); });
  $("fsDelete").addEventListener("click", () => {
    const f = films().find((x) => x.id === currentId);
    if (!f || !confirm(`Supprimer « ${f.title} » ?`)) return;
    state.customFilms = state.customFilms.filter((c) => c.id !== currentId);
    delete state.entries[currentId];
    save();
    closeSheet();
    render();
  });

  // Menu
  $("menuBtn").addEventListener("click", () => openSheet($("menuSheet")));
  $("backdrop").addEventListener("click", () => { flushComment(); closeSheet(); render(); });
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeSheet));

  // Ajouter un film
  $("mAddFilm").addEventListener("click", () => {
    $("afSaga").innerHTML = sagas().map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
    $("afSaga").value = state.prefs.saga === ALL ? "mcu" : state.prefs.saga;
    $("afTitle").value = "";
    $("afYear").value = "";
    $("afChrono").value = "";
    openSheet($("addFilmSheet"));
    setTimeout(() => $("afTitle").focus(), 50);
  });
  $("afSave").addEventListener("click", () => {
    const title = $("afTitle").value.trim();
    if (!title) return toast("Il faut un titre");
    const saga = $("afSaga").value;
    const year = Number($("afYear").value) || undefined;
    const sagaFilms = films().filter((f) => f.saga === saga);
    const maxOf = (k) => sagaFilms.reduce((m, f) => Math.max(m, f[k] ?? 0), 0);
    // position chrono : "5" = 5e place, "5.5" = entre le 5e et le 6e
    const raw = $("afChrono").value.trim().replace(",", ".");
    let chrono = maxOf("chrono") + 1;
    if (raw !== "" && !isNaN(Number(raw))) {
      const p = Number(raw);
      chrono = Number.isInteger(p) ? p - 0.5 : p;
    }
    // ordre de sortie : placé d'après l'année
    let release = maxOf("release") + 1;
    if (year) {
      const before = sagaFilms.filter((f) => f.year && f.year <= year);
      release = (before.length ? Math.max(...before.map((f) => f.release ?? 0)) : 0) + 0.5;
    }
    let id = `custom-${slug(title)}`;
    while (films().some((f) => f.id === id)) id += "-2";
    state.customFilms.push({ id, saga, title, year, release, chrono, custom: true });
    save();
    closeSheet();
    render();
    toast("Film ajouté");
  });

  // Créer une saga
  $("mAddSaga").addEventListener("click", () => {
    $("asName").value = "";
    openSheet($("addSagaSheet"));
    setTimeout(() => $("asName").focus(), 50);
  });
  $("asSave").addEventListener("click", () => {
    const name = $("asName").value.trim();
    if (!name) return toast("Il faut un nom");
    let id = `saga-${slug(name)}`;
    while (sagaById(id)) id += "-2";
    state.customSagas.push({ id, name, short: name });
    state.prefs.saga = id;
    save();
    closeSheet();
    render();
    toast("Saga créée, ajoute ses films via ⋯");
  });

  // Export / import
  $("mExport").addEventListener("click", async () => {
    const json = JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
    const name = `marathon-sauvegarde-${today()}.json`;
    const file = new File([json], name, { type: "application/json" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Sauvegarde Marathon" });
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $("mImport").addEventListener("click", () => $("importFile").click());
  $("importFile").addEventListener("change", async (ev) => {
    const f = ev.target.files[0];
    ev.target.value = "";
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data.entries !== "object") throw new Error("format");
      if (!confirm("Remplacer tes données actuelles par cette sauvegarde ?")) return;
      const d = defaults();
      state = {
        ...d,
        entries: data.entries || {},
        customFilms: Array.isArray(data.customFilms) ? data.customFilms : [],
        customSagas: Array.isArray(data.customSagas) ? data.customSagas : [],
        prefs: { ...d.prefs, ...(data.prefs || {}) }
      };
      save();
      closeSheet();
      render();
      toast("Sauvegarde importée");
    } catch (e) {
      toast("Fichier invalide");
    }
  });
  $("mReset").addEventListener("click", () => {
    const list = visibleFilms();
    const label = state.prefs.saga === ALL ? "toutes les sagas" : sagaById(state.prefs.saga)?.name;
    if (!confirm(`Effacer vus, notes et commentaires de ${label} ?`)) return;
    list.forEach((f) => delete state.entries[f.id]);
    save();
    closeSheet();
    render();
  });

  // ---------- Contrôles principaux ----------
  $("sagaSelect").addEventListener("change", (ev) => { state.prefs.saga = ev.target.value; save(); render(); window.scrollTo(0, 0); });
  $("orderSeg").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-v]");
    if (!b) return;
    state.prefs.order = b.dataset.v;
    save();
    render();
  });
  $("filterSeg").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-v]");
    if (!b) return;
    state.prefs.filter = b.dataset.v;
    save();
    render();
  });
  $("list").addEventListener("click", (ev) => {
    const card = ev.target.closest(".film");
    if (!card) return;
    if (ev.target.closest("[data-check]")) toggleSeen(card.dataset.id);
    else openFilm(card.dataset.id);
  });
  $("list").addEventListener("keydown", (ev) => {
    const card = ev.target.closest(".film");
    if (card && (ev.key === "Enter" || ev.key === " ") && ev.target === card) {
      ev.preventDefault();
      openFilm(card.dataset.id);
    }
  });
  $("nextBtn").addEventListener("click", () => {
    const id = $("nextBtn").dataset.id;
    if (!id) return;
    if (state.prefs.filter === "seen") { state.prefs.filter = "all"; save(); render(); }
    const card = document.querySelector(`.film[data-id="${CSS.escape(id)}"]`);
    if (card) {
      const top = card.getBoundingClientRect().top + window.scrollY - document.querySelector(".top").offsetHeight - 8;
      window.scrollTo({ top, behavior: "smooth" });
    }
  });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && openSheetEl) { flushComment(); closeSheet(); render(); } });
  // sauvegarde du commentaire si l'app passe en arrière-plan
  document.addEventListener("visibilitychange", () => { if (document.hidden) flushComment(); });

  render();

  // ---------- Hors ligne ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
