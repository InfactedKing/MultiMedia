// Draws a watch as SVG from a design's `visual` block.
// The drawing is a stylised front view: strap, case, bezel, dial, indices, hands.
(function () {
  let uid = 0;

  function shade(hex, amt) {
    const n = parseInt((hex || "#888888").replace("#", "").padEnd(6, "0").slice(0, 6), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
      Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))),
    );
    return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  function strap(v, id) {
    const c = v.strap_color;
    const type = v.strap_type;
    const parts = [];
    const piece = (y, h, flip) => {
      const top = flip ? y + h : y;
      const d = flip
        ? `M74 ${y} L126 ${y} L122 ${y + h} L78 ${y + h} Z`
        : `M78 ${y} L122 ${y} L126 ${y + h} L74 ${y + h} Z`;
      parts.push(`<path d="${d}" fill="url(#strap${id})" />`);
      if (type === "bracelet") {
        for (let i = 0; i < h; i += 14) {
          const yy = y + i;
          parts.push(`<rect x="76" y="${yy}" width="48" height="13" rx="2" fill="none" stroke="${shade(c, -0.35)}" stroke-width="0.8"/>`);
          parts.push(`<line x1="92" y1="${yy}" x2="92" y2="${yy + 13}" stroke="${shade(c, -0.35)}" stroke-width="0.8"/>`);
          parts.push(`<line x1="108" y1="${yy}" x2="108" y2="${yy + 13}" stroke="${shade(c, -0.35)}" stroke-width="0.8"/>`);
        }
      } else if (type === "mesh") {
        for (let i = 2; i < h; i += 3) parts.push(`<line x1="77" y1="${y + i}" x2="123" y2="${y + i}" stroke="${shade(c, -0.25)}" stroke-width="0.6"/>`);
      } else if (type === "nato") {
        parts.push(`<rect x="90" y="${y}" width="20" height="${h}" fill="${shade(c, 0.25)}" opacity="0.55"/>`);
      } else if (type === "rubber") {
        for (let i = 10; i < h; i += 12) parts.push(`<rect x="86" y="${y + i}" width="28" height="4" rx="2" fill="${shade(c, -0.25)}"/>`);
      } else {
        // leather / suede: stitching along the edges
        const s = shade(c, type === "suede" ? 0.25 : 0.45);
        parts.push(`<path d="M${flip ? 80 : 80} ${y + 3} L${flip ? 77.5 : 80} ${y + h - 3}" stroke="${s}" stroke-width="0.9" stroke-dasharray="3 2.5"/>`);
        parts.push(`<path d="M120 ${y + 3} L${flip ? 122.5 : 120} ${y + h - 3}" stroke="${s}" stroke-width="0.9" stroke-dasharray="3 2.5"/>`);
      }
      return top;
    };
    piece(0, 92, false);
    piece(228, 92, true);
    return parts.join("");
  }

  function caseShape(v) {
    switch (v.case_shape) {
      case "square":
        return `<rect x="40" y="100" width="120" height="120" rx="22"/>`;
      case "cushion":
        return `<rect x="38" y="98" width="124" height="124" rx="40"/>`;
      case "tonneau":
        return `<path d="M52 98 Q100 86 148 98 Q166 160 148 222 Q100 234 52 222 Q34 160 52 98 Z"/>`;
      case "octagon":
        return `<path d="M72 98 L128 98 L162 132 L162 188 L128 222 L72 222 L38 188 L38 132 Z"/>`;
      default:
        return `<circle cx="100" cy="160" r="62"/>`;
    }
  }

  function lugs(v) {
    const c = `fill="url(#case${v._id})"`;
    return `
      <path d="M66 88 L80 88 L82 112 L68 112 Z" ${c}/><path d="M134 88 L120 88 L118 112 L132 112 Z" ${c}/>
      <path d="M66 232 L80 232 L82 208 L68 208 Z" ${c}/><path d="M134 232 L120 232 L118 208 L132 208 Z" ${c}/>`;
  }

  function bezel(v) {
    const R = 57, r = 47, col = v.bezel_color;
    if (v.bezel === "none") return "";
    let out = `<circle cx="100" cy="160" r="${R}" fill="${col}"/>`;
    if (v.bezel === "fluted") {
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        out += `<line x1="${100 + Math.cos(a) * r}" y1="${160 + Math.sin(a) * r}" x2="${100 + Math.cos(a) * R}" y2="${160 + Math.sin(a) * R}" stroke="${shade(col, -0.4)}" stroke-width="1.6"/>`;
      }
    } else if (v.bezel === "dive" || v.bezel === "gmt" || v.bezel === "tachymeter") {
      if (v.bezel === "gmt") {
        out += `<path d="M100 ${160 - R} A${R} ${R} 0 0 1 100 ${160 + R} L100 ${160 + r} A${r} ${r} 0 0 0 100 ${160 - r} Z" fill="${shade(col, -0.45)}"/>`;
      }
      const tick = shade(col, 0.75);
      for (let i = 0; i < 60; i += v.bezel === "dive" ? 5 : 5) {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const long = i % 15 === 0;
        out += `<line x1="${100 + Math.cos(a) * (R - 2)}" y1="${160 + Math.sin(a) * (R - 2)}" x2="${100 + Math.cos(a) * (R - (long ? 8 : 5))}" y2="${160 + Math.sin(a) * (R - (long ? 8 : 5))}" stroke="${tick}" stroke-width="${long ? 2 : 1.2}"/>`;
      }
      if (v.bezel === "dive") out += `<path d="M100 ${160 - R + 1} l-4 7 h8 z" fill="${tick}"/>`;
    }
    return out;
  }

  function dial(v, id) {
    const R = v.bezel === "none" ? 54 : 47;
    let out = `<circle cx="100" cy="160" r="${R}" fill="url(#dial${id})"/>`;
    if (v.dial_texture === "sunburst") {
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2;
        out += `<line x1="100" y1="160" x2="${100 + Math.cos(a) * R}" y2="${160 + Math.sin(a) * R}" stroke="#fff" stroke-opacity="${i % 2 ? 0.04 : 0.08}" stroke-width="0.6"/>`;
      }
    } else if (v.dial_texture === "guilloche") {
      for (let i = 4; i < R; i += 3) out += `<circle cx="100" cy="160" r="${i}" fill="none" stroke="#fff" stroke-opacity="0.07" stroke-width="0.8"/>`;
    } else if (v.dial_texture === "linen") {
      for (let i = -R; i < R; i += 2.2) {
        out += `<line x1="${100 + i}" y1="${160 - R}" x2="${100 + i}" y2="${160 + R}" stroke="#000" stroke-opacity="0.06" stroke-width="0.6"/>`;
        out += `<line x1="${100 - R}" y1="${160 + i}" x2="${100 + R}" y2="${160 + i}" stroke="#fff" stroke-opacity="0.05" stroke-width="0.6"/>`;
      }
    } else if (v.dial_texture === "stone") {
      let seed = 7;
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < 40; i++) {
        const a = rnd() * Math.PI * 2, d = rnd() * (R - 6);
        out += `<ellipse cx="${100 + Math.cos(a) * d}" cy="${160 + Math.sin(a) * d}" rx="${2 + rnd() * 7}" ry="${1 + rnd() * 4}" transform="rotate(${rnd() * 180} ${100 + Math.cos(a) * d} ${160 + Math.sin(a) * d})" fill="${rnd() > 0.5 ? "#fff" : "#000"}" opacity="${0.05 + rnd() * 0.1}"/>`;
      }
    }
    out += `<circle cx="100" cy="160" r="${R}" fill="url(#vignette${id})"/>`;
    if (v.dial_texture === "open_heart") {
      out += `<circle cx="100" cy="182" r="13" fill="#2a2116"/><circle cx="100" cy="182" r="10" fill="none" stroke="#c8a24a" stroke-width="1.4"/>`;
      out += `<path d="M90 182 h20 M100 172 v20" stroke="#c8a24a" stroke-width="0.8"/><circle cx="100" cy="182" r="2" fill="#a33"/>`;
    }
    return { out, R };
  }

  const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

  function indices(v, R) {
    let out = "";
    const col = v.index_color;
    for (let h = 0; h < 12; h++) {
      if (v.show_date && h === 3) continue;
      if (v.dial_texture === "open_heart" && h === 6) continue;
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      const rr = R - 9;
      const x = 100 + Math.cos(a) * rr, y = 160 + Math.sin(a) * rr;
      const deg = (h / 12) * 360;
      const style = v.index_style === "mixed" ? (h % 3 === 0 ? "arabic" : "batons") : v.index_style;
      if (style === "arabic" || style === "roman") {
        const label = style === "arabic" ? String(h === 0 ? 12 : h) : ROMAN[h];
        const fs = style === "roman" ? 7 : 9;
        out += `<text x="${x}" y="${y + fs * 0.36}" font-size="${fs}" text-anchor="middle" fill="${col}" font-family="Georgia, serif" font-weight="600">${label}</text>`;
      } else if (style === "dots") {
        out += `<circle cx="${x}" cy="${y}" r="${h % 3 === 0 ? 2.6 : 1.8}" fill="${col}"/>`;
      } else {
        const len = h % 3 === 0 ? 10 : 7, w = h % 3 === 0 ? 3 : 2;
        out += `<rect x="${100 - w / 2}" y="${160 - R + 3}" width="${w}" height="${len}" rx="0.6" fill="${col}" transform="rotate(${deg} 100 160)"/>`;
      }
    }
    // minute track
    for (let m = 0; m < 60; m++) {
      if (m % 5 === 0) continue;
      const a = (m / 60) * Math.PI * 2;
      out += `<line x1="${100 + Math.cos(a) * (R - 1.5)}" y1="${160 + Math.sin(a) * (R - 1.5)}" x2="${100 + Math.cos(a) * (R - 3.5)}" y2="${160 + Math.sin(a) * (R - 3.5)}" stroke="${col}" stroke-opacity="0.55" stroke-width="0.6"/>`;
    }
    if (v.show_date) {
      out += `<rect x="${100 + R - 22}" y="155" width="12" height="10" rx="1" fill="#f4f1ea" stroke="${col}" stroke-width="0.6"/>`;
      out += `<text x="${100 + R - 16}" y="162.6" font-size="7" text-anchor="middle" fill="#222" font-family="Arial">18</text>`;
    }
    return out;
  }

  function hand(style, len, width, color, deg) {
    const w = width, L = len;
    let d;
    switch (style) {
      case "dauphine":
        d = `M100 160 L${100 - w} ${160 - L * 0.25} L100 ${160 - L} L${100 + w} ${160 - L * 0.25} Z`;
        break;
      case "sword":
        d = `M${100 - w * 0.4} 165 L${100 - w} ${160 - L * 0.7} L100 ${160 - L} L${100 + w} ${160 - L * 0.7} L${100 + w * 0.4} 165 Z`;
        break;
      case "leaf":
        d = `M100 162 Q${100 - w * 1.6} ${160 - L * 0.5} 100 ${160 - L} Q${100 + w * 1.6} ${160 - L * 0.5} 100 162 Z`;
        break;
      case "cathedral":
        d = `M${100 - w * 0.5} 164 L${100 - w * 0.5} ${160 - L * 0.55} L${100 - w * 1.3} ${160 - L * 0.7} L100 ${160 - L} L${100 + w * 1.3} ${160 - L * 0.7} L${100 + w * 0.5} ${160 - L * 0.55} L${100 + w * 0.5} 164 Z`;
        break;
      case "syringe":
        d = `M${100 - w * 0.4} 164 L${100 - w * 0.4} ${160 - L * 0.7} L${100 - w} ${160 - L * 0.72} L100 ${160 - L} L${100 + w} ${160 - L * 0.72} L${100 + w * 0.4} ${160 - L * 0.7} L${100 + w * 0.4} 164 Z`;
        break;
      case "mercedes":
        d = `M${100 - w * 0.5} 164 L${100 - w * 0.5} ${160 - L + 4} L100 ${160 - L} L${100 + w * 0.5} ${160 - L + 4} L${100 + w * 0.5} 164 Z`;
        break;
      default: // baton
        d = `M${100 - w * 0.6} 165 L${100 - w * 0.6} ${160 - L} L${100 + w * 0.6} ${160 - L} L${100 + w * 0.6} 165 Z`;
    }
    let out = `<path d="${d}" fill="${color}" stroke="${shade(color, -0.4)}" stroke-width="0.5" transform="rotate(${deg} 100 160)"/>`;
    if (style === "mercedes") {
      out += `<circle cx="100" cy="${160 - L * 0.62}" r="${w * 1.5}" fill="none" stroke="${color}" stroke-width="${w * 0.6}" transform="rotate(${deg} 100 160)"/>`;
    }
    return out;
  }

  function hands(v, R) {
    const st = v.hand_style;
    let out = "";
    if (v.gmt_hand) {
      out += `<path d="M99.4 160 L99.4 ${160 - R + 10} L96 ${160 - R + 10} L100 ${160 - R + 3} L104 ${160 - R + 10} L100.6 ${160 - R + 10} L100.6 160 Z" fill="${v.seconds_color}" transform="rotate(130 100 160)"/>`;
    }
    out += hand(st, R * 0.55, 3.4, v.hand_color, 305); // hour ≈ 10:10
    out += hand(st, R * 0.84, 2.6, v.hand_color, 60); // minute
    out += `<line x1="100" y1="172" x2="100" y2="${160 - R + 4}" stroke="${v.seconds_color}" stroke-width="0.9" transform="rotate(200 100 160)"/>`;
    out += `<circle cx="100" cy="160" r="2.6" fill="${v.seconds_color}"/><circle cx="100" cy="160" r="1" fill="#111"/>`;
    return out;
  }

  window.renderWatchSVG = function (visual) {
    const v = Object.assign(
      {
        case_shape: "round", case_color: "#c9ccd1", bezel: "smooth", bezel_color: "#c9ccd1",
        dial_color: "#1d2a3a", dial_color_2: "#1d2a3a", dial_texture: "flat", index_style: "batons",
        index_color: "#eeeeee", hand_style: "baton", hand_color: "#eeeeee", seconds_color: "#d24b3a",
        strap_type: "leather", strap_color: "#5a3a26", show_date: false, gmt_hand: false,
      },
      visual || {},
    );
    const id = ++uid;
    v._id = id;
    const caseCol = v.case_color;
    const center = v.dial_texture === "gradient" ? v.dial_color : shade(v.dial_color, 0.12);
    const edge = v.dial_texture === "gradient" ? v.dial_color_2 : shade(v.dial_color_2, -0.18);
    const { out: dialSvg, R } = dial(v, id);

    return `
<svg viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Watch rendering">
  <defs>
    <linearGradient id="strap${id}" x1="0" x2="1">
      <stop offset="0" stop-color="${shade(v.strap_color, -0.25)}"/>
      <stop offset="0.5" stop-color="${shade(v.strap_color, 0.12)}"/>
      <stop offset="1" stop-color="${shade(v.strap_color, -0.25)}"/>
    </linearGradient>
    <linearGradient id="case${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${shade(caseCol, 0.45)}"/>
      <stop offset="0.45" stop-color="${caseCol}"/>
      <stop offset="1" stop-color="${shade(caseCol, -0.4)}"/>
    </linearGradient>
    <radialGradient id="dial${id}" cx="0.42" cy="0.38" r="0.75">
      <stop offset="0" stop-color="${center}"/>
      <stop offset="1" stop-color="${edge}"/>
    </radialGradient>
    <radialGradient id="vignette${id}" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0.75" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.35"/>
    </radialGradient>
    <linearGradient id="glass${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.22"/>
      <stop offset="0.4" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  ${strap(v, id)}
  ${lugs(v)}
  <g fill="url(#case${id})" stroke="${shade(caseCol, -0.5)}" stroke-width="0.8">${caseShape(v)}</g>
  <rect x="160" y="153" width="8" height="14" rx="2" fill="url(#case${id})" stroke="${shade(caseCol, -0.5)}" stroke-width="0.6"/>
  ${bezel(v)}
  ${dialSvg}
  ${indices(v, R)}
  ${hands(v, R)}
  <circle cx="100" cy="160" r="${R}" fill="url(#glass${id})"/>
</svg>`;
  };
})();
