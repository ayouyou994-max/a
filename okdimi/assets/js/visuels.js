// =====================================================================
//  oKdimi — Visuels produit générés (7 vues par variante, fond blanc)
//  Ce sont des ILLUSTRATIONS de démonstration. Avant Google Merchant
//  Center, remplace-les par les vraies photos du produit fourni
//  (voir LISEZMOI.md, section « Photos »).
// =====================================================================

export const VUES = [
  "Vue de dessus",
  "Vue en perspective",
  "Gros plan sur la texture",
  "Dos antidérapant",
  "Épaisseur",
  "Dimensions",
  "À l'échelle de la pièce",
];

// ---------- Aléatoire déterministe ----------
function hash(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}
function rng(seed) {
  let a = typeof seed === "string" ? hash(seed) : seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const m = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}

let grainCache = null;
function grain(ctx) {
  if (!grainCache) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const img = g.createImageData(256, 256);
    const r = rng(42);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (r() - 0.5) * 120;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    grainCache = c;
  }
  return ctx.createPattern(grainCache, "repeat");
}

// ---------- Dessin de la face du tapis ----------
// Dessine un tapis de lCm × LCm à (x, y) avec une échelle px/cm.
function faceTapis(ctx, p, c, lCm, LCm, x, y, s, opts = {}) {
  const w = lCm * s, h = LCm * s;
  const rond = !!opts.rond;
  const R = rng(p.id + c.id);
  const [c0, c1, c2, c3] = c.hex;

  ctx.save();
  ctx.beginPath();
  if (rond) ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = c0;
  ctx.fillRect(x, y, w, h);

  switch (p.motif) {
    case "honeycomb": {
      const r = 7 * s; // hexagone de 14 cm
      const dx = r * Math.sqrt(3), dy = r * 1.5;
      for (let row = -1; row * dy < h + r; row++) {
        for (let col = -1; col * dx < w + dx; col++) {
          const cx = x + col * dx + (row % 2 ? dx / 2 : 0);
          const cy = y + row * dy;
          const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
          g.addColorStop(0, shade(c0, 0.35));
          g.addColorStop(0.5, c0);
          g.addColorStop(1, c2);
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = Math.PI / 6 + (k * Math.PI) / 3;
            const rr = r * 0.86;
            ctx[k ? "lineTo" : "moveTo"](cx + rr * Math.cos(a), cy + rr * Math.sin(a));
          }
          ctx.closePath();
          ctx.fillStyle = g;
          ctx.fill();
          ctx.lineWidth = Math.max(1, r * 0.1);
          ctx.strokeStyle = shade(c2, -0.12);
          ctx.stroke();
        }
      }
      break;
    }
    case "berber": {
      const step = 26 * s;
      ctx.strokeStyle = c1;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = Math.max(1, 1.3 * s);
      const jit = () => (R() - 0.5) * 2.2 * s;
      for (let d = -h; d < w + h; d += step) {
        for (const dir of [1, -1]) {
          ctx.beginPath();
          for (let t = 0; t <= h + step; t += 4 * s) {
            const px = x + d + dir * t * 0.62 + jit();
            const py = y + t + jit();
            t ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          }
          ctx.stroke();
        }
      }
      // petites croix dans les losanges
      ctx.lineWidth = Math.max(1, 1 * s);
      for (let i = 0; i < (w * h) / (step * step) * 0.5; i++) {
        const px = x + R() * w, py = y + R() * h, k = 2.5 * s;
        ctx.beginPath();
        ctx.moveTo(px - k, py); ctx.lineTo(px + k, py);
        ctx.moveTo(px, py - k); ctx.lineTo(px, py + k);
        ctx.stroke();
      }
      break;
    }
    case "fur":
    case "shaggy": {
      const fur = p.motif === "fur";
      if (fur) { const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, shade(c0, 0.25)); g.addColorStop(0.5, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); }
      const n = Math.min(160000, (w * h) / 9);
      ctx.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const px = x + R() * w, py = y + R() * h;
        const a = fur ? Math.PI * 0.3 + (R() - 0.5) * 0.6 : R() * Math.PI * 2, len = (fur ? 2.5 + R() * 2.5 : 1.2 + R() * 2.2) * s;
        ctx.strokeStyle = R() < 0.5 ? c1 : c2;
        ctx.globalAlpha = 0.18 + R() * 0.3;
        ctx.lineWidth = Math.max(0.6, 0.35 * s);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case "dune": {
      const cols = [c1, c2, c3, c1];
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = cols[i % cols.length];
        ctx.globalAlpha = 0.9;
        const cx = x + (R() * 1.2 - 0.1) * w;
        const cy = y + (R() * 1.2 - 0.1) * h;
        const rad = (0.18 + R() * 0.35) * Math.max(w, h);
        ctx.beginPath();
        const pts = 9;
        for (let k = 0; k <= pts; k++) {
          const a = (k / pts) * Math.PI * 2;
          const rr = rad * (0.75 + R() * 0.4);
          const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * 0.55;
          k ? ctx.quadraticCurveTo(cx + Math.cos(a - 0.35) * rr * 1.15, cy + Math.sin(a - 0.35) * rr * 0.62, px, py) : ctx.moveTo(px, py);
        }
        ctx.fill();
        // liseré crème
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c0;
        ctx.lineWidth = 2.2 * s;
        ctx.stroke();
      }
      break;
    }
    case "marble": {
      ctx.lineCap = "round";
      for (let v = 0; v < 26; v++) {
        let px = x + R() * w, py = y - 10 * s;
        let a = Math.PI / 2 + (R() - 0.5) * 1.2;
        const big = R() < 0.25;
        ctx.strokeStyle = big ? c2 : c1;
        ctx.globalAlpha = big ? 0.35 : 0.45 + R() * 0.4;
        ctx.lineWidth = (big ? 6 : 0.4 + R() * 1.1) * s;
        ctx.beginPath();
        ctx.moveTo(px, py);
        while (py < y + h + 20 * s && px > x - 40 * s && px < x + w + 40 * s) {
          a += (R() - 0.5) * 0.7;
          px += Math.cos(a) * 4 * s;
          py += Math.abs(Math.sin(a)) * 4 * s + 0.5 * s;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case "flatweave": {
      const pas = 0.8 * s;
      ctx.globalAlpha = 0.5;
      for (let yy = 0, i = 0; yy < h; yy += pas, i++) {
        ctx.fillStyle = i % 2 ? c1 : c2;
        ctx.fillRect(x, y + yy, w, pas * 0.5);
      }
      ctx.globalAlpha = 0.22;
      for (let xx = 0, i = 0; xx < w; xx += pas * 1.6, i++) {
        ctx.fillStyle = i % 3 ? c1 : shade(c1, -0.2);
        ctx.fillRect(x + xx, y, pas * 0.45, h);
      }
      ctx.globalAlpha = 1;
      const b = 6 * s;
      ctx.strokeStyle = shade(c1, -0.15);
      ctx.lineWidth = 1.5 * s;
      ctx.strokeRect(x + b, y + b, w - 2 * b, h - 2 * b);
      ctx.lineWidth = 0.6 * s;
      ctx.strokeRect(x + b + 2.5 * s, y + b + 2.5 * s, w - 2 * b - 5 * s, h - 2 * b - 5 * s);
      break;
    }
    case "arches": {
      const cx = x + w / 2, base = y + h * 0.8;
      const cols = [c1, c3, c2, c0];
      for (let i = 0; i < 6; i++) {
        const aw = w * (0.9 - i * 0.14) / 2;
        if (aw <= 0) break;
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath();
        ctx.moveTo(cx - aw, y + h);
        ctx.lineTo(cx - aw, base - aw * 0.6);
        ctx.arc(cx, base - aw * 0.6, aw, Math.PI, 0);
        ctx.lineTo(cx + aw, y + h);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
  }

  // grain textile
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = grain(ctx);
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.restore();

  // ganse (bordure)
  ctx.save();
  ctx.strokeStyle = shade(c0, -0.22);
  ctx.lineWidth = Math.max(1, 0.8 * s);
  ctx.beginPath();
  if (rond) ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else ctx.rect(x, y, w, h);
  ctx.stroke();
  ctx.restore();

  // franges (tapis berbère)
  if (p.motif === "berber" && !rond && !opts.sansFranges) {
    ctx.save();
    ctx.strokeStyle = shade(c0, -0.08);
    ctx.lineWidth = Math.max(1, 0.5 * s);
    const fl = 6 * s;
    for (let xx = x + s; xx < x + w; xx += 1.6 * s) {
      const j = (R() - 0.5) * 1.5 * s;
      ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx + j, y - fl); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(xx, y + h); ctx.lineTo(xx + j, y + h + fl); ctx.stroke();
    }
    ctx.restore();
  }
}

function ombre(ctx, blur, oy) {
  ctx.shadowColor = "rgba(40,30,20,0.22)";
  ctx.shadowBlur = blur;
  ctx.shadowOffsetY = oy;
}

function fondBlanc(ctx, S) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, S, S);
}

