import {
  PRODUITS, ACCESSOIRE, REGLES, SOCIETE, prixVente, euro, trouverProduit,
  libelleTaille, prixMin, sousTapisPour,
} from "./catalogue.js";
import { VUES, peindre, dessinerVue, dessinerScene } from "./visuels.js";
import { PHOTOS } from "./photos.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RACINE = document.body.dataset.racine || "./";

// ================= Dates de livraison (jours ouvrés, fériés FR) =================
function feries(an) {
  // Pâques (algorithme de Meeus)
  const a = an % 19, b = Math.floor(an / 100), c = an % 100, d = Math.floor(b / 4), e = b % 4,
    f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mois = Math.floor((h + l - 7 * m + 114) / 31), jour = ((h + l - 7 * m + 114) % 31) + 1;
  const paques = new Date(an, mois - 1, jour);
  const plus = (n) => { const x = new Date(paques); x.setDate(x.getDate() + n); return x; };
  return [
    new Date(an, 0, 1), plus(1), new Date(an, 4, 1), new Date(an, 4, 8), plus(39), plus(50),
    new Date(an, 6, 14), new Date(an, 7, 15), new Date(an, 10, 1), new Date(an, 10, 11), new Date(an, 11, 25),
  ].map((x) => x.toDateString());
}
function ajouterJoursOuvres(date, n) {
  const d = new Date(date);
  let restants = n;
  while (restants > 0) {
    d.setDate(d.getDate() + 1);
    const j = d.getDay();
    if (j !== 0 && j !== 6 && !feries(d.getFullYear()).includes(d.toDateString())) restants--;
  }
  return d;
}
const fmtDate = (d) => d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" });
export function fourchetteLivraison() {
  const auj = new Date();
  return {
    min: ajouterJoursOuvres(auj, REGLES.livraisonMinJours),
    max: ajouterJoursOuvres(auj, REGLES.livraisonMaxJours),
  };
}

// ================= Panier =================
const CLE = "okdimi-panier";
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch { return []; } };
const ecrire = (p) => { localStorage.setItem(CLE, JSON.stringify(p)); majCompteur(); };

function infosLigne(l) {
  if (l.pid === ACCESSOIRE.id) {
    const t = ACCESSOIRE.tailles.find((x) => x.id === l.taille);
    if (!t) return null;
    return { nom: ACCESSOIRE.nom, detail: libelleTaille(t), prix: prixVente(t.cout), p: null, c: null, t };
  }
  const p = trouverProduit(l.pid);
  if (!p) return null;
  const c = p.couleurs.find((x) => x.id === l.couleur);
  const t = p.tailles.find((x) => x.id === l.taille);
  if (!c || !t) return null;
  return { nom: p.nom, detail: `${c.nom} · ${libelleTaille(t)}`, prix: prixVente(t.cout), p, c, t };
}

export function ajouter(pid, couleur, taille, qte = 1) {
  const panier = lire();
  const ex = panier.find((l) => l.pid === pid && l.couleur === couleur && l.taille === taille);
  if (ex) ex.qte = Math.min(10, ex.qte + qte); else panier.push({ pid, couleur, taille, qte });
  ecrire(panier);
}

function totaux(panier = lire()) {
  const sousTotal = panier.reduce((s, l) => { const i = infosLigne(l); return s + (i ? i.prix * l.qte : 0); }, 0);
  const code = localStorage.getItem("okdimi-code");
  const promo = code && REGLES.promo[code];
  const remise = promo ? Math.round(sousTotal * promo.valeur) / 100 : 0;
  const livraison = 0;
  return { sousTotal, remise, code: promo ? code : null, promo, livraison, total: sousTotal - remise + livraison };
}

function majCompteur() {
  const n = lire().reduce((s, l) => s + l.qte, 0);
  $$(".compteur").forEach((e) => (e.textContent = n));
}

function toast(msg) {
  let t = $(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
  t.textContent = msg;
  t.classList.add("visible");
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("visible"), 2600);
}

function miniature(l, info) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 176;
  if (info.p) dessinerVue(cv, info.p, info.c, info.t, 0);
  else { const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 176, 176); x.fillStyle = "#cfc8bd"; x.fillRect(30, 40, 116, 96); }
  return cv;
}

