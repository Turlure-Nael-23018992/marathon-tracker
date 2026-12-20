// Illustrations originales générées pour chaque titre (aucune image externe).
// Même titre = même illustration ; la teinte vient de data.js (hue).
const Art = (() => {
  const cache = new Map();
  const hash = (s) => [...s].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 2166136261);
  const rng = (seed) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hsl = (h, s, l, a = 1) => `hsla(${((h % 360) + 360) % 360},${s}%,${l}%,${a})`;

  function svg(f) {
    const W = 400, H = 600;
    const r = rng(hash(f.id));
    const h = typeof f.hue === "number" ? f.hue : hash(f.id) % 360;
    const id = "a" + (hash(f.id) % 1e6);
    let defs = `
      <linearGradient id="${id}bg" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stop-color="${hsl(h, 72, 44)}"/><stop offset=".55" stop-color="${hsl(h + 22, 66, 22)}"/><stop offset="1" stop-color="${hsl(h + 40, 60, 8)}"/>
      </linearGradient>`;
    let body = `<rect width="${W}" height="${H}" fill="url(#${id}bg)"/>`;

    // halos de lumière
    const orbs = 3 + Math.floor(r() * 3);
    for (let i = 0; i < orbs; i++) {
      const oh = h + (r() * 80 - 40), cx = r() * W, cy = r() * H * 0.75, rad = 120 + r() * 220;
      defs += `<radialGradient id="${id}o${i}"><stop offset="0" stop-color="${hsl(oh, 92, 66, 0.75)}"/><stop offset="1" stop-color="${hsl(oh, 92, 50, 0)}"/></radialGradient>`;
      body += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${rad.toFixed(0)}" fill="url(#${id}o${i})"/>`;
    }

    // motif
    const motif = f.kind === "serie" ? "bands" : f.kind === "special" ? "stars" : ["rays", "rings", "stripes", "dots", "shards"][Math.floor(r() * 5)];
    const light = (a) => `rgba(255,255,255,${a})`;
    if (motif === "rays") {
      const ox = W * (0.2 + r() * 0.6), oy = -40;
      for (let i = 0; i < 7; i++) {
        const a1 = -0.4 + i * 0.17 + r() * 0.05, a2 = a1 + 0.05 + r() * 0.05;
        const L = 900;
        body += `<polygon points="${ox},${oy} ${ox + Math.sin(a1) * L},${oy + Math.cos(a1) * L} ${ox + Math.sin(a2) * L},${oy + Math.cos(a2) * L}" fill="${light(0.05 + r() * 0.07)}"/>`;
      }
    } else if (motif === "rings") {
      const cx = W * (0.3 + r() * 0.4), cy = H * (0.25 + r() * 0.25);
      for (let i = 1; i < 9; i++) body += `<circle cx="${cx}" cy="${cy}" r="${i * 34}" fill="none" stroke="${light(0.16 - i * 0.014)}" stroke-width="${1 + (i % 3)}"/>`;
    } else if (motif === "stripes") {
      const ang = -30 + r() * 60;
      let g = "";
      for (let i = -12; i < 24; i++) g += `<rect x="${i * 38}" y="-300" width="${8 + r() * 10}" height="1300" fill="${light(0.06 + r() * 0.05)}"/>`;
      body += `<g transform="rotate(${ang.toFixed(1)} ${W / 2} ${H / 2})">${g}</g>`;
    } else if (motif === "dots") {
      const cx = W * r(), cy = H * 0.3;
      for (let y = 20; y < H * 0.8; y += 26) for (let x = 13; x < W; x += 26) {
        const d = Math.hypot(x - cx, y - cy);
        const rr = Math.max(0, 6 - d / 70);
        if (rr > 0.4) body += `<circle cx="${x}" cy="${y}" r="${rr.toFixed(1)}" fill="${light(0.22)}"/>`;
      }
    } else if (motif === "shards") {
      for (let i = 0; i < 5; i++) {
        const x = r() * W, y = r() * H * 0.7, s = 80 + r() * 160, rot = r() * 360;
        body += `<polygon transform="rotate(${rot.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" points="${x},${y - s} ${x + s * 0.6},${y + s * 0.5} ${x - s * 0.6},${y + s * 0.4}" fill="${light(0.05 + r() * 0.08)}" stroke="${light(0.18)}" stroke-width="1"/>`;
      }
    } else if (motif === "bands") {
      const n = Math.min(f.eps || 6, 12);
      const top = H * (0.12 + r() * 0.15), gap = 16, bh = (H * 0.5) / n - gap / 2;
      for (let i = 0; i < n; i++) {
        const w = W * (0.35 + r() * 0.55);
        body += `<rect x="${(W - w) / 2}" y="${(top + i * (bh + gap / 2)).toFixed(0)}" width="${w.toFixed(0)}" height="${Math.max(3, bh).toFixed(0)}" rx="${Math.max(2, bh / 2).toFixed(0)}" fill="${light(0.07 + (i / n) * 0.1)}"/>`;
      }
    } else if (motif === "stars") {
      for (let i = 0; i < 60; i++) body += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H * 0.8).toFixed(0)}" r="${(r() * 2.4 + 0.4).toFixed(1)}" fill="${light(0.3 + r() * 0.6)}"/>`;
    }

    // scène principale, choisie selon l'univers du titre
    const t = (f.title || "").toLowerCase();
    const scene =
      /spider|daredevil|hawkeye|echo|ironheart|wonder man|punisher|falcon|black widow|she-hulk|miss marvel|moon knight|secret invasion|thunderbolts|deadpool/.test(t) ? "city" :
      /gardiens|marvels|captain marvel|éternels|fantastiques|groot|thor|ultron|infinity|endgame|doomsday|zombies|x-men/.test(t) ? "planet" :
      /wakanda|panther|hulk|shang|werewolf/.test(t) ? "peaks" :
      /strange|loki|what if|wanda|agatha|vision|multiverse|quantumania|ant-man/.test(t) ? "portal" :
      ["sun", "city", "peaks", "planet"][Math.floor(r() * 4)];
    const dark = hsl(h + 40, 55, 6, 0.92), mid = hsl(h + 20, 50, 14, 0.85);
    if (scene === "city") {
      for (const [base, col, maxH] of [[H * 0.78, mid, 220], [H * 0.86, dark, 160]]) {
        let x = -10, path = `M-10 ${H}`;
        while (x < W + 10) {
          const bw = 22 + r() * 46, bh = 40 + r() * maxH;
          path += ` L${x.toFixed(0)} ${(base - bh).toFixed(0)} L${(x + bw).toFixed(0)} ${(base - bh).toFixed(0)}`;
          if (r() > 0.6) path += ` L${(x + bw).toFixed(0)} ${(base - bh - 18).toFixed(0)} L${(x + bw + 3).toFixed(0)} ${(base - bh - 18).toFixed(0)} L${(x + bw + 3).toFixed(0)} ${(base - bh).toFixed(0)}`;
          x += bw + 3;
        }
        body += `<path d="${path} L${W + 10} ${H} Z" fill="${col}"/>`;
      }
      for (let i = 0; i < 40; i++) body += `<rect x="${(r() * W).toFixed(0)}" y="${(H * 0.55 + r() * H * 0.3).toFixed(0)}" width="3" height="4" fill="${hsl(h + 30, 90, 75, 0.5 + r() * 0.4)}"/>`;
    } else if (scene === "planet") {
      const px = W * (0.25 + r() * 0.5), py = H * (0.3 + r() * 0.15), pr = 70 + r() * 70;
      defs += `<radialGradient id="${id}p" cx=".35" cy=".3"><stop offset="0" stop-color="${hsl(h - 30, 85, 72)}"/><stop offset=".7" stop-color="${hsl(h, 70, 35)}"/><stop offset="1" stop-color="${hsl(h + 30, 60, 12)}"/></radialGradient>`;
      body += `<circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="${pr.toFixed(0)}" fill="url(#${id}p)"/>`;
      if (r() > 0.4) body += `<ellipse cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" rx="${(pr * 1.8).toFixed(0)}" ry="${(pr * 0.35).toFixed(0)}" fill="none" stroke="${light(0.35)}" stroke-width="3" transform="rotate(${(-20 + r() * 40).toFixed(0)} ${px.toFixed(0)} ${py.toFixed(0)})"/>`;
      for (let i = 0; i < 40; i++) body += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H * 0.7).toFixed(0)}" r="${(r() * 1.6 + 0.3).toFixed(1)}" fill="${light(0.5 + r() * 0.5)}"/>`;
    } else if (scene === "peaks") {
      for (const [base, col, amp] of [[H * 0.62, mid, 120], [H * 0.74, dark, 90]]) {
        let path = `M0 ${H} L0 ${base}`;
        for (let x = 0; x <= W; x += 40) path += ` L${x} ${(base - r() * amp).toFixed(0)}`;
        body += `<path d="${path} L${W} ${H} Z" fill="${col}"/>`;
      }
    } else if (scene === "portal") {
      const cx = W / 2 + (r() * 80 - 40), cy = H * 0.38;
      for (let i = 0; i < 4; i++) body += `<circle cx="${cx.toFixed(0)}" cy="${cy}" r="${90 - i * 16}" fill="none" stroke="${hsl(h - 20 + i * 15, 95, 65, 0.75 - i * 0.12)}" stroke-width="${5 - i}" stroke-dasharray="${2 + i * 3} ${3 + i * 2}"/>`;
      body += `<circle cx="${cx.toFixed(0)}" cy="${cy}" r="40" fill="${hsl(h - 20, 95, 70, 0.35)}"/>`;
    } else {
      const cy = H * 0.66;
      defs += `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hsl(h + 40, 95, 70)}"/><stop offset="1" stop-color="${hsl(h - 10, 90, 50)}"/></linearGradient>`;
      body += `<circle cx="${W / 2}" cy="${cy}" r="110" fill="url(#${id}s)"/>`;
      for (let i = 0; i < 6; i++) body += `<rect x="0" y="${cy - 10 + i * 18}" width="${W}" height="${4 + i * 2}" fill="${hsl(h + 30, 50, 10, 0.9)}"/>`;
      body += `<rect x="0" y="${cy + 100}" width="${W}" height="${H}" fill="${dark}"/>`;
    }

    // horizon + vignette pour la lisibilité du titre
    defs += `<linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></linearGradient>`;
    body += `<rect width="${W}" height="${H}" fill="url(#${id}v)"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`;
  }

  return {
    url(f) {
      if (!cache.has(f.id)) cache.set(f.id, "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(f)));
      return cache.get(f.id);
    }
  };
})();