function texte(ctx, str, x, y, S, opts = {}) {
  ctx.save();
  ctx.fillStyle = opts.color || "#3a332d";
  ctx.font = `${opts.weight || 400} ${Math.round(S * (opts.size || 0.028))}px Jost, "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = opts.align || "center";
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
  ctx.restore();
}

function cote(ctx, x1, y1, x2, y2, label, S) {
  ctx.save();
  ctx.strokeStyle = "#8a7a66";
  ctx.lineWidth = Math.max(1, S * 0.0018);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1), k = S * 0.012;
  for (const [px, py, dir] of [[x1, y1, 1], [x2, y2, -1]]) {
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + dir * k * Math.cos(a - 0.4), py + dir * k * Math.sin(a - 0.4));
    ctx.moveTo(px, py);
    ctx.lineTo(px + dir * k * Math.cos(a + 0.4), py + dir * k * Math.sin(a + 0.4));
    ctx.stroke();
  }
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  ctx.translate(mx, my);
  if (Math.abs(a) > 1) ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "#fff";
  const tw = S * 0.13;
  ctx.fillRect(-tw / 2, -S * 0.02, tw, S * 0.04);
  ctx.restore();
  texte(ctx, label, mx, my, S, { size: 0.03, weight: 500, color: "#5b4a38" });
}

// ---------- Rendu d'une vue ----------
export function dessinerVue(canvas, p, c, t, vue) {
  const S = canvas.width;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  fondBlanc(ctx, S);
  const rond = !!t.rond;

  if (vue === 0 || vue === 5) {
    const marge = vue === 5 ? 0.24 : 0.12;
    const fl = p.motif === "berber" ? 6 : 0;
    const s = Math.min((S * (1 - 2 * marge)) / t.l, (S * (1 - 2 * marge)) / (t.L + 2 * fl));
    const w = t.l * s, h = t.L * s;
    const x = (S - w) / 2, y = (S - h) / 2;
    ctx.save();
    ombre(ctx, S * 0.03, S * 0.012);
    ctx.fillStyle = c.hex[0];
    ctx.beginPath();
    rond ? ctx.ellipse(S / 2, S / 2, w / 2, h / 2, 0, 0, Math.PI * 2) : ctx.rect(x, y, w, h);
    ctx.fill();
    ctx.restore();
    faceTapis(ctx, p, c, t.l, t.L, x, y, s, { rond });
    if (vue === 5) {
      const o = S * 0.06;
      if (rond) {
        cote(ctx, x, y + h + o, x + w, y + h + o, `Ø ${t.l} cm`, S);
      } else {
        cote(ctx, x, y + h + o + fl * s, x + w, y + h + o + fl * s, `${t.l} cm`, S);
        cote(ctx, x + w + o, y, x + w + o, y + h, `${t.L} cm`, S);
      }
      texte(ctx, `Épaisseur ${p.hauteur} mm  ·  ≈ ${(p.poidsM2 * (t.l * t.L) / 10000).toFixed(1).replace(".", ",")} kg`, S / 2, S * 0.08, S, { size: 0.026, color: "#7a6a58" });
    }
    return;
  }

  if (vue === 1) {
    // perspective : rendu à plat puis projection par bandes
    const off = document.createElement("canvas");
    const res = Math.min(1400, S);
    const s0 = res / Math.max(t.l, t.L);
    off.width = Math.ceil(t.l * s0); off.height = Math.ceil(t.L * s0);
    const octx = off.getContext("2d");
    faceTapis(octx, p, c, t.l, t.L, 0, 0, s0, { rond, sansFranges: true });
    const ratio = t.l / t.L;
    const wBot = S * 0.82 * Math.min(1, ratio * 1.6 + 0.25);
    const wTop = wBot * 0.62;
    const hOut = S * 0.44 * Math.min(1.25, 1 / ratio);
    const top = (S - hOut) / 2 - S * 0.02;
    // ombre portée
    ctx.save();
    ctx.filter = `blur(${S * 0.02}px)`;
    ctx.fillStyle = "rgba(60,45,30,0.25)";
    ctx.beginPath();
    ctx.moveTo(S / 2 - wTop / 2, top + S * 0.015);
    ctx.lineTo(S / 2 + wTop / 2, top + S * 0.015);
    ctx.lineTo(S / 2 + wBot / 2 + S * 0.01, top + hOut + S * 0.02);
    ctx.lineTo(S / 2 - wBot / 2 - S * 0.01, top + hOut + S * 0.02);
    ctx.fill();
    ctx.restore();
    const rows = Math.ceil(hOut);
    for (let i = 0; i < rows; i++) {
      const tt = i / rows, tt2 = (i + 1) / rows;
      const wi = wTop + (wBot - wTop) * tt;
      const v1 = (tt * wBot) / ((1 - tt) * wTop + tt * wBot);
      const v2 = (tt2 * wBot) / ((1 - tt2) * wTop + tt2 * wBot);
      const sy = v1 * off.height, sh = Math.max(1, (v2 - v1) * off.height);
      ctx.drawImage(off, 0, sy, off.width, sh, S / 2 - wi / 2, top + i, wi, 1.5);
    }
    // épaisseur visible sur le bord avant
    if (!rond) {
      const ep = Math.max(2, (p.hauteur / 10) * (wBot / t.l) * 0.9);
      ctx.fillStyle = shade(c.hex[0], -0.25);
      ctx.fillRect(S / 2 - wBot / 2, top + hOut, wBot, ep);
    }
    return;
  }

  if (vue === 2) {
    // gros plan : 45 cm de tapis sur toute l'image + lumière rasante
    const s = S / 45;
    faceTapis(ctx, p, c, 45, 45, 0, 0, s, { sansFranges: true });
    const g = ctx.createLinearGradient(0, 0, S, S);
    g.addColorStop(0, "rgba(255,255,255,0.18)");
    g.addColorStop(1, "rgba(0,0,0,0.12)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    return;
  }

  if (vue === 3) {
    // coin retourné montrant le dos antidérapant
    const s = (S * 0.8) / 90;
    const x = S * 0.1, y = S * 0.1, w = 90 * s, h = 90 * s;
    const f = w * 0.42; // taille du pli
    ctx.save();
    ombre(ctx, S * 0.03, S * 0.012);
    ctx.fillStyle = c.hex[0];
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h - f);
    ctx.lineTo(x + w - f, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h - f);
    ctx.lineTo(x + w - f, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.clip();
    faceTapis(ctx, p, c, 90, 90, x, y, s, { sansFranges: true });
    ctx.restore();
    // rabat (dos)
    ctx.save();
    ombre(ctx, S * 0.025, -S * 0.004);
    ctx.beginPath();
    ctx.moveTo(x + w, y + h - f); ctx.lineTo(x + w - f, y + h); ctx.lineTo(x + w - f, y + h - f); ctx.closePath();
    ctx.fillStyle = "#d9d4cb"; ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + w, y + h - f); ctx.lineTo(x + w - f, y + h); ctx.lineTo(x + w - f, y + h - f); ctx.closePath(); ctx.clip();
    ctx.fillStyle = "#9c968c";
    const pas = S * 0.014;
    for (let yy = y + h - f; yy < y + h; yy += pas)
      for (let xx = x + w - f; xx < x + w; xx += pas) {
        ctx.beginPath(); ctx.arc(xx + ((yy / pas) % 2 ? pas / 2 : 0), yy, pas * 0.22, 0, Math.PI * 2); ctx.fill();
      }
    ctx.restore();
    return;
  }

  if (vue === 4) {
    // coupe : épaisseur des poils
    const x = S * 0.12, w = S * 0.76, base = S * 0.62;
    const hp = S * 0.012 * Math.max(5, Math.min(40, p.hauteur)) ;
    ctx.fillStyle = "#c9c2b6";
    ctx.fillRect(x, base, w, S * 0.03);
    const R = rng(p.id + "coupe");
    ctx.lineCap = "round";
    for (let xx = x + 2; xx < x + w - 2; xx += S * 0.004) {
      const hh = hp * (0.85 + R() * 0.15);
      ctx.strokeStyle = R() < 0.5 ? c.hex[0] : shade(c.hex[0], -0.12);
      ctx.lineWidth = S * 0.004;
      ctx.beginPath();
      ctx.moveTo(xx, base);
      ctx.quadraticCurveTo(xx + (R() - 0.5) * S * 0.01, base - hh / 2, xx + (R() - 0.5) * S * (p.motif === "shaggy" ? 0.03 : 0.006), base - hh);
      ctx.stroke();
    }
    cote(ctx, x + w + S * 0.04, base - hp, x + w + S * 0.04, base + S * 0.03, `${p.hauteur} mm`, S);
    texte(ctx, "Poils", x + w * 0.5, base - hp - S * 0.05, S, { size: 0.026, color: "#7a6a58" });
    texte(ctx, "Dos antidérapant", x + w * 0.5, base + S * 0.08, S, { size: 0.026, color: "#7a6a58" });
    return;
  }

  if (vue === 6) {
    // plan de la pièce à l'échelle
    const chambre = p.categorie === "chambre";
    const couloir = p.categorie === "couloir";
    const espace = couloir ? 340 : 360;
    const s = (S * 0.84) / espace;
    const ox = S * 0.08, oy = S * 0.075;
    ctx.strokeStyle = "#b9ad9d"; ctx.lineWidth = Math.max(1, S * 0.002);
    ctx.strokeRect(ox, oy, espace * s, espace * s);
    const rw = t.l * s, rh = t.L * s;
    let rx, ry, lab;
    ctx.save();
    ctx.strokeStyle = "#6e6253"; ctx.lineWidth = Math.max(1, S * 0.0025);
    if (couloir) {
      rx = ox + (espace * s - rw) / 2; ry = oy + (espace * s - rh) / 2;
      ctx.beginPath();
      ctx.moveTo(rx - 40 * s, oy); ctx.lineTo(rx - 40 * s, oy + espace * s);
      ctx.moveTo(rx + rw + 40 * s, oy); ctx.lineTo(rx + rw + 40 * s, oy + espace * s);
      ctx.stroke();
      lab = "Couloir de 160 cm de large";
    } else if (chambre) {
      const bw = 160 * s, bh = 200 * s, bx = ox + (espace * s - bw) / 2, by = oy + 10 * s;
      rx = ox + (espace * s - rw) / 2;
      ry = rond ? by + bh - 30 * s : by + bh * 0.45;
      faceTapis(ctx, p, c, t.l, t.L, rx, ry, s, { rond });
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh);
      ctx.strokeRect(bx + 8 * s, by + 6 * s, 66 * s, 40 * s);
      ctx.strokeRect(bx + 86 * s, by + 6 * s, 66 * s, 40 * s);
      lab = "Lit 160 × 200 cm";
    } else {
      const cw = 220 * s, ch = 90 * s, cx = ox + (espace * s - cw) / 2, cy = oy + 15 * s;
      rx = ox + (espace * s - rw) / 2; ry = cy + ch - 15 * s;
      if (ry + rh > oy + espace * s) ry = oy + espace * s - rh - 5 * s;
      faceTapis(ctx, p, c, t.l, t.L, rx, ry, s, { rond });
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fillRect(cx, cy, cw, ch); ctx.strokeRect(cx, cy, cw, ch);
      ctx.strokeRect(cx + 10 * s, cy + 22 * s, cw - 20 * s, ch - 30 * s);
      const tw = 110 * s, th = 60 * s;
      ctx.fillRect(ox + (espace * s - tw) / 2, cy + ch + 40 * s, tw, th);
      ctx.strokeRect(ox + (espace * s - tw) / 2, cy + ch + 40 * s, tw, th);
      lab = "Canapé 3 places 220 cm · table basse 110 cm";
    }
    if (couloir) faceTapis(ctx, p, c, t.l, t.L, rx, ry, s, { rond });
    ctx.restore();
    texte(ctx, `${lab}  ·  pièce de ${espace / 100} × ${espace / 100} m`.replaceAll(".", ","), S / 2, S * 0.04, S, { size: 0.024, color: "#7a6a58" });
  }
}

// Rend une vue dans un canvas selon sa taille affichée (écran Retina compris).
export function peindre(canvas, p, c, t, vue, max = 1600) {
  const css = canvas.clientWidth || 600;
  const px = Math.min(max, Math.round(css * (window.devicePixelRatio || 1)));
  canvas.width = canvas.height = px;
  dessinerVue(canvas, p, c, t, vue);
}

// Scène d'ambiance (fond des rubriques tant qu'il n'y a pas de photo) :
// mur chaud, parquet, tapis en perspective.
export function dessinerScene(canvas, p, c, t) {
  const W = canvas.width, H = canvas.height;
  const ctx = canvas.getContext("2d");
  const sol = H * 0.46;
  let g = ctx.createLinearGradient(0, 0, 0, sol);
  g.addColorStop(0, "#efe2d2"); g.addColorStop(1, "#e3d0bb");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, sol);
  // fenêtre lumineuse
  g = ctx.createRadialGradient(W * 0.78, sol * 0.4, 10, W * 0.78, sol * 0.4, W * 0.45);
  g.addColorStop(0, "rgba(255,248,235,.9)"); g.addColorStop(1, "rgba(255,248,235,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, sol);
  // parquet
  g = ctx.createLinearGradient(0, sol, 0, H);
  g.addColorStop(0, "#c9a27c"); g.addColorStop(1, "#a97d55");
  ctx.fillStyle = g; ctx.fillRect(0, sol, W, H - sol);
  ctx.strokeStyle = "rgba(90,55,30,.18)"; ctx.lineWidth = Math.max(1, W / 900);
  for (let i = -20; i < 40; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * W * 0.02, sol); ctx.lineTo(W / 2 + i * W * 0.09, H); ctx.stroke(); }
  ctx.fillStyle = "#f6eee4"; ctx.fillRect(0, sol - H * 0.025, W, H * 0.025);
  // tapis en perspective
  const off = document.createElement("canvas");
  const s0 = 900 / Math.max(t.l, t.L);
  off.width = Math.ceil(t.l * s0); off.height = Math.ceil(t.L * s0);
  faceTapis(off.getContext("2d"), p, c, t.l, t.L, 0, 0, s0, { rond: !!t.rond, sansFranges: true });
  const wTop = W * 0.42, wBot = W * 0.95, top = sol + H * 0.09, hOut = H - top - H * 0.04;
  ctx.save(); ctx.filter = `blur(${W * 0.01}px)`; ctx.fillStyle = "rgba(60,35,15,.3)";
  ctx.beginPath(); ctx.moveTo(W / 2 - wTop / 2, top + 6); ctx.lineTo(W / 2 + wTop / 2, top + 6); ctx.lineTo(W / 2 + wBot / 2, top + hOut + 8); ctx.lineTo(W / 2 - wBot / 2, top + hOut + 8); ctx.fill(); ctx.restore();
  for (let i = 0; i < hOut; i++) {
    const tt = i / hOut, tt2 = (i + 1) / hOut, wi = wTop + (wBot - wTop) * tt;
    const v1 = (tt * wBot) / ((1 - tt) * wTop + tt * wBot), v2 = (tt2 * wBot) / ((1 - tt2) * wTop + tt2 * wBot);
    ctx.drawImage(off, 0, v1 * off.height, off.width, Math.max(1, (v2 - v1) * off.height), W / 2 - wi / 2, top + i, wi, 1.5);
  }
  // voile chaud
  g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "rgba(255,240,220,.08)"); g.addColorStop(1, "rgba(80,40,15,.18)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