function htmlLignes(conteneur, { editable = true } = {}) {
  const panier = lire();
  conteneur.innerHTML = "";
  if (!panier.length) {
    conteneur.innerHTML = `<div class="vide"><p>Votre panier est vide.</p><a class="btn clair" href="${RACINE}collection.html">Découvrir nos tapis</a></div>`;
    return;
  }
  panier.forEach((l, idx) => {
    const info = infosLigne(l);
    if (!info) return;
    const div = document.createElement("div");
    div.className = "ligne";
    div.append(miniature(l, info));
    const mil = document.createElement("div");
    mil.innerHTML = `<h4>${info.nom}</h4><div class="meta">${info.detail}</div><div class="meta">${euro(info.prix)} l'unité</div>`;
    if (editable) {
      const q = document.createElement("div");
      q.className = "qte";
      q.innerHTML = `<button aria-label="Diminuer la quantité">−</button><input type="number" min="1" max="10" value="${l.qte}" aria-label="Quantité"><button aria-label="Augmenter la quantité">+</button>`;
      const [moins, inp, plus] = q.children;
      const maj = (v) => { const p = lire(); p[idx].qte = Math.max(1, Math.min(10, v || 1)); ecrire(p); rafraichirTout(); };
      moins.onclick = () => maj(l.qte - 1);
      plus.onclick = () => maj(l.qte + 1);
      inp.onchange = () => maj(+inp.value);
      mil.append(q);
    } else {
      mil.insertAdjacentHTML("beforeend", `<div class="meta">Quantité : ${l.qte}</div>`);
    }
    const dr = document.createElement("div");
    dr.className = "droite";
    dr.innerHTML = `<div>${euro(info.prix * l.qte)}</div>`;
    if (editable) {
      const r = document.createElement("button");
      r.className = "retirer"; r.textContent = "Retirer";
      r.onclick = () => { const p = lire(); p.splice(idx, 1); ecrire(p); rafraichirTout(); };
      dr.append(r);
    }
    div.append(mil, dr);
    conteneur.append(div);
  });
}

function htmlTotaux(el) {
  const t = totaux();
  el.innerHTML = `
    <div><span>Sous-total</span><span>${euro(t.sousTotal)}</span></div>
    ${t.remise ? `<div><span>Code ${t.code}</span><span>− ${euro(t.remise)}</span></div>` : ""}
    <div><span>Livraison à domicile</span><span>Offerte</span></div>
    <div class="total"><span>Total TTC</span><span>${euro(t.total)}</span></div>`;
}

// Proposition du sous-tapis assorti au plus grand tapis du panier.
function htmlUpsell(el) {
  const panier = lire();
  const dejaSous = new Set(panier.filter((l) => l.pid === ACCESSOIRE.id).map((l) => l.taille));
  const candidat = panier.find((l) => l.pid !== ACCESSOIRE.id && sousTapisPour(l.taille) && !dejaSous.has(l.taille));
  if (!candidat) { el.innerHTML = ""; return; }
  const st = sousTapisPour(candidat.taille);
  el.innerHTML = `<div class="upsell"><div><b>${ACCESSOIRE.nom} ${libelleTaille(st)}</b>Empêche le tapis de glisser et protège votre parquet · ${euro(prixVente(st.cout))}</div><button class="btn">Ajouter</button></div>`;
  el.querySelector("button").onclick = () => { ajouter(ACCESSOIRE.id, null, st.id); rafraichirTout(); toast("Sous-tapis ajouté"); };
}

// ================= Tiroir =================
function ouvrirTiroir() {
  rafraichirTout();
  $(".tiroir").classList.add("ouvert");
  $(".voile").classList.add("ouvert");
  $(".tiroir").setAttribute("aria-hidden", "false");
  $(".tiroir .fermer").focus();
}
function fermerTiroir() {
  $(".tiroir").classList.remove("ouvert");
  $(".voile").classList.remove("ouvert");
  $(".tiroir").setAttribute("aria-hidden", "true");
}

function rafraichirTout() {
  majCompteur();
  const t = $(".tiroir");
  if (t) {
    htmlLignes($(".corps-lignes", t));
    htmlUpsell($(".corps-upsell", t));
    htmlTotaux($(".totaux", t));
    $(".tiroir footer").style.display = lire().length ? "" : "none";
  }
  if (document.body.dataset.page === "panier") pagePanier();
  if (document.body.dataset.page === "paiement") recapPaiement();
}