// Images perso choisies dans la galerie, stockées sur l'appareil (IndexedDB).
const Images = (() => {
  const urls = new Map();
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open("marathon-images", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("img");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction("img", mode);
      const out = fn(t.objectStore("img"));
      t.oncomplete = () => res(out && out.result);
      t.onerror = () => rej(t.error);
    });
  };
  async function resize(file) {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 720 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
  }
  return {
    get: (id) => urls.get(id),
    has: (id) => urls.has(id),
    async loadAll() {
      try {
        const d = await db();
        await new Promise((res) => {
          const cur = d.transaction("img").objectStore("img").openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (!c) return res();
            urls.set(c.key, URL.createObjectURL(c.value));
            c.continue();
          };
          cur.onerror = () => res();
        });
      } catch (e) {}
    },
    ids: () => [...urls.keys()],
    async putDataUrl(id, dataUrl) {
      const blob = await (await fetch(dataUrl)).blob();
      await tx("readwrite", (s) => s.put(blob, id));
      if (urls.has(id)) URL.revokeObjectURL(urls.get(id));
      urls.set(id, URL.createObjectURL(blob));
    },
    async dataUrl(id) {
      const d = await db();
      const blob = await new Promise((res) => { const r = d.transaction("img").objectStore("img").get(id); r.onsuccess = () => res(r.result); r.onerror = () => res(null); });
      if (!blob) return null;
      return new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
    },
    async set(id, file) {
      const blob = await resize(file);
      await tx("readwrite", (s) => s.put(blob, id));
      if (urls.has(id)) URL.revokeObjectURL(urls.get(id));
      urls.set(id, URL.createObjectURL(blob));
    },
    async remove(id) {
      await tx("readwrite", (s) => s.delete(id));
      if (urls.has(id)) URL.revokeObjectURL(urls.get(id));
      urls.delete(id);
    },
    async exportAll() {
      const out = {};
      const d = await db();
      await new Promise((res) => {
        const cur = d.transaction("img").objectStore("img").openCursor();
        cur.onsuccess = async () => {
          const c = cur.result;
          if (!c) return res();
          out[c.key] = c.value;
          c.continue();
        };
        cur.onerror = () => res();
      });
      const enc = {};
      for (const [k, blob] of Object.entries(out)) {
        enc[k] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
      }
      return enc;
    },
    async importAll(map) {
      for (const [k, dataUrl] of Object.entries(map || {})) {
        const blob = await (await fetch(dataUrl)).blob();
        await tx("readwrite", (s) => s.put(blob, k));
        if (urls.has(k)) URL.revokeObjectURL(urls.get(k));
        urls.set(k, URL.createObjectURL(blob));
      }
    }
  };
})();

