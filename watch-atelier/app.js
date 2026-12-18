// Watch Atelier gallery: lists every design, with a detail panel for parts, ratings and reasoning.
(function () {
  const watches = Array.isArray(window.WATCHES) ? window.WATCHES : [];
  const $ = (id) => document.getElementById(id);
  const state = { q: "", sort: "newest", tag: null };

  const PART_ORDER = [
    ["case", "Case"],
    ["strap", "Strap"],
    ["movement", "Movement"],
    ["dial", "Dial"],
    ["hands", "Hands"],
    ["rotor", "Rotor (oscillating weight)"],
  ];
  const RATING_LABELS = {
    build_quality: ["Build quality", "How durable and well made the parts are"],
    watch_quality: ["Watch quality", "Complexity and enthusiast appeal"],
    luxury: ["Luxury", "How premium it looks, feels and costs"],
  };

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (n) => (typeof n === "number" ? `$${Math.round(n).toLocaleString("en-US")}` : "—");
  const overall = (w) => (w.ratings.build_quality.score + w.ratings.watch_quality.score + w.ratings.luxury.score) / 3;
  const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : null);
  const paragraphs = (text) =>
    String(text || "")
      .split(/\n\s*\n/)
      .map((p) => `<p>${esc(p.trim())}</p>`)
      .join("");

  function scoreChip(label, score) {
    return `<div class="chip" title="${esc(label)}"><span class="chip-label">${esc(label)}</span><span class="chip-score s${score}">${score}</span></div>`;
  }

  function filtered() {
    const q = state.q.trim().toLowerCase();
    let list = watches.filter((w) => {
      if (state.tag && !(w.style_tags || []).includes(state.tag)) return false;
      if (!q) return true;
      const hay = [w.name, w.tagline, ...(w.style_tags || []), ...Object.values(w.parts).filter(Boolean).flatMap((p) => [p.name, p.shop])]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
    const by = {
      newest: (a, b) => (b.created_at || "").localeCompare(a.created_at || ""),
      build: (a, b) => b.ratings.build_quality.score - a.ratings.build_quality.score,
      watch: (a, b) => b.ratings.watch_quality.score - a.ratings.watch_quality.score,
      luxury: (a, b) => b.ratings.luxury.score - a.ratings.luxury.score,
      overall: (a, b) => overall(b) - overall(a),
      "price-asc": (a, b) => (a.total_price_usd ?? Infinity) - (b.total_price_usd ?? Infinity),
      "price-desc": (a, b) => (b.total_price_usd ?? -1) - (a.total_price_usd ?? -1),
    }[state.sort];
    return list.sort(by);
  }

  function renderTags() {
    const tags = [...new Set(watches.flatMap((w) => w.style_tags || []))].sort();
    $("tag-filter").innerHTML = tags.length
      ? [`<button class="tag ${state.tag ? "" : "active"}" data-tag="">All</button>`]
          .concat(tags.map((t) => `<button class="tag ${state.tag === t ? "active" : ""}" data-tag="${esc(t)}">${esc(t)}</button>`))
          .join("")
      : "";
  }

  function renderGallery() {
    const list = filtered();
    $("empty").classList.toggle("hidden", watches.length > 0);
    $("gallery").innerHTML = list
      .map((w) => {
        const r = w.ratings;
        const mv = w.parts.movement;
        return `
        <button class="card" data-id="${esc(w.id)}">
          <div class="card-art">${window.renderWatchSVG(w.visual)}</div>
          <div class="card-body">
            <h2>${esc(w.name)}</h2>
            <p class="tagline">${esc(w.tagline)}</p>
            <p class="meta">${esc(w.parts.case.diameter_mm)}mm ${esc(w.parts.case.material)} · ${esc(mv.caliber)} ${esc(mv.type)}</p>
            <div class="chips">
              ${scoreChip("Build", r.build_quality.score)}
              ${scoreChip("Watch", r.watch_quality.score)}
              ${scoreChip("Luxury", r.luxury.score)}
            </div>
            <p class="price">${money(w.total_price_usd)} <span>in parts</span></p>
          </div>
        </button>`;
      })
      .join("");
    if (watches.length && !list.length) $("gallery").innerHTML = `<p class="empty">No watches match.</p>`;
  }

  function specRows(key, p) {
    const rows = [];
    const add = (label, val, unit = "") => {
      if (val === null || val === undefined || val === "" || (Array.isArray(val) && !val.length)) return;
      rows.push(`<div><dt>${label}</dt><dd>${esc(Array.isArray(val) ? val.join(", ") : val)}${unit}</dd></div>`);
    };
    if (key === "case") {
      add("Material", p.material); add("Diameter", p.diameter_mm, " mm"); add("Thickness", p.thickness_mm, " mm");
      add("Lug to lug", p.lug_to_lug_mm, " mm"); add("Lug width", p.lug_width_mm, " mm");
      add("Water resistance", p.water_resistance_m, " m"); add("Crystal", p.crystal);
    } else if (key === "strap") {
      add("Material", p.material); add("Width", p.width_mm, " mm");
    } else if (key === "movement") {
      add("Caliber", p.caliber); add("Type", p.type); add("Jewels", p.jewels);
      add("Beat rate", p.beat_rate_vph ? p.beat_rate_vph.toLocaleString("en-US") : null, " vph");
      add("Power reserve", p.power_reserve_h, " h"); add("Complications", p.complications);
    } else if (key === "dial") {
      add("Diameter", p.diameter_mm, " mm"); add("Finish", p.finish);
    } else if (key === "hands") {
      add("Style", p.style); add("Lume", p.lume ? "Yes" : "No");
    } else if (key === "rotor") {
      add("Material", p.material); add("Decoration", p.decoration);
    }
    return rows.length ? `<dl class="specs">${rows.join("")}</dl>` : "";
  }

  function partCard(key, label, p) {
    if (!p) return "";
    const url = safeUrl(p.url);
    return `
      <div class="part">
        <div class="part-head">
          <span class="part-kind">${label}</span>
          <span class="part-price">${money(p.price_usd)}</span>
        </div>
        <h4>${esc(p.name)}</h4>
        <p class="part-shop">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(p.shop)} ↗</a>` : esc(p.shop)}</p>
        <p>${esc(p.description)}</p>
        ${specRows(key, p)}
        <p class="why"><strong>Why this part:</strong> ${esc(p.why_chosen)}</p>
      </div>`;
  }

  function openDrawer(id) {
    const w = watches.find((x) => x.id === id);
    if (!w) return;
    const isAuto = w.parts.movement.type === "automatic";
    const parts = PART_ORDER.filter(([k]) => k !== "rotor" || isAuto)
      .map(([k, label]) => partCard(k, label, w.parts[k]))
      .join("");
    const ratings = Object.entries(RATING_LABELS)
      .map(([k, [label, hint]]) => {
        const r = w.ratings[k];
        return `
        <div class="rating">
          <div class="rating-head">
            <div><h4>${label}</h4><span class="hint">${hint}</span></div>
            <div class="big-score s${r.score}">${r.score}<small>/10</small></div>
          </div>
          <div class="bar"><span style="width:${r.score * 10}%"></span></div>
          <p>${esc(r.explanation)}</p>
        </div>`;
      })
      .join("");
    const trends = (w.trends || [])
      .map((t) => {
        const url = safeUrl(t.source_url);
        return `<li><strong>${esc(t.name)}.</strong> ${esc(t.description)} ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">source ↗</a>` : ""}</li>`;
      })
      .join("");

    $("drawer").innerHTML = `
      <button class="close" id="drawer-close" aria-label="Close">✕</button>
      <div class="drawer-hero">
        <div class="hero-art">${window.renderWatchSVG(w.visual)}</div>
        <div class="hero-text">
          <p class="eyebrow">${(w.style_tags || []).map(esc).join(" · ")}</p>
          <h2 id="drawer-title">${esc(w.name)}</h2>
          <p class="tagline">${esc(w.tagline)}</p>
          <div class="hero-stats">
            <div><span>Parts total</span><strong>${money(w.total_price_usd)}</strong></div>
            <div><span>Overall</span><strong>${overall(w).toFixed(1)}/10</strong></div>
            <div><span>Designed</span><strong>${w.created_at ? new Date(w.created_at).toLocaleDateString() : "—"}</strong></div>
          </div>
        </div>
      </div>

      <section><h3>Ratings</h3><div class="ratings">${ratings}</div></section>
      <section><h3>Why it was made this way</h3><div class="prose">${paragraphs(w.design_rationale)}</div></section>
      ${trends ? `<section><h3>Trends it responds to</h3><ul class="trends">${trends}</ul></section>` : ""}
      <section><h3>Parts</h3><div class="parts">${parts}</div></section>
      ${w.assembly_notes ? `<section><h3>Assembly notes</h3><div class="prose">${paragraphs(w.assembly_notes)}</div></section>` : ""}
      ${w.dossier ? `<section><details class="dossier"><summary>Agent's research dossier</summary><pre>${esc(w.dossier)}</pre></details></section>` : ""}
    `;
    $("drawer-backdrop").classList.remove("hidden");
    document.body.classList.add("no-scroll");
    $("drawer").scrollTop = 0;
    $("drawer-close").focus();
    history.replaceState(null, "", `#${encodeURIComponent(w.id)}`);
  }

  function closeDrawer() {
    $("drawer-backdrop").classList.add("hidden");
    document.body.classList.remove("no-scroll");
    history.replaceState(null, "", location.pathname + location.search);
  }

  $("gallery").addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (card) openDrawer(card.dataset.id);
  });
  $("drawer-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "drawer-backdrop" || e.target.id === "drawer-close") closeDrawer();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });
  $("search").addEventListener("input", (e) => {
    state.q = e.target.value;
    renderGallery();
  });
  $("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderGallery();
  });
  $("tag-filter").addEventListener("click", (e) => {
    const b = e.target.closest(".tag");
    if (!b) return;
    state.tag = b.dataset.tag || null;
    renderTags();
    renderGallery();
  });

  renderTags();
  renderGallery();
  if (location.hash) openDrawer(decodeURIComponent(location.hash.slice(1)));
})();