// ================= Cartes produits (accueil, collection, suggestions) =================
function observerCanvas(cv, fn) {
  if (!("IntersectionObserver" in window)) return fn();
  const io = new IntersectionObserver((ent) => { if (ent[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: "200px" });
  io.observe(cv);
}

function initCartes() {
  $$("[data-carte]").forEach((a) => {
    const p = trouverProduit(a.dataset.carte);
    const cv = $("canvas", a);
    const t = p.tailles[Math.min(1, p.tailles.length - 1)];
    observerCanvas(cv, () => peindre(cv, p, p.couleurs[0], t, a.dataset.vue ? +a.dataset.vue : 0, 900));
    $$(".pastilles i", a).forEach((pi, i) => {
      pi.onmouseenter = () => peindre(cv, p, p.couleurs[i], t, 0, 900);
    });
  });
  $$("[data-rub]").forEach((el) => {
    const cv = $("canvas", el);
    if (!cv) return;
    const p = trouverProduit(el.dataset.rub);
    const c = p.couleurs.find((x) => x.id === el.dataset.couleur) || p.couleurs[0];
    observerCanvas(cv, () => {
      cv.width = Math.min(1600, Math.round((cv.clientWidth || 600) * (window.devicePixelRatio || 1)));
      cv.height = Math.round(cv.width * (cv.clientHeight || 450) / (cv.clientWidth || 600));
      dessinerScene(cv, p, c, p.tailles[Math.min(2, p.tailles.length - 1)]);
    });
  });
  const hero = $("#hero-canvas");
  if (hero) {
    const p = trouverProduit("alveole");
    peindre(hero, p, p.couleurs[0], p.tailles[2], 1);
  }
}

function initSousRubriques() {
  const boutons = $$(".sous-rub button");
  if (!boutons.length) return;
  const appliquer = () => {
    const f = location.hash.slice(1) || "tout";
    boutons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.type === f));
    $$("[data-carte]").forEach((c) => {
      const p = trouverProduit(c.dataset.carte);
      c.parentElement.hidden = !(f === "tout" || (p.types || []).includes(f) || (p.rubriques || []).includes(f));
    });
  };
  boutons.forEach((b) => (b.onclick = () => { location.hash = b.dataset.type === "tout" ? "" : b.dataset.type; appliquer(); }));
  addEventListener("hashchange", appliquer);
  appliquer();
}

function initFiltres() {
  const boutons = $$(".filtres button");
  if (!boutons.length) return;
  const appliquer = (f) => {
    boutons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.filtre === f));
    $$("[data-carte]").forEach((c) => {
      const p = trouverProduit(c.dataset.carte);
      const ok = f === "tout" || p.categorie === f || (f === "lavable" && p.lavable) || (f === "rond" && p.rond) || p.pieces.map((x) => x.toLowerCase()).includes(f);
      c.parentElement.hidden = !ok;
    });
    try { history.replaceState(null, "", f === "tout" ? location.pathname : `?piece=${f}`); } catch {}
  };
  boutons.forEach((b) => (b.onclick = () => appliquer(b.dataset.filtre)));
  const init = new URLSearchParams(location.search).get("piece");
  if (init && boutons.some((b) => b.dataset.filtre === init)) appliquer(init);
}