// Affiches officielles via l'API TMDB, avec la clé personnelle de l'utilisateur.
// Rien n'est inclus dans le code : l'app cherche chaque titre sur TMDB et garde le résultat en local.
const Posters = (() => {
  const KEY = "marathon-tracker:tmdb";
  let st = { key: "", enabled: false, map: {} };
  try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} if (typeof window.onPostersChange === "function") window.onPostersChange(); };
  const IMG = "https://image.tmdb.org/t/p/";

  async function api(path, params = {}) {
    const url = new URL("https://api.themoviedb.org/3" + path);
    const headers = { accept: "application/json" };
    const k = st.key.trim();
    if (k.length > 60) headers.Authorization = "Bearer " + k; else url.searchParams.set("api_key", k);
    Object.entries(params).forEach(([a, b]) => b !== undefined && b !== "" && url.searchParams.set(a, b));
    const r = await fetch(url, { headers });
    if (r.status === 401) throw new Error("cle");
    if (!r.ok) throw new Error("http " + r.status);
    return r.json();
  }
  const clean = (t) => t.replace(/\s*:\s*/g, " ").replace(/…/g, "...").replace(/\*/g, "").trim();
  const yearOf = (d) => Number(String(d || "").slice(0, 4)) || 0;

  async function searchMovie(q, year) {
    const r = await api("/search/movie", { query: q, year, language: "fr-FR" });
    return (r.results || []).filter((x) => x.poster_path);
  }
  async function searchTv(q, year) {
    const r = await api("/search/tv", { query: q, first_air_date_year: year, language: "fr-FR" });
    return (r.results || []).filter((x) => x.poster_path);
  }
  function firstSeasonYear(f) {
    if (f.kind !== "serie") return f.year;
    const s1 = (typeof FILMS !== "undefined" ? FILMS : []).find((x) => x.saga === f.saga && x.title === f.title && (x.season || 1) === 1);
    return s1 ? s1.year : f.year;
  }

  async function find(f) {
    const q = clean(f.title);
    if (f.kind === "serie") {
      let res = await searchTv(q, firstSeasonYear(f));
      if (!res.length) res = await searchTv(q);
      const show = res[0];
      if (!show) return null;
      let path = show.poster_path;
      try {
        const season = await api(`/tv/${show.id}/season/${f.season || 1}`, { language: "fr-FR" });
        if (season.poster_path) path = season.poster_path;
      } catch (e) {}
      return { type: "tv", tmdb: show.id, path };
    }
    let res = await searchMovie(q, f.year);
    if (!res.length) res = await searchMovie(q);
    if (res.length) return { type: "movie", tmdb: res[0].id, path: res[0].poster_path };
    const tv = await searchTv(q, f.year);
    return tv.length ? { type: "tv", tmdb: tv[0].id, path: tv[0].poster_path } : null;
  }

  return {
    get key() { return st.key; },
    get enabled() { return st.enabled && !!st.key; },
    count: () => Object.keys(st.map).length,
    setEnabled(v) { st.enabled = v; save(); },
    setKey(k) { st.key = k.trim(); save(); },
    async test() { await api("/configuration"); },
    url(f, size = "w342") { const m = st.map[f.id]; return this.enabled && m && m.path ? IMG + size + m.path : null; },
    choose(id, cand) { st.map[id] = { type: cand.type, tmdb: cand.tmdb, path: cand.path, manual: true }; save(); },
    forget(id) { delete st.map[id]; save(); },
    async loadAll(items, onProgress, force = false) {
      const todo = items.filter((f) => force ? !(st.map[f.id] && st.map[f.id].manual) : !st.map[f.id]);
      let done = 0, missing = 0;
      const worker = async () => {
        while (todo.length) {
          const f = todo.shift();
          try { const m = await find(f); if (m) st.map[f.id] = m; else missing++; }
          catch (e) { if (e.message === "cle") throw e; missing++; }
          done++; onProgress && onProgress(done, done + todo.length);
          if (done % 8 === 0) save();
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
      save();
      return { missing };
    },
    async candidates(f) {
      const q = clean(f.title);
      const [mv, tv] = await Promise.all([searchMovie(q).catch(() => []), searchTv(q).catch(() => [])]);
      const out = [];
      if (f.kind === "serie" && tv[0]) {
        try {
          const show = await api(`/tv/${tv[0].id}`, { language: "fr-FR" });
          (show.seasons || []).filter((s) => s.poster_path && s.season_number > 0).forEach((s) =>
            out.push({ type: "tv", tmdb: show.id, path: s.poster_path, label: `${show.name}, saison ${s.season_number}` }));
        } catch (e) {}
      }
      const add = (x, type) => out.push({ type, tmdb: x.id, path: x.poster_path, label: `${x.title || x.name} (${yearOf(x.release_date || x.first_air_date) || "?"})` });
      (f.kind === "serie" ? [...tv.map((x) => [x, "tv"]), ...mv.map((x) => [x, "movie"])] : [...mv.map((x) => [x, "movie"]), ...tv.map((x) => [x, "tv"])])
        .slice(0, 12).forEach(([x, t]) => add(x, t));
      return out.slice(0, 15);
    },
    thumb: (path) => IMG + "w185" + path,
    dump: () => ({ key: st.key, enabled: st.enabled, map: st.map }),
    absorb(remote) {
      if (!remote) return false;
      let changed = false;
      if (!st.key && remote.key) { st.key = remote.key; st.enabled = remote.enabled !== false; changed = true; }
      for (const [id, m] of Object.entries(remote.map || {})) {
        const mine = st.map[id];
        if (!mine || (m.manual && !mine.manual)) { st.map[id] = m; changed = true; }
      }
      if (changed) save();
      return changed;
    },
    onChange: null
  };
})();

const artFor = (f, size) => Images.get(f.id) || Posters.url(f, size) || Art.url(f);