// ================= Page produit =================
function pageProduit() {
  const racine = $("[data-produit]");
  if (!racine) return;
  const p = trouverProduit(racine.dataset.produit);
  const q = new URLSearchParams(location.search);
  let c = p.couleurs.find((x) => x.id === q.get("couleur")) || p.couleurs[0];
  let t = p.tailles.find((x) => x.id === q.get("taille")) || p.tailles[Math.min(1, p.tailles.length - 1)];
  let vue = 0;
  const principal = $(".principale canvas");
  const imgPrincipale = $(".principale img");
  const zoomCv = $(".zoom canvas");
  const zoomImg = $(".zoom img");
  // Diapositives : vraies photos de la couleur (si présentes) puis vues techniques.
  const diapos = () => {
    const photos = (PHOTOS.produits[p.id] || {})[c.id] || [];
    const vues = photos.length ? [5, 4, 6] : [0, 1, 2, 3, 4, 5, 6];
    return [...photos.map((src, i) => ({ src, nom: i ? "Photo d'ambiance" : "Photo du produit" })),
      ...vues.map((i) => ({ vue: i, nom: VUES[i] }))].slice(0, 7);
  };
  const montrer = (d, cv, img, max) => {
    if (d.src) { img.src = d.src; img.hidden = false; cv.hidden = true; }
    else { img.hidden = true; cv.hidden = false; peindre(cv, p, c, t, d.vue, max); }
  };
  const afficherVue = (v) => {
    const D = diapos();
    vue = (v + D.length) % D.length;
    montrer(D[vue], principal, imgPrincipale);
    $(".legende-vue").textContent = D[vue].nom;
    $$(".vignettes button").forEach((b, i) => b.setAttribute("aria-current", i === vue));
  };
  const toutRedessiner = () => {
    const D = diapos();
    $$(".vignettes button").forEach((b, i) => {
      b.hidden = !D[i];
      if (D[i]) montrer(D[i], $("canvas", b), $("img", b), 240);
    });
    afficherVue(Math.min(vue, D.length - 1));
  };
  const majPrix = () => {
    const prix = prixVente(t.cout);
    $$("[data-prix]").forEach((e) => (e.textContent = euro(prix)));
    $("[data-couleur-nom]").textContent = c.nom;
    $("[data-taille-nom]").textContent = libelleTaille(t);
    $$(".couleurs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === c.id));
    $$(".tailles button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === t.id));
    $("[data-poids]").textContent = `≈ ${(p.poidsM2 * (t.l * t.L) / 10000).toFixed(1).replace(".", ",")} kg`;
    $("[data-dim]").textContent = libelleTaille(t);
    try { history.replaceState(null, "", `?couleur=${c.id}&taille=${t.id}`); } catch {}
  };

  $$(".couleurs button").forEach((b) => (b.onclick = () => { c = p.couleurs.find((x) => x.id === b.dataset.id); majPrix(); toutRedessiner(); }));
  $$(".tailles button").forEach((b) => (b.onclick = () => { t = p.tailles.find((x) => x.id === b.dataset.id); majPrix(); toutRedessiner(); }));
  $$(".vignettes button").forEach((b, i) => (b.onclick = () => afficherVue(i)));
  $(".fleches .prec").onclick = (e) => { e.stopPropagation(); afficherVue(vue - 1); };
  $(".fleches .suiv").onclick = (e) => { e.stopPropagation(); afficherVue(vue + 1); };
  // balayage tactile
  let x0 = null;
  $(".principale").addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  $(".principale").addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) afficherVue(vue + (dx < 0 ? 1 : -1)); x0 = null; });
  $(".principale").onclick = () => { $(".zoom").classList.add("ouvert"); montrer(diapos()[vue], zoomCv, zoomImg, 2400); };
  $(".zoom .fermer").onclick = () => $(".zoom").classList.remove("ouvert");

  // quantité
  const qi = $(".achat .qte input");
  $(".achat .qte .moins").onclick = () => (qi.value = Math.max(1, +qi.value - 1));
  $(".achat .qte .plus").onclick = () => (qi.value = Math.min(10, +qi.value + 1));

  const ajouterAuPanier = () => {
    ajouter(p.id, c.id, t.id, Math.max(1, Math.min(10, +qi.value || 1)));
    ouvrirTiroir();
  };
  $("#ajouter").onclick = ajouterAuPanier;
  $(".barre-mobile .btn").onclick = ajouterAuPanier;
  const io = new IntersectionObserver((e) => $(".barre-mobile").classList.toggle("visible", !e[0].isIntersecting));
  io.observe($("#ajouter"));

  const { min, max } = fourchetteLivraison();
  $("[data-livraison]").innerHTML = `Livraison offerte, estimée entre le <b>${fmtDate(min)}</b> et le <b>${fmtDate(max)}</b>.`;

  majPrix();
  toutRedessiner();
  addEventListener("resize", () => afficherVue(vue));
}

// ================= Page panier =================
function pagePanier() {
  const l = $("#lignes-panier");
  if (!l) return;
  htmlLignes(l);
  htmlUpsell($("#upsell-panier"));
  htmlTotaux($("#totaux-panier"));
  const vide = !lire().length;
  $(".recap").hidden = vide;
  const { min, max } = fourchetteLivraison();
  $("#livraison-panier").innerHTML = `Livraison offerte, estimée entre le <b>${fmtDate(min)}</b> et le <b>${fmtDate(max)}</b>.`;
  const t = totaux();
  $("#msg-promo").textContent = t.promo ? `Code appliqué : ${t.promo.libelle}` : "";
}
function initPromo() {
  const f = $("#form-promo");
  if (!f) return;
  f.onsubmit = (e) => {
    e.preventDefault();
    const code = $("input", f).value.trim().toUpperCase();
    if (REGLES.promo[code]) { localStorage.setItem("okdimi-code", code); toast("Code promo appliqué"); }
    else { localStorage.removeItem("okdimi-code"); $("#msg-promo").textContent = "Ce code n'est pas valide."; return; }
    pagePanier();
  };
}

// ================= Page paiement =================
function recapPaiement() {
  const el = $("#recap-lignes");
  if (!el) return;
  htmlLignes(el, { editable: false });
  htmlTotaux($("#recap-totaux"));
  const { min, max } = fourchetteLivraison();
  $("#date-livraison").textContent = `Livraison estimée entre le ${fmtDate(min)} et le ${fmtDate(max)}`;
}

function pagePaiement() {
  const f = $("#form-paiement");
  if (!f) return;
  if (!lire().length) { location.href = `${RACINE}panier.html`; return; }
  recapPaiement();
  // mémorise la saisie pour ne rien perdre en cas de retour arrière
  const memo = JSON.parse(sessionStorage.getItem("okdimi-client") || "{}");
  $$("input[name], select[name]", f).forEach((i) => {
    if (memo[i.name] && i.type !== "checkbox") i.value = memo[i.name];
    i.addEventListener("change", () => { const d = Object.fromEntries(new FormData(f)); delete d.cgv; sessionStorage.setItem("okdimi-client", JSON.stringify(d)); });
  });
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const btn = $("button[type=submit]", f);
    const msg = $("#msg-paiement");
    if (!REGLES.paiementApi) {
      msg.className = "alerte";
      msg.innerHTML = "<b>Paiement pas encore activé.</b> La boutique est en cours de configuration : aucune somme n'a été prélevée. Revenez très bientôt ou écrivez-nous à " + SOCIETE.email + ".";
      return;
    }
    btn.disabled = true; btn.textContent = "Redirection sécurisée…";
    try {
      const rep = await fetch(REGLES.paiementApi, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ panier: lire(), code: localStorage.getItem("okdimi-code"), client: Object.fromEntries(new FormData(f)) }),
      });
      const { url } = await rep.json();
      if (!url) throw new Error();
      location.href = url;
    } catch {
      btn.disabled = false; btn.textContent = "Payer en toute sécurité";
      msg.className = "alerte";
      msg.textContent = "Le service de paiement ne répond pas. Aucune somme n'a été prélevée. Réessayez dans un instant.";
    }
  };
}

function pageConfirmation() {
  if (document.body.dataset.page !== "confirmation") return;
  localStorage.removeItem(CLE);
  localStorage.removeItem("okdimi-code");
  majCompteur();
}

// ================= Cookies (consentement CNIL) =================
function cookies() {
  if (localStorage.getItem("okdimi-cookies")) return;
  const d = document.createElement("div");
  d.className = "cookies";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-label", "Gestion des cookies");
  d.innerHTML = `<b>Votre vie privée</b><p style="margin:.5em 0 0">Nous utilisons des cookies de mesure d'audience et publicitaires (Google) uniquement avec votre accord. Les cookies nécessaires au panier sont toujours actifs. <a href="${RACINE}cookies.html">En savoir plus</a></p>
  <div class="actions"><button class="btn clair" data-c="refus">Tout refuser</button><button class="btn" data-c="ok">Tout accepter</button></div>`;
  document.body.append(d);
  $$("button", d).forEach((b) => (b.onclick = () => {
    localStorage.setItem("okdimi-cookies", b.dataset.c);
    d.remove();
    if (b.dataset.c === "ok") window.dispatchEvent(new Event("okdimi-consentement"));
  }));
}

// ================= Initialisation =================
document.addEventListener("DOMContentLoaded", () => {
  majCompteur();
  $(".burger")?.addEventListener("click", (e) => {
    const n = $(".nav"); n.classList.toggle("ouvert");
    e.currentTarget.setAttribute("aria-expanded", n.classList.contains("ouvert"));
  });
  $$("[data-ouvrir-panier]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); ouvrirTiroir(); }));
  $(".voile")?.addEventListener("click", fermerTiroir);
  $(".tiroir .fermer")?.addEventListener("click", fermerTiroir);
  addEventListener("keydown", (e) => { if (e.key === "Escape") { fermerTiroir(); $(".zoom")?.classList.remove("ouvert"); } });
  initCartes();
  initFiltres();
  initSousRubriques();
  pageProduit();
  pagePanier();
  initPromo();
  pagePaiement();
  pageConfirmation();
  cookies();
  addEventListener("storage", rafraichirTout);
});
