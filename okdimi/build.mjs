// Génère toutes les pages HTML, le sitemap et le flux Google Merchant Center.
// Usage : node build.mjs   (depuis le dossier okdimi/)
import { writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import {
  PRODUITS, ACCESSOIRE, REGLES, SOCIETE, CATEGORIES, PIECES, TYPES, prixVente, euro, libelleTaille, prixMin,
} from "./assets/js/catalogue.js";

const S = SOCIETE, R = REGLES;
const D = S.domaine;
const MAJ = "9 décembre 2026";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Les mentions [À COMPLÉTER] sont surlignées en jaune pour les repérer.
const hl = (s) => String(s).replace(/\[([^\]]+)\]/g, '<span class="a-completer">[$1]</span>');
const pageProduit = (p) => `tapis-${p.id}.html`;
// Photos réelles : déposer les fichiers dans images/produits/<produit>-<couleur>-<n>.jpg
// et images/rubriques/<rubrique>.jpg, puis relancer node build.mjs.
const lister = (d) => (existsSync(d) ? readdirSync(d).filter((x) => /\.(jpe?g|png|webp)$/i.test(x)).sort() : []);
const PHOTOS = { produits: {}, rubriques: {} };
for (const fic of lister("images/produits")) {
  const m = fic.match(/^(.+)-([a-z]+)-(\d+)\./);
  if (!m) continue;
  ((PHOTOS.produits[m[1]] ||= {})[m[2]] ||= []).push(`images/produits/${fic}`);
}
for (const fic of lister("images/rubriques")) PHOTOS.rubriques[fic.replace(/\.[^.]+$/, "")] = `images/rubriques/${fic}`;
writeFileSync("assets/js/photos.js", `// Généré par build.mjs — ne pas modifier à la main.\nexport const PHOTOS = ${JSON.stringify(PHOTOS, null, 1)};\n`);
const nomPiece = (id) => (PIECES.find((x) => x.id === id) || {}).nom || "";
// Fond d'une rubrique : la photo si elle existe, sinon une scène dessinée avec un tapis de la rubrique.
function fondRub(id, produit, couleur) {
  return PHOTOS.rubriques[id]
    ? `<img src="${PHOTOS.rubriques[id]}" alt="" loading="lazy">`
    : `<canvas aria-hidden="true"></canvas>`;
}
const SCENES = {
  salon: ["alveole", "creme"], chambre: ["nuage", "ivoire"], "salle-a-manger": ["lin", "naturel"],
  "entree-couloir": ["couloir-alveole", "creme"], "chambre-enfant": ["arche", "poudre"],
  ras: ["marbre", "carrare"], "poils-longs": ["nuage", "taupe"], fourrure: ["cocon", "neige"], berbere: ["atlas", "ecru"],
  lavable: ["dune", "desert"], rond: ["arche", "miel"], couloir: ["couloir-alveole", "perle"], "effet-jute": ["lin", "galet"],
};
const tuile = (id, nom, lien, sous = "") => {
  const [pr, co] = SCENES[id];
  return `<a class="rub" href="${lien}" data-rub="${pr}" data-couleur="${co}">${fondRub(id)}<span>${esc(nom)}${sous ? `<small>${sous}</small>` : ""}</span></a>`;
};
const retourTxt = R.retourGratuit ? "Retour gratuit" : "Frais de retour à la charge du client, sauf produit défectueux ou non conforme";

// ------------------------------------------------------------------ gabarit
function page({ fichier, titre, description, corps, pageId = "", jsonld = [], canon = true }) {
  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titre)}</title>
${fichier === "index.html" ? '<meta name="claude:search" content="Boutique en ligne de tapis modernes L’Univers du Tapis : accueil, collection, fiches produit avec choix de couleur et de taille, panier et paiement. Thème ivoire, noir et laiton, typographie serif élégante. Ressemble à une boutique e-commerce de décoration haut de gamme.">\n' : ""}<meta name="description" content="${esc(description)}">
${canon ? `<link rel="canonical" href="${D}/${fichier === "index.html" ? "" : fichier}">` : '<meta name="robots" content="noindex">'}
<meta property="og:site_name" content="L’Univers du Tapis">
<meta property="og:title" content="${esc(titre)}">
<meta property="og:description" content="${esc(description)}">
<meta name="theme-color" content="#faf7f2">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23b3603a'/%3E%3Ctext x='32' y='44' font-family='Georgia' font-style='italic' font-weight='700' font-size='30' fill='%23fff' text-anchor='middle'%3EUT%3C/text%3E%3C/svg%3E">
<link rel="preload" href="assets/fonts/playfair-display-latin-700-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/style.css">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}
<script type="module" src="assets/js/app.js"></script>
</head>
<body data-page="${pageId}">
<a class="sr" href="#contenu">Aller au contenu</a>
<div class="bandeau"><span>Livraison offerte en France</span><span>${R.retourJours} jours pour changer d'avis</span><span>Paiement 100 % sécurisé</span></div>
<header class="entete">
  <div class="wrap">
    <nav class="nav" aria-label="Navigation principale">
      ${PIECES.slice(0, 4).map((x) => `<a href="${x.id}.html">${x.nom}</a>`).join("")}
    </nav>
    <button class="burger" aria-label="Menu" aria-expanded="false">☰</button>
    <a class="logo" href="index.html" aria-label="L’Univers du Tapis, accueil">L’<em>Univers</em> du Tapis</a>
    <div class="outils">
      <a class="btn-panier" href="panier.html" data-ouvrir-panier aria-label="Ouvrir le panier">Panier <span class="compteur">0</span></a>
    </div>
  </div>
  <nav class="menu-types" aria-label="Types de tapis"><a href="collection.html"><b>Tous les tapis</b></a>${TYPES.map((x) => `<a href="tapis-${x.id}.html">${x.nom}</a>`).join("")}</nav>
</header>
<main id="contenu">
${corps}
</main>
<footer class="pied">
  <div class="wrap">
    <div class="colonnes">
      <div>
        <a class="logo" href="index.html">L’<em>Univers</em> du Tapis</a>
        <p>Des tapis modernes au dessin soigné, à prix juste, livrés chez vous gratuitement.</p>
        <p>${esc(S.email)}<br>${hl(esc(S.telephone))}<br>${esc(S.horaires)}</p>
      </div>
      <div><h4>Boutique</h4><ul>
        <li><a href="collection.html">Tous les tapis</a></li>
        ${PIECES.map((c) => `<li><a href="${c.id}.html">${c.nom}</a></li>`).join("")}
        <li><a href="guide-des-tailles.html">Guide des tailles</a></li>
      </ul></div>
      <div><h4>Aide</h4><ul>
        <li><a href="faq.html">Questions fréquentes</a></li>
        <li><a href="livraison.html">Livraison</a></li>
        <li><a href="retours.html">Retours et remboursements</a></li>
        <li><a href="contact.html">Nous contacter</a></li>
        <li><a href="a-propos.html">À propos</a></li>
      </ul></div>
      <div><h4>Informations légales</h4><ul>
        <li><a href="cgv.html">Conditions générales de vente</a></li>
        <li><a href="mentions-legales.html">Mentions légales</a></li>
        <li><a href="confidentialite.html">Politique de confidentialité</a></li>
        <li><a href="cookies.html">Cookies</a></li>
      </ul></div>
    </div>
    <div class="bas"><span>© 2026 ${esc(S.marque)} — une enseigne ${esc(S.exploitant)} · Tous les prix sont indiqués TTC, en euros.</span><span>Paiement sécurisé : Visa · Mastercard · CB · Apple Pay · Google Pay</span></div>
  </div>
</footer>
<div class="voile"></div>
<aside class="tiroir" aria-hidden="true" aria-label="Panier">
  <header><h2>Votre panier</h2><button class="fermer" aria-label="Fermer le panier">×</button></header>
  <div class="corps"><div class="corps-lignes"></div><div class="corps-upsell"></div></div>
  <footer>
    <div class="totaux"></div>
    <a class="btn plein" href="paiement.html" style="margin-top:16px">Commander</a>
    <a class="btn clair plein" href="panier.html" style="margin-top:8px">Voir le panier</a>
    <p class="note">Paiement sécurisé · Livraison offerte · ${R.retourJours} jours pour changer d'avis</p>
  </footer>
</aside>
</body>
</html>
`;
  writeFileSync(fichier, html);
}

const ORGA = {
  "@context": "https://schema.org", "@type": "Organization", name: S.marque, url: D, email: S.email,
};

// ------------------------------------------------------------------ cartes
function carte(p) {
  return `<div><a class="carte" href="${pageProduit(p)}" data-carte="${p.id}">
    <div class="vignette">${p.bestseller ? '<span class="badge">Meilleure vente</span>' : p.lavable ? '<span class="badge">Lavable</span>' : ""}<canvas role="img" aria-label="Tapis ${esc(p.nom)}"></canvas></div>
    <h3>${esc(p.nom)}</h3><p class="acc">${esc(p.accroche)}</p>
    <p class="prix">À partir de ${euro(prixMin(p))}</p>
    <div class="pastilles">${p.couleurs.map((c) => `<i style="background:${c.hex[0]}" title="${esc(c.nom)}"></i>`).join("")}</div>
  </a></div>`;
}

const GARANTIES = `<section class="garanties" aria-label="Nos engagements">
  <div><b>Livraison offerte</b><small>En France métropolitaine, avec suivi</small></div>
  <div><b>${R.retourJours} jours</b><small>pour changer d'avis</small></div>
  <div><b>Paiement sécurisé</b><small>Cartes bancaires, Apple Pay, Google Pay</small></div>
  <div><b>Service client</b><small>Réponse sous 24 h ouvrées</small></div>
</section>`;

// ------------------------------------------------------------------ accueil
page({
  fichier: "index.html", pageId: "accueil",
  titre: "L’Univers du Tapis — Tapis modernes pour salon et chambre | Livraison offerte",
  description: "Tapis modernes nid d'abeille, berbères, shaggy et lavables pour salon et chambre. Prix selon la taille, livraison offerte en France et 30 jours pour changer d'avis.",
  jsonld: [ORGA, { "@context": "https://schema.org", "@type": "WebSite", name: "L’Univers du Tapis", url: D }],
  corps: `
<section class="hero">
  <div class="hero-texte">
    <span class="sur-titre">Collection hiver 2026</span>
    <h1>Le tapis qui change<br><em>toute la pièce</em></h1>
    <p>Reliefs nid d'abeille, motifs berbères, douceur shaggy et modèles lavables : des tapis modernes dessinés pour durer, au prix juste.</p>
    <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:10px">
      <a class="btn" href="collection.html">Voir les tapis</a>
      <a class="btn clair" href="${pageProduit(PRODUITS[0])}">Le best-seller Alvéole</a>
    </div>
  </div>
  <div class="hero-visuel"><canvas id="hero-canvas" role="img" aria-label="Tapis Alvéole nid d'abeille en perspective"></canvas></div>
</section>
${GARANTIES}
<section class="section creme">
  <div class="wrap">
    <div class="entete-section"><div><span class="sur-titre">Les plus aimés</span><h2>Meilleures ventes</h2></div><a class="lien" href="collection.html">Tout voir</a></div>
    <div class="grille">${PRODUITS.filter((p) => p.bestseller).map(carte).join("")}</div>
  </div>
</section>
<section class="section creme">
  <div class="wrap">
    <div class="entete-section"><div><span class="sur-titre">Par pièce</span><h2>Un tapis pour chaque pièce</h2></div></div>
    <div class="rubriques">${PIECES.map((x) => tuile(x.id, x.nom, `${x.id}.html`, `${PRODUITS.filter((p) => p.rubriques.includes(x.id)).length} modèles`)).join("")}</div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="entete-section"><div><span class="sur-titre">Par type</span><h2>Trouvez votre texture</h2></div></div>
    <div class="rubriques types">${TYPES.map((x) => tuile(x.id, x.nom, `tapis-${x.id}.html`)).join("")}</div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="entete-section"><div><span class="sur-titre">Toute la collection</span><h2>Nouveautés</h2></div><a class="lien" href="collection.html">Tout voir</a></div>
    <div class="grille">${PRODUITS.filter((p) => !p.bestseller).map(carte).join("")}</div>
  </div>
</section>
<section class="section creme">
  <div class="wrap" style="max-width:860px;text-align:center">
    <span class="sur-titre">Choisir sa taille</span>
    <h2>Un tapis bien dimensionné agrandit la pièce</h2>
    <p>Au salon, les pieds avant du canapé doivent reposer sur le tapis. Dans une chambre, il dépasse d'au moins 50 cm de chaque côté du lit. Notre guide vous donne la bonne taille en une minute.</p>
    <a class="btn clair" href="guide-des-tailles.html">Lire le guide des tailles</a>
  </div>
</section>`,
});

// ------------------------------------------------------------------ collection
page({
  fichier: "collection.html", pageId: "collection",
  titre: "Tous nos tapis modernes — salon, chambre, couloir | L’Univers du Tapis",
  description: "Toute la collection L’Univers du Tapis : tapis nid d'abeille, berbères, shaggy, effet marbre, ronds et lavables. Livraison offerte.",
  jsonld: [ORGA],
  corps: `
<div class="wrap">
  <div class="ariane"><a href="index.html">Accueil</a> / Tous les tapis</div>
  <h1>Tous les tapis</h1>
  <p style="color:var(--doux);max-width:46em">Chaque modèle existe en plusieurs tailles : le prix s'adapte à la dimension choisie. Livraison offerte et ${R.retourJours} jours pour changer d'avis.</p>
  <div class="filtres" role="group" aria-label="Filtrer">
    <button data-filtre="tout" aria-pressed="true">Tous</button>
    ${CATEGORIES.map((c) => `<button data-filtre="${c.id}" aria-pressed="false">${c.nom}</button>`).join("")}
    <button data-filtre="lavable" aria-pressed="false">Lavables</button>
    <button data-filtre="rond" aria-pressed="false">Ronds</button>
  </div>
  <div class="grille" style="padding-bottom:90px">${PRODUITS.map(carte).join("")}</div>
</div>`,
});

// ------------------------------------------------------------------ pages produit
const LIVRAISON_SCHEMA = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "EUR" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "FR" },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: R.livraisonMinJours - 1, maxValue: R.livraisonMaxJours - 3, unitCode: "DAY" },
  },
};
const RETOUR_SCHEMA = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "FR",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: R.retourJours,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: R.retourGratuit ? "https://schema.org/FreeReturn" : "https://schema.org/ReturnShippingFees",
};

for (const p of PRODUITS) {
  const tDef = p.tailles[Math.min(1, p.tailles.length - 1)];
  const cDef = p.couleurs[0];
  const titreLong = `Tapis ${p.nom} — ${p.accroche}`;
  const variantes = p.couleurs.flatMap((c) => p.tailles.map((t) => ({ c, t })));
  const jsonProduit = {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    name: `Tapis ${p.nom} — ${p.accroche}`,
    description: p.description,
    brand: { "@type": "Brand", name: S.marque },
    productGroupID: p.id,
    variesBy: ["https://schema.org/color", "https://schema.org/size"],
    url: `${D}/${pageProduit(p)}`,
    hasVariant: variantes.map(({ c, t }) => ({
      "@type": "Product",
      sku: `${p.id}-${c.id}-${t.id}`,
      name: `Tapis ${p.nom} ${c.nom} ${libelleTaille(t)}`,
      color: c.nom,
      size: libelleTaille(t),
      material: p.matiere,
      offers: {
        "@type": "Offer",
        url: `${D}/${pageProduit(p)}?couleur=${c.id}&taille=${t.id}`,
        price: prixVente(t.cout).toFixed(2),
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        shippingDetails: LIVRAISON_SCHEMA,
        hasMerchantReturnPolicy: RETOUR_SCHEMA,
      },
    })),
  };
  const fil = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Accueil", item: `${D}/` },
    { "@type": "ListItem", position: 2, name: "Tapis", item: `${D}/collection.html` },
    { "@type": "ListItem", position: 3, name: `Tapis ${p.nom}` },
  ] };
  const autres = PRODUITS.filter((x) => x.id !== p.id).sort((a, b) => (a.categorie === p.categorie ? -1 : 1) - (b.categorie === p.categorie ? -1 : 1)).slice(0, 4);

  page({
    fichier: pageProduit(p), pageId: "produit",
    titre: `${titreLong} | L’Univers du Tapis`,
    description: `${p.accroche}. ${p.points.slice(0, 2).join(", ")}. De ${libelleTaille(p.tailles[0])} à ${libelleTaille(p.tailles.at(-1))}, à partir de ${euro(prixMin(p))}. Livraison offerte.`,
    jsonld: [jsonProduit, fil],
    corps: `
<div class="wrap" data-produit="${p.id}">
  <div class="ariane"><a href="index.html">Accueil</a> / <a href="${p.rubriques[0]}.html">${nomPiece(p.rubriques[0])}</a> / ${esc(p.nom)}</div>
  <div class="produit">
    <div>
      <div class="galerie">
        <div class="vignettes" role="tablist" aria-label="Vues du produit">
          ${Array.from({ length: 7 }, (_, i) => `<button aria-label="Vue ${i + 1}"><canvas width="168" height="168"></canvas><img class="galerie-img" alt="" hidden></button>`).join("")}
        </div>
        <div class="principale" role="img" aria-label="Tapis ${esc(p.nom)}">
          <canvas></canvas><img class="galerie-img" alt="Tapis ${esc(p.nom)}" hidden>
          <span class="legende-vue">Vue de dessus</span>
          <div class="fleches"><button class="prec" aria-label="Vue précédente">‹</button><button class="suiv" aria-label="Vue suivante">›</button></div>
        </div>
      </div>
    </div>
    <div class="infos">
      <span class="sur-titre">${p.types.map((x) => TYPES.find((y) => y.id === x).nom).join(" · ")}</span>
      <h1>Tapis ${esc(p.nom)}</h1>
      <p class="acc">${esc(p.accroche)}</p>
      <div class="prix-ligne"><span class="prix" data-prix>${euro(prixVente(tDef.cout))}</span><small>Livraison offerte</small></div>

      <div class="choix">
        <div class="choix-titre"><span>Couleur</span><b data-couleur-nom>${esc(cDef.nom)}</b></div>
        <div class="couleurs">${p.couleurs.map((c) => `<button data-id="${c.id}" aria-pressed="${c === cDef}" aria-label="${esc(c.nom)}" title="${esc(c.nom)}" style="background:linear-gradient(135deg,${c.hex[0]} 50%,${c.hex[1]} 50%)"></button>`).join("")}</div>
      </div>
      <div class="choix">
        <div class="choix-titre"><span>Taille</span><b data-taille-nom>${libelleTaille(tDef)}</b></div>
        <div class="tailles">${p.tailles.map((t) => `<button data-id="${t.id}" aria-pressed="${t === tDef}"><span>${libelleTaille(t)}</span><small>${euro(prixVente(t.cout))}</small></button>`).join("")}</div>
        <a class="lien-guide" href="guide-des-tailles.html">Quelle taille choisir ? Voir le guide</a>
      </div>

      <div class="dispo">En stock</div>
      <div class="achat">
        <div class="qte"><button class="moins" aria-label="Diminuer">−</button><input type="number" value="1" min="1" max="10" aria-label="Quantité"><button class="plus" aria-label="Augmenter">+</button></div>
        <button class="btn" id="ajouter">Ajouter au panier</button>
      </div>
      <div class="livraison-box" data-livraison>Livraison offerte en ${R.livraisonMinJours} à ${R.livraisonMaxJours} jours ouvrés.</div>
      <ul class="rassurance">
        <li>Livraison offerte avec suivi</li>
        <li>${R.retourJours} jours pour changer d'avis</li>
        <li>Paiement sécurisé</li>
        <li>Garantie légale 2 ans</li>
      </ul>
      <div class="paiements" aria-label="Moyens de paiement acceptés"><span>CB</span><span>VISA</span><span>MASTERCARD</span><span>APPLE PAY</span><span>GOOGLE PAY</span></div>

      <details class="acc-item" open><summary>Description</summary><div class="contenu">
        <div class="desc-longue">${(p.longue || [p.description]).map((x) => `<p>${esc(x)}</p>`).join("")}</div>
        <ul class="points">${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        ${p.deco ? `<p class="conseil"><b>Conseil déco.</b> ${esc(p.deco)}</p>` : ""}
      </div></details>
      <details class="acc-item"><summary>Caractéristiques</summary><div class="contenu">
        <table class="fiche">
          <tr><th>Dimensions</th><td data-dim>${libelleTaille(tDef)}</td></tr>
          <tr><th>Matière</th><td>${esc(p.matiere)}</td></tr>
          <tr><th>Hauteur des poils</th><td>${p.hauteur} mm</td></tr>
          <tr><th>Poids</th><td data-poids></td></tr>
          <tr><th>Style</th><td>${esc(p.style)}</td></tr>
          <tr><th>Pièces conseillées</th><td>${p.rubriques.map(nomPiece).join(", ")}</td></tr>
          <tr><th>Lavable en machine</th><td>${p.lavable ? "Oui (voir entretien)" : "Non"}</td></tr>
          <tr><th>Origine</th><td>${esc(p.origine)}</td></tr>
          <tr><th>Référence</th><td>OKD-${p.id.toUpperCase()}</td></tr>
        </table>
      </div></details>
      <details class="acc-item"><summary>Entretien</summary><div class="contenu"><p>${esc(p.entretien)}</p><p>À la réception, le tapis est livré roulé : laissez-le à plat 24 à 48 h pour qu'il retrouve sa forme. Un sous-tapis antidérapant prolonge sa durée de vie.</p></div></details>
      <details class="acc-item"><summary>Livraison et retours</summary><div class="contenu">
        <p>Livraison offerte en France métropolitaine en ${R.livraisonMinJours} à ${R.livraisonMaxJours} jours ouvrés, avec numéro de suivi envoyé par e-mail. Le tapis est livré roulé dans un emballage protecteur.</p>
        <p>Vous disposez de ${R.retourJours} jours après réception pour nous retourner le tapis, non utilisé et dans son emballage. ${retourTxt}. Remboursement sous 14 jours. <a href="retours.html">Tout savoir sur les retours</a>.</p>
      </div></details>
      <details class="acc-item"><summary>Questions fréquentes</summary><div class="contenu">
        <p><b>Le tapis arrive-t-il plié ?</b><br>Il arrive roulé. Les éventuelles marques disparaissent en 24 à 48 h à plat ; un léger coup de sèche-cheveux tiède accélère le processus.</p>
        <p><b>Les couleurs sont-elles fidèles ?</b><br>Elles peuvent légèrement varier selon votre écran et l'éclairage de la pièce. En cas de doute, vous avez ${R.retourJours} jours pour changer d'avis.</p>
        <p><b>Peut-il aller sur un sol chauffant ?</b><br>Oui, à condition de ne pas dépasser 27 °C en surface.</p>
        <p><a href="faq.html">Toutes les questions fréquentes</a></p>
      </div></details>
    </div>
  </div>

  <section style="padding:30px 0 70px">
    <h2>Avis clients</h2>
    <div class="avis-vide">Ce modèle n'a pas encore reçu d'avis. Après votre achat, vous recevrez une invitation pour partager votre expérience.</div>
  </section>
  <section style="padding-bottom:90px">
    <div class="entete-section"><h2>Vous aimerez aussi</h2></div>
    <div class="grille">${autres.map(carte).join("")}</div>
  </section>
</div>
<div class="barre-mobile"><b data-prix>${euro(prixVente(tDef.cout))}</b><button class="btn">Ajouter au panier</button></div>
<div class="zoom" role="dialog" aria-label="Zoom"><button class="fermer" aria-label="Fermer">×</button><canvas></canvas><img class="galerie-img" alt="" hidden style="width:min(94vw,94vh);height:auto"></div>`,
  });
}

// ------------------------------------------------------------------ rubriques
function pageRubrique({ fichier, id, nom, texte, produits, sous }) {
  const [pr, co] = SCENES[id];
  page({
    fichier, pageId: "rubrique",
    titre: `${nom} — tapis modernes | ${S.marque}`,
    description: `${texte} ${produits.length} modèles, livraison offerte et ${R.retourJours} jours pour changer d'avis.`,
    jsonld: [ORGA],
    corps: `
<section class="banniere" data-rub="${pr}" data-couleur="${co}">${fondRub(id)}
  <div class="wrap"><div class="ariane"><a href="index.html" style="color:inherit">Accueil</a> / ${esc(nom)}</div><h1>${esc(nom)}</h1><p>${esc(texte)}</p></div>
</section>
<div class="wrap">
  ${sous.length > 1 ? `<div class="sous-rub" role="group" aria-label="Affiner"><button data-type="tout" aria-pressed="true">Tout voir</button>${sous.map((x) => `<button data-type="${x.id}" aria-pressed="false">${esc(x.nom)}</button>`).join("")}</div>` : ""}
  <div class="grille" style="padding-bottom:90px">${produits.map(carte).join("")}</div>
</div>`,
  });
}
for (const x of PIECES) {
  const produits = PRODUITS.filter((p) => p.rubriques.includes(x.id));
  const sous = TYPES.filter((ty) => produits.some((p) => p.types.includes(ty.id)));
  pageRubrique({ fichier: `${x.id}.html`, ...x, produits, sous });
}
for (const x of TYPES) {
  const produits = PRODUITS.filter((p) => p.types.includes(x.id));
  const sous = PIECES.filter((pi) => produits.some((p) => p.rubriques.includes(pi.id)));
  pageRubrique({ fichier: `tapis-${x.id}.html`, ...x, produits, sous });
}

// ------------------------------------------------------------------ panier
page({
  fichier: "panier.html", pageId: "panier", canon: false,
  titre: "Votre panier | L’Univers du Tapis", description: "Votre panier L’Univers du Tapis.",
  corps: `
<div class="wrap">
  <div class="ariane"><a href="index.html">Accueil</a> / Panier</div>
  <h1>Votre panier</h1>
  <div class="page-panier">
    <div><div id="lignes-panier"></div><div id="upsell-panier"></div></div>
    <aside class="recap">
      <h3>Récapitulatif</h3>
      <div class="totaux" id="totaux-panier"></div>
      <form class="code-promo" id="form-promo"><label class="sr" for="code">Code promo</label><input type="text" id="code" placeholder="Code promo" autocomplete="off"><button class="btn clair" style="padding:12px 16px">OK</button></form>
      <p id="msg-promo" class="note" style="text-align:left;margin:0 0 10px"></p>
      <div class="livraison-box" id="livraison-panier"></div>
      <a class="btn plein" href="paiement.html">Passer la commande</a>
      <div class="securite">🔒 Paiement crypté et sécurisé</div>
      <ul class="rassurance" style="grid-template-columns:1fr">
        <li>${R.retourJours} jours pour changer d'avis</li>
        <li>Garantie légale de conformité 2 ans</li>
        <li>Service client : ${esc(S.email)}</li>
      </ul>
    </aside>
  </div>
</div>`,
});

// ------------------------------------------------------------------ paiement
page({
  fichier: "paiement.html", pageId: "paiement", canon: false,
  titre: "Paiement sécurisé | L’Univers du Tapis", description: "Finalisez votre commande L’Univers du Tapis.",
  corps: `
<div class="wrap">
  <div class="etapes" style="padding-top:30px"><a href="panier.html">Panier</a><i>—</i><b>Coordonnées et livraison</b><i>—</i><span>Paiement sécurisé</span></div>
  <div class="page-panier">
    <form id="form-paiement" novalidate>
      <fieldset>
        <legend>Vos coordonnées</legend>
        <div class="champs">
          <label class="champ large">E-mail (pour le suivi de commande)<input type="email" name="email" required autocomplete="email" placeholder=" "></label>
          <label class="champ">Prénom<input type="text" name="prenom" required autocomplete="given-name" placeholder=" "></label>
          <label class="champ">Nom<input type="text" name="nom" required autocomplete="family-name" placeholder=" "></label>
          <label class="champ large">Téléphone (pour le livreur)<input type="tel" name="tel" required autocomplete="tel" pattern="[0-9 +().-]{10,}" placeholder=" "></label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Adresse de livraison</legend>
        <div class="champs">
          <label class="champ large">Adresse<input type="text" name="adresse" required autocomplete="address-line1" placeholder=" "></label>
          <label class="champ large">Complément (bâtiment, étage, digicode)<input type="text" name="complement" autocomplete="address-line2" placeholder=" "></label>
          <label class="champ">Code postal<input type="text" name="cp" required autocomplete="postal-code" pattern="[0-9]{5}" inputmode="numeric" placeholder=" "></label>
          <label class="champ">Ville<input type="text" name="ville" required autocomplete="address-level2" placeholder=" "></label>
          <label class="champ large">Pays<select name="pays" autocomplete="country"><option value="FR">France métropolitaine</option></select></label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Mode de livraison</legend>
        <div class="option-livraison"><input type="radio" checked name="livraison" value="standard" aria-label="Livraison à domicile suivie"><div><b>Livraison à domicile suivie</b><br><small id="date-livraison"></small></div><span>Offerte</span></div>
      </fieldset>
      <fieldset>
        <legend>Paiement</legend>
        <p>Vous serez redirigé vers la page de paiement sécurisée de notre prestataire <b>Stripe</b> (certifié PCI-DSS niveau 1). Vos données bancaires ne transitent jamais par notre site et ne sont jamais conservées par L’Univers du Tapis. Authentification 3-D Secure de votre banque.</p>
        <div class="paiements"><span>CB</span><span>VISA</span><span>MASTERCARD</span><span>APPLE PAY</span><span>GOOGLE PAY</span></div>
        <label class="case"><input type="checkbox" name="cgv" required> <span>J'ai lu et j'accepte les <a href="cgv.html" target="_blank">conditions générales de vente</a> et la <a href="confidentialite.html" target="_blank">politique de confidentialité</a>.</span></label>
        <label class="case"><input type="checkbox" name="newsletter"> <span>Je souhaite recevoir les nouveautés et offres L’Univers du Tapis par e-mail (facultatif, désinscription en un clic).</span></label>
        <div id="msg-paiement" role="alert"></div>
        <button class="btn plein" type="submit" style="margin-top:10px">Payer en toute sécurité</button>
        <p class="note">En cliquant, vous passez une commande avec obligation de paiement. Vous disposez d'un droit de rétractation de 14 jours (porté à ${R.retourJours} jours par L’Univers du Tapis).</p>
      </fieldset>
    </form>
    <aside class="recap">
      <h3>Votre commande</h3>
      <div id="recap-lignes"></div>
      <div class="totaux" id="recap-totaux" style="margin-top:14px"></div>
      <div class="securite">🔒 Connexion chiffrée (HTTPS)</div>
      <ul class="rassurance" style="grid-template-columns:1fr">
        <li>Livraison offerte avec suivi</li>
        <li>${R.retourJours} jours pour changer d'avis</li>
        <li>Garantie légale 2 ans</li>
        <li>Une question ? ${esc(S.email)}</li>
      </ul>
    </aside>
  </div>
</div>`,
});

page({
  fichier: "confirmation.html", pageId: "confirmation", canon: false,
  titre: "Merci pour votre commande | L’Univers du Tapis", description: "Confirmation de commande.",
  corps: `<div class="texte-page" style="text-align:center;padding-top:80px">
  <span class="sur-titre">Commande confirmée</span>
  <h1>Merci pour votre commande</h1>
  <p>Un e-mail de confirmation vient de vous être envoyé. Vous recevrez votre numéro de suivi dès l'expédition de votre tapis.</p>
  <p>Livraison estimée sous ${R.livraisonMinJours} à ${R.livraisonMaxJours} jours ouvrés.</p>
  <p>Une question ? Écrivez-nous à <a href="mailto:${S.email}">${S.email}</a>.</p>
  <a class="btn clair" href="collection.html">Continuer mes achats</a>
</div>`,
});

// ------------------------------------------------------------------ pages d'information
function pageTexte(fichier, titre, description, contenu, jsonld = []) {
  page({ fichier, titre: `${titre} | L’Univers du Tapis`, description, jsonld,
    corps: `<div class="texte-page"><div class="ariane"><a href="index.html">Accueil</a> / ${titre}</div><h1>${titre}</h1><p class="maj">Dernière mise à jour : ${MAJ}</p>${contenu}</div>` });
}

const FAQ = [
  ["Livraison", [
    ["Combien coûte la livraison ?", `Elle est offerte pour toute commande livrée en France métropolitaine, sans minimum d'achat.`],
    ["Quel est le délai de livraison ?", `Comptez ${R.livraisonMinJours} à ${R.livraisonMaxJours} jours ouvrés entre votre commande et la livraison. La date estimée est affichée sur chaque fiche produit et avant le paiement.`],
    ["Comment suivre ma commande ?", `Dès l'expédition, vous recevez par e-mail un numéro de suivi et le lien pour suivre votre colis.`],
    ["Livrez-vous hors de France métropolitaine ?", `Pas pour le moment. Nous livrons uniquement la France métropolitaine (Corse incluse).`],
    ["Y a-t-il des frais de douane ?", `Non. Le prix affiché est le prix final TTC : vous n'aurez rien à payer à la livraison.`],
    ["Mon colis est endommagé, que faire ?", `Prenez une photo du colis et du tapis, et écrivez-nous dans les 48 h à ${S.email}. Nous vous renvoyons un tapis ou vous remboursons, sans frais.`],
  ]],
  ["Retours et remboursements", [
    ["Puis-je retourner un tapis ?", `Oui, vous disposez de ${R.retourJours} jours après réception pour changer d'avis, sans avoir à vous justifier. Le tapis doit être non utilisé, propre et dans son emballage d'origine.`],
    ["Qui paie le retour ?", R.retourGratuit ? "Le retour est gratuit : nous vous envoyons une étiquette prépayée." : `Les frais de retour sont à votre charge, sauf si le tapis est défectueux ou ne correspond pas à votre commande : dans ce cas, nous prenons tout en charge.`],
    ["Quand suis-je remboursé ?", `Au plus tard 14 jours après la réception de votre demande de rétractation, sur le moyen de paiement utilisé. Nous pouvons attendre d'avoir reçu le tapis (ou la preuve de son expédition) pour vous rembourser.`],
    ["Comment faire un retour ?", `Écrivez-nous à ${S.email} avec votre numéro de commande. Nous vous envoyons l'adresse de retour et la marche à suivre. Le détail est sur notre page <a href="retours.html">Retours</a>.`],
  ]],
  ["Produits", [
    ["Les tapis ont-ils une odeur à la réception ?", `Une légère odeur de neuf peut être présente : elle disparaît en quelques jours dans une pièce aérée.`],
    ["Le tapis arrive plié ou roulé ?", `Roulé. Laissez-le à plat 24 à 48 h : les marques disparaissent d'elles-mêmes.`],
    ["Les tapis sont-ils lavables ?", `Les modèles signalés « Lavable » passent en machine à 30 °C (selon la taille et la capacité de votre lave-linge). Les autres s'entretiennent à l'aspirateur et par détachage localisé.`],
    ["Les tapis glissent-ils ?", `La plupart de nos tapis ont un dos antidérapant. Pour une tenue parfaite et protéger votre sol, nous proposons un sous-tapis antidérapant assorti à chaque taille.`],
    ["Comment choisir la bonne taille ?", `Consultez notre <a href="guide-des-tailles.html">guide des tailles</a> : il indique la dimension idéale selon votre canapé, votre lit ou votre table.`],
    ["Les couleurs sont-elles fidèles aux photos ?", `Nous faisons tout pour qu'elles le soient, mais elles peuvent varier légèrement selon votre écran. Vous avez ${R.retourJours} jours pour changer d'avis.`],
  ]],
  ["Paiement et sécurité", [
    ["Quels moyens de paiement acceptez-vous ?", `Carte bancaire (CB, Visa, Mastercard), Apple Pay et Google Pay.`],
    ["Le paiement est-il sécurisé ?", `Oui. Le paiement est traité par Stripe, certifié PCI-DSS niveau 1, avec authentification 3-D Secure de votre banque. L’Univers du Tapis n'a jamais accès à vos données bancaires.`],
    ["Quand suis-je débité ?", `Au moment de la validation de votre commande.`],
    ["Puis-je obtenir une facture ?", `Oui, la facture est envoyée par e-mail avec la confirmation d'expédition. Vous pouvez aussi la demander à ${S.email}.`],
  ]],
];
pageTexte("faq.html", "Questions fréquentes", "Livraison, retours, entretien, tailles, paiement : toutes les réponses à vos questions sur les tapis L’Univers du Tapis.",
  FAQ.map(([t, qs]) => `<h2>${t}</h2>${qs.map(([q, r]) => `<details class="acc-item"><summary>${q}</summary><div class="contenu"><p>${r}</p></div></details>`).join("")}`).join("") +
  `<h2>Vous n'avez pas trouvé votre réponse ?</h2><p>Écrivez-nous à <a href="mailto:${S.email}">${S.email}</a> ou consultez la page <a href="contact.html">Contact</a>. Nous répondons sous 24 h ouvrées.</p>`,
  [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.flatMap(([, qs]) => qs.map(([q, r]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r.replace(/<[^>]+>/g, "") } }))) }]);

pageTexte("livraison.html", "Livraison", "Livraison offerte en France métropolitaine, délais, suivi de colis et réception de votre tapis L’Univers du Tapis.", `
<table><tr><th>Zone</th><th>Prix</th><th>Délai (commande → livraison)</th></tr>
<tr><td>France métropolitaine (Corse incluse)</td><td>Offerte</td><td>${R.livraisonMinJours} à ${R.livraisonMaxJours} jours ouvrés</td></tr></table>
<h2>Délais</h2>
<p>Le délai comprend la préparation de votre commande (1 à 3 jours ouvrés) et le transport. La date de livraison estimée est indiquée sur chaque fiche produit, dans le panier et avant le paiement. Nos tapis sont expédiés depuis l'entrepôt de notre partenaire de fabrication ; le délai affiché tient compte de ce trajet.</p>
<p>Conformément à l'article L216-1 du Code de la consommation, à défaut d'indication ou d'accord, nous livrons au plus tard 30 jours après la conclusion du contrat.</p>
<h2>Suivi</h2>
<p>Un e-mail avec le numéro de suivi vous est envoyé dès l'expédition. Le tapis est livré roulé, dans un emballage protecteur, à l'adresse indiquée lors de la commande.</p>
<h2>Frais de douane</h2>
<p>Aucun : le prix payé est le prix final TTC.</p>
<h2>À la réception</h2>
<p>Vérifiez l'état du colis en présence du livreur si possible. En cas de colis endommagé, prenez des photos et contactez-nous dans les 48 h à ${S.email} : nous vous envoyons un nouveau tapis ou vous remboursons, sans frais.</p>
<h2>Retard ou colis perdu</h2>
<p>Si votre tapis n'est pas livré à la date maximale indiquée, contactez-nous : nous enquêtons auprès du transporteur et, si le colis est perdu, nous vous renvoyons un tapis ou vous remboursons intégralement.</p>`);

pageTexte("retours.html", "Retours et remboursements", `${R.retourJours} jours pour changer d'avis. Procédure de retour, conditions et délais de remboursement L’Univers du Tapis.`, `
<p>Vous disposez de <b>${R.retourJours} jours à compter de la réception</b> de votre tapis pour changer d'avis, sans avoir à vous justifier. Ce délai va au-delà du délai légal de rétractation de 14 jours.</p>
<h2>Conditions</h2>
<ul><li>Le tapis n'a pas été utilisé, il est propre, sans odeur ni tache.</li><li>Il est retourné roulé, dans son emballage d'origine ou un emballage protecteur équivalent.</li><li>Les articles personnalisés ou découpés sur mesure ne peuvent pas être retournés (art. L221-28 du Code de la consommation).</li></ul>
<h2>Procédure</h2>
<ol><li>Écrivez-nous à <a href="mailto:${S.email}">${S.email}</a> en indiquant votre numéro de commande (vous pouvez aussi utiliser le formulaire de rétractation figurant dans nos <a href="cgv.html#retractation">CGV</a>).</li>
<li>Nous vous confirmons le retour sous 24 h ouvrées et vous communiquons l'adresse de retour : ${hl(esc(S.adresseRetours))}.</li>
<li>Expédiez le tapis dans les 14 jours suivant votre demande, avec un envoi suivi. Conservez la preuve de dépôt.</li></ol>
<h2>Frais de retour</h2>
<p>${retourTxt}.</p>
<h2>Remboursement</h2>
<p>Nous vous remboursons la totalité des sommes versées, frais de livraison initiaux compris, au plus tard 14 jours après réception de votre demande, sur le moyen de paiement utilisé. Nous pouvons différer le remboursement jusqu'à réception du tapis ou de la preuve de son expédition.</p>
<h2>Produit défectueux ou non conforme</h2>
<p>Si votre tapis présente un défaut ou ne correspond pas à votre commande, contactez-nous avec des photos : nous le remplaçons ou vous remboursons, frais de retour à notre charge. Vous bénéficiez de la garantie légale de conformité (2 ans) et de la garantie des vices cachés. Voir nos <a href="cgv.html">CGV</a>.</p>`);

pageTexte("guide-des-tailles.html", "Guide des tailles", "Quelle taille de tapis choisir pour votre salon, chambre, salle à manger ou couloir ? Notre guide simple et illustré.", `
<h2>Salon</h2>
<table><tr><th>Canapé</th><th>Taille conseillée</th></tr>
<tr><td>2 places (moins de 180 cm)</td><td>120 × 170 cm</td></tr>
<tr><td>3 places (180 à 230 cm)</td><td>160 × 230 cm</td></tr>
<tr><td>Canapé d'angle ou grand salon</td><td>200 × 290 cm</td></tr></table>
<p>Règle d'or : les pieds avant du canapé et des fauteuils reposent sur le tapis. Le tapis dépasse la table basse d'environ 30 cm de chaque côté.</p>
<h2>Chambre</h2>
<table><tr><th>Lit</th><th>Taille conseillée</th></tr>
<tr><td>Lit 90 ou 140 cm</td><td>120 × 170 cm (en travers) ou deux 80 × 150 cm de chaque côté</td></tr>
<tr><td>Lit 160 cm</td><td>160 × 230 cm (en travers, sous les deux tiers du lit)</td></tr>
<tr><td>Lit 180 cm et plus</td><td>200 × 290 cm</td></tr></table>
<p>Le tapis doit dépasser d'au moins 50 cm de chaque côté du lit, pour poser les pieds dessus au réveil.</p>
<h2>Salle à manger</h2>
<p>Ajoutez 60 à 70 cm de chaque côté de la table, pour que les chaises restent sur le tapis une fois reculées. Pour une table de 4 à 6 personnes : 160 × 230 cm ou 200 × 290 cm. Le modèle <a href="tapis-lin.html">Lin</a>, tissé à plat, est idéal.</p>
<h2>Couloir et entrée</h2>
<p>Laissez 10 à 15 cm de sol visible de chaque côté. Couloir de 90 à 110 cm : 60 × 200 cm. Couloir plus large : 80 × 250 ou 80 × 300 cm.</p>
<h2>Tapis rond</h2>
<p>Sous une table ronde : diamètre de la table + 120 cm. Dans un coin lecture ou une chambre d'enfant : Ø 120 ou 160 cm.</p>
<h2>Astuce</h2>
<p>Délimitez la surface au sol avec du ruban de masquage avant de commander : vous verrez immédiatement si la taille convient.</p>`);

pageTexte("contact.html", "Nous contacter", "Contactez le service client L’Univers du Tapis : e-mail, téléphone et horaires.", `
<p>Une question sur un tapis, une commande ou un retour ? Notre équipe vous répond sous 24 h ouvrées.</p>
<table>
<tr><th>E-mail</th><td><a href="mailto:${S.email}">${S.email}</a></td></tr>
<tr><th>Téléphone</th><td>${hl(esc(S.telephone))} (prix d'un appel local)</td></tr>
<tr><th>Horaires</th><td>${esc(S.horaires)}</td></tr>
<tr><th>Adresse postale</th><td>${hl(esc(S.raisonSociale))}<br>${hl(esc(S.adresse))}</td></tr>
</table>
<p>Pour un suivi de commande, pensez à indiquer votre numéro de commande. Pour un produit abîmé, joignez des photos du colis et du tapis.</p>
<p><a class="btn" href="mailto:${S.email}?subject=Question%20L’Univers du Tapis">Nous écrire</a></p>`);

pageTexte("a-propos.html", "À propos d'L’Univers du Tapis", "L’Univers du Tapis, des tapis modernes au dessin soigné, à prix juste.", `
<p>L’Univers du Tapis est une boutique française en ligne spécialisée dans les tapis modernes. Notre idée est simple : proposer des tapis au design actuel — reliefs nid d'abeille, motifs berbères, poils longs, modèles lavables — à un prix accessible, sans sacrifier le confort.</p>
<h2>Comment nous travaillons</h2>
<p>Nous sélectionnons chaque modèle chez des fabricants partenaires pour son toucher, sa tenue et son rapport qualité-prix. Nos tapis sont fabriqués en Chine et expédiés directement depuis l'entrepôt de nos partenaires, ce qui nous permet de garder des prix bas. En contrepartie, la livraison prend ${R.livraisonMinJours} à ${R.livraisonMaxJours} jours ouvrés : nous préférons vous l'annoncer clairement.</p>
<h2>Nos engagements</h2>
<ul><li>Des prix TTC clairs, sans frais cachés ni frais de douane.</li><li>La livraison offerte, avec suivi.</li><li>${R.retourJours} jours pour changer d'avis.</li><li>Un service client qui répond vraiment, sous 24 h ouvrées.</li></ul>
<h2>Qui sommes-nous ?</h2>
<p>${hl(esc(S.raisonSociale))} — ${hl(esc(S.adresse))} — SIRET ${hl(esc(S.siret))}.</p>`);

pageTexte("mentions-legales.html", "Mentions légales", "Mentions légales du site L’Univers du Tapis.", `
<h2>Éditeur du site</h2>
<p>${hl(esc(S.raisonSociale))}<br>${hl(esc(S.formeJuridique))}<br>Capital : ${hl(esc(S.capital))}<br>Siège : ${hl(esc(S.adresse))}<br>SIRET : ${hl(esc(S.siret))}<br>${hl(esc(S.rcs))}<br>TVA : ${hl(esc(S.tva))}<br>E-mail : ${S.email} · Téléphone : ${hl(esc(S.telephone))}</p>
<p>Directeur de la publication : ${hl(esc(S.directeurPublication))}</p>
<h2>Hébergement</h2>
<p>${esc(S.hebergeur)}</p>
<h2>Propriété intellectuelle</h2>
<p>L'ensemble des contenus du site (textes, visuels, logo, mise en page) est la propriété d'L’Univers du Tapis ou de ses partenaires. Toute reproduction sans autorisation écrite est interdite.</p>
<h2>Données personnelles et cookies</h2>
<p>Voir notre <a href="confidentialite.html">politique de confidentialité</a> et notre page <a href="cookies.html">cookies</a>.</p>
<h2>Médiation</h2>
<p>En cas de litige non résolu avec notre service client, vous pouvez recourir gratuitement au médiateur de la consommation : ${hl(esc(S.mediateur))}.</p>`);

pageTexte("cgv.html", "Conditions générales de vente", "Conditions générales de vente de la boutique en ligne L’Univers du Tapis.", `
<h2>Article 1 — Vendeur</h2>
<p>Les présentes conditions générales de vente (CGV) s'appliquent aux ventes conclues sur le site ${D.replace("https://", "")} entre ${hl(esc(S.raisonSociale))}, ${hl(esc(S.formeJuridique))}, dont le siège est situé ${hl(esc(S.adresse))}, SIRET ${hl(esc(S.siret))}, ${hl(esc(S.tva))} (ci-après « L’Univers du Tapis »), et toute personne physique agissant en qualité de consommateur (ci-après « le Client »). Contact : ${S.email} · ${hl(esc(S.telephone))}.</p>
<h2>Article 2 — Produits</h2>
<p>Les caractéristiques essentielles des produits (dimensions, matière, hauteur des poils, entretien) sont présentées sur chaque fiche produit. Les visuels sont aussi fidèles que possible ; de légères variations de teinte peuvent exister selon les écrans. Les produits sont proposés dans la limite des stocks disponibles.</p>
<h2>Article 3 — Prix</h2>
<p>Les prix sont indiqués en euros, toutes taxes comprises (TTC). La livraison en France métropolitaine est offerte. Le prix applicable est celui affiché au moment de la validation de la commande. Toute réduction de prix annoncée l'est par rapport au prix le plus bas pratiqué au cours des 30 jours précédents (art. L112-1-1 du Code de la consommation).</p>
<h2>Article 4 — Commande</h2>
<p>Le Client sélectionne les produits, la couleur et la taille, vérifie le récapitulatif de sa commande et son prix total, corrige d'éventuelles erreurs, puis confirme sa commande en cliquant sur le bouton « Payer en toute sécurité », qui vaut commande avec obligation de paiement. L’Univers du Tapis confirme la commande par e-mail. L’Univers du Tapis se réserve le droit de refuser une commande en cas de litige antérieur ou de suspicion de fraude.</p>
<h2>Article 5 — Paiement</h2>
<p>Le paiement s'effectue par carte bancaire (CB, Visa, Mastercard), Apple Pay ou Google Pay, via le prestataire sécurisé Stripe. Le compte du Client est débité à la validation de la commande. L’Univers du Tapis n'a jamais accès aux données bancaires du Client.</p>
<h2>Article 6 — Livraison</h2>
<p>Les produits sont livrés en France métropolitaine (Corse incluse) à l'adresse indiquée par le Client, dans un délai de ${R.livraisonMinJours} à ${R.livraisonMaxJours} jours ouvrés à compter de la commande. La date estimée est indiquée avant le paiement. En cas de dépassement de la date limite, le Client peut, après mise en demeure restée sans effet dans un délai raisonnable, résoudre le contrat (art. L216-6 du Code de la consommation). Le risque de perte ou d'endommagement est transféré au Client à la prise de possession physique des produits.</p>
<h2 id="retractation">Article 7 — Droit de rétractation</h2>
<p>Le Client dispose d'un délai de 14 jours à compter de la réception du produit pour exercer son droit de rétractation sans avoir à motiver sa décision (art. L221-18 du Code de la consommation). <b>L’Univers du Tapis prolonge ce délai à ${R.retourJours} jours.</b></p>
<p>Pour l'exercer, le Client notifie sa décision par une déclaration dénuée d'ambiguïté à ${S.email} ou par courrier, ou au moyen du formulaire ci-dessous. Il renvoie le produit au plus tard 14 jours après cette notification, à l'adresse : ${hl(esc(S.adresseRetours))}. ${R.retourGratuit ? "Les frais de retour sont pris en charge par L’Univers du Tapis." : "Les frais directs de renvoi sont à la charge du Client."}</p>
<p>L’Univers du Tapis rembourse la totalité des sommes versées, y compris les frais de livraison initiaux, au plus tard 14 jours à compter de la notification, par le même moyen de paiement. Le remboursement peut être différé jusqu'à la récupération du produit ou la preuve de son expédition. La responsabilité du Client peut être engagée en cas de dépréciation du produit résultant de manipulations autres que celles nécessaires pour établir sa nature, ses caractéristiques et son bon fonctionnement.</p>
<p><b>Formulaire de rétractation</b> (à compléter et renvoyer uniquement si vous souhaitez vous rétracter) :<br>
À l'attention de ${hl(esc(S.raisonSociale))}, ${hl(esc(S.adresse))}, ${S.email} :<br>
Je vous notifie par la présente ma rétractation du contrat portant sur la vente du bien ci-dessous :<br>
— Commandé le : … / Reçu le : …<br>— Numéro de commande : …<br>— Nom du consommateur : …<br>— Adresse du consommateur : …<br>— Signature (uniquement en cas de notification sur papier) : …<br>— Date : …</p>
<h2>Article 8 — Garanties légales</h2>
<p>Tous les produits bénéficient de la garantie légale de conformité (art. L217-3 et suivants du Code de la consommation) et de la garantie des vices cachés (art. 1641 et suivants du Code civil).</p>
<p>Le consommateur dispose d'un délai de deux ans à compter de la délivrance du bien pour obtenir la mise en œuvre de la garantie légale de conformité en cas d'apparition d'un défaut de conformité. Durant ce délai, il n'est tenu d'établir que l'existence du défaut de conformité et non la date d'apparition de celui-ci. La garantie légale de conformité emporte obligation pour le professionnel de fournir, le cas échéant, toutes les mises à jour nécessaires au maintien de la conformité du bien. Le consommateur peut obtenir la réparation ou le remplacement du bien, ou à défaut une réduction du prix ou la résolution du contrat. Le consommateur peut également, dans un délai de deux ans à compter de la découverte du défaut, mettre en œuvre la garantie des vices cachés et obtenir une réduction du prix ou le remboursement intégral contre restitution du bien. Le professionnel qui fait obstacle de mauvaise foi à la mise en œuvre de la garantie légale de conformité encourt une amende civile d'un montant maximal de 300 000 euros (art. L241-5 du Code de la consommation).</p>
<h2>Article 9 — Service client et réclamations</h2>
<p>Pour toute question ou réclamation : ${S.email} · ${hl(esc(S.telephone))} (${esc(S.horaires)}).</p>
<h2>Article 10 — Médiation</h2>
<p>Conformément à l'article L612-1 du Code de la consommation, le Client peut recourir gratuitement au médiateur de la consommation : ${hl(esc(S.mediateur))}, après une réclamation écrite préalable restée sans réponse satisfaisante auprès d'L’Univers du Tapis.</p>
<h2>Article 11 — Données personnelles</h2>
<p>Voir notre <a href="confidentialite.html">politique de confidentialité</a>.</p>
<h2>Article 12 — Droit applicable</h2>
<p>Les présentes CGV sont soumises au droit français. Le Client consommateur peut saisir la juridiction du lieu où il demeurait au moment de la conclusion du contrat ou de la survenance du fait dommageable.</p>`);

pageTexte("confidentialite.html", "Politique de confidentialité", "Comment L’Univers du Tapis collecte, utilise et protège vos données personnelles (RGPD).", `
<h2>Responsable du traitement</h2>
<p>${hl(esc(S.raisonSociale))}, ${hl(esc(S.adresse))}. Contact : ${S.email}.</p>
<h2>Données collectées et finalités</h2>
<table><tr><th>Finalité</th><th>Données</th><th>Base légale</th><th>Durée de conservation</th></tr>
<tr><td>Traiter et livrer votre commande, service client</td><td>Nom, prénom, e-mail, téléphone, adresse, contenu de la commande</td><td>Exécution du contrat</td><td>Durée de la relation commerciale + 3 ans</td></tr>
<tr><td>Facturation et comptabilité</td><td>Factures</td><td>Obligation légale</td><td>10 ans</td></tr>
<tr><td>Newsletter et offres</td><td>E-mail</td><td>Consentement</td><td>3 ans après le dernier contact</td></tr>
<tr><td>Mesure d'audience et publicité (Google)</td><td>Cookies, données de navigation</td><td>Consentement</td><td>13 mois maximum</td></tr></table>
<h2>Destinataires</h2>
<ul><li><b>Stripe</b> (paiement) — vos données bancaires sont traitées uniquement par Stripe.</li>
<li><b>Notre partenaire de fabrication et le transporteur</b> — nom, adresse et téléphone, uniquement pour expédier et livrer votre commande.</li>
<li><b>Google</b> (mesure d'audience, publicité), uniquement si vous l'avez accepté.</li></ul>
<h2>Transferts hors de l'Union européenne</h2>
<p>Pour expédier votre tapis, vos nom, adresse et téléphone sont transmis à notre partenaire de fabrication situé en Chine. Certains prestataires (Stripe, Google) peuvent traiter des données aux États-Unis. Ces transferts sont encadrés par les clauses contractuelles types de la Commission européenne ou par le cadre de protection des données UE–États-Unis.</p>
<h2>Vos droits</h2>
<p>Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité de vos données, ainsi que du droit de définir des directives sur leur sort après votre décès. Écrivez à ${S.email}. Vous pouvez introduire une réclamation auprès de la CNIL (www.cnil.fr).</p>
<h2>Sécurité</h2>
<p>Le site est servi en HTTPS. Nous ne conservons aucune donnée bancaire.</p>`);

pageTexte("cookies.html", "Cookies", "Utilisation des cookies sur le site L’Univers du Tapis et gestion de votre consentement.", `
<p>Un cookie est un petit fichier déposé sur votre appareil lors de la visite d'un site.</p>
<h2>Cookies et stockage strictement nécessaires</h2>
<p>Le contenu de votre panier, votre choix concernant les cookies et votre code promo sont conservés dans votre navigateur (stockage local). Ils sont indispensables au fonctionnement de la boutique et ne nécessitent pas votre consentement.</p>
<h2>Cookies soumis à votre consentement</h2>
<table><tr><th>Service</th><th>Finalité</th><th>Durée</th></tr>
<tr><td>Google Analytics</td><td>Mesure d'audience</td><td>13 mois</td></tr>
<tr><td>Google Ads</td><td>Mesure des conversions publicitaires</td><td>13 mois</td></tr></table>
<p>Ces cookies ne sont déposés qu'après avoir cliqué sur « Tout accepter ». Vous pouvez refuser aussi simplement qu'accepter.</p>
<h2>Modifier votre choix</h2>
<p><button class="btn clair" onclick="localStorage.removeItem('okdimi-cookies');location.reload()">Modifier mes préférences</button></p>`);

// ------------------------------------------------------------------ outil 4K (non indexé)
page({
  fichier: "visuels-4k.html", pageId: "outil", canon: false,
  titre: "Export des visuels 4K | L’Univers du Tapis", description: "Outil interne.",
  corps: `<div class="texte-page" style="max-width:1100px"><h1>Export des visuels 4K</h1>
<p>Outil interne : choisissez un produit, une couleur et une taille, puis téléchargez les 7 vues en PNG 3840 × 3840 px sur fond blanc.</p>
<p><select id="o-p">${PRODUITS.map((p) => `<option value="${p.id}">${esc(p.nom)}</option>`).join("")}</select> <select id="o-c"></select> <select id="o-t"></select> <button class="btn" id="o-go">Télécharger les 7 vues</button></p>
<div id="o-apercu" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px"></div></div>
<script type="module">
import { PRODUITS, libelleTaille } from "./assets/js/catalogue.js";
import { VUES, dessinerVue } from "./assets/js/visuels.js";
const sp = document.getElementById("o-p"), sc = document.getElementById("o-c"), st = document.getElementById("o-t");
const prod = () => PRODUITS.find((p) => p.id === sp.value);
function remplir() { const p = prod(); sc.innerHTML = p.couleurs.map((c) => '<option value="' + c.id + '">' + c.nom + "</option>").join(""); st.innerHTML = p.tailles.map((t) => '<option value="' + t.id + '">' + libelleTaille(t) + "</option>").join(""); apercu(); }
function sel() { const p = prod(); return [p, p.couleurs.find((c) => c.id === sc.value), p.tailles.find((t) => t.id === st.value)]; }
function apercu() { const [p, c, t] = sel(); const d = document.getElementById("o-apercu"); d.innerHTML = ""; VUES.forEach((v, i) => { const cv = document.createElement("canvas"); cv.width = cv.height = 500; cv.style.border = "1px solid #e6ddd0"; cv.title = v; dessinerVue(cv, p, c, t, i); d.append(cv); }); }
sp.onchange = remplir; sc.onchange = apercu; st.onchange = apercu;
document.getElementById("o-go").onclick = async () => { const [p, c, t] = sel(); for (let i = 0; i < 7; i++) { const cv = document.createElement("canvas"); cv.width = cv.height = 3840; dessinerVue(cv, p, c, t, i); const b = await new Promise((r) => cv.toBlob(r, "image/png")); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "okdimi-" + p.id + "-" + c.id + "-" + t.id + "-vue" + (i + 1) + ".png"; a.click(); await new Promise((r) => setTimeout(r, 400)); } };
remplir();
</script>`,
});

// ------------------------------------------------------------------ sitemap, robots, flux Merchant Center
const urls = ["", "collection.html", ...PIECES.map((x) => `${x.id}.html`), ...TYPES.map((x) => `tapis-${x.id}.html`), ...PRODUITS.map(pageProduit), "guide-des-tailles.html", "faq.html", "livraison.html", "retours.html", "contact.html", "a-propos.html", "cgv.html", "mentions-legales.html", "confidentialite.html", "cookies.html"];
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${D}/${u}</loc></url>`).join("\n")}\n</urlset>\n`);
writeFileSync("robots.txt", `User-agent: *\nDisallow: /panier.html\nDisallow: /paiement.html\nDisallow: /confirmation.html\nDisallow: /visuels-4k.html\nSitemap: ${D}/sitemap.xml\n`);

const x = (s) => esc(s);
const items = PRODUITS.flatMap((p) => p.couleurs.flatMap((c) => p.tailles.map((t) => `  <item>
    <g:id>${p.id}-${c.id}-${t.id}</g:id>
    <g:item_group_id>${p.id}</g:item_group_id>
    <title>${x(`Tapis ${p.nom} ${p.accroche.replace(/^Tapis /, "")} – ${c.nom} – ${libelleTaille(t)}`)}</title>
    <description>${x(`${p.description} ${p.points.join(". ")}. Matière : ${p.matiere}. Hauteur des poils : ${p.hauteur} mm.`)}</description>
    <link>${D}/${pageProduit(p)}?couleur=${c.id}&amp;taille=${t.id}</link>
    <g:image_link>${D}/images/${p.id}-${c.id}.jpg</g:image_link>
    <g:availability>in_stock</g:availability>
    <g:price>${prixVente(t.cout).toFixed(2)} EUR</g:price>
    <g:condition>new</g:condition>
    <g:brand>${x(S.marque)}</g:brand>
    <g:identifier_exists>no</g:identifier_exists>
    <g:mpn>OKD-${p.id}-${c.id}-${t.id}</g:mpn>
    <g:google_product_category>596</g:google_product_category>
    <g:product_type>Maison &gt; Tapis &gt; ${x(nomPiece(p.rubriques[0]))} &gt; ${x(TYPES.find((y) => y.id === p.types[0]).nom)}</g:product_type>
    <g:color>${x(c.nom)}</g:color>
    <g:size>${x(libelleTaille(t))}</g:size>
    <g:material>${x(p.matiere)}</g:material>
    <g:product_detail><g:attribute_name>Hauteur des poils</g:attribute_name><g:attribute_value>${p.hauteur} mm</g:attribute_value></g:product_detail>
    <g:shipping><g:country>FR</g:country><g:service>Standard</g:service><g:price>0.00 EUR</g:price><g:min_handling_time>1</g:min_handling_time><g:max_handling_time>3</g:max_handling_time><g:min_transit_time>${R.livraisonMinJours - 1}</g:min_transit_time><g:max_transit_time>${R.livraisonMaxJours - 3}</g:max_transit_time></g:shipping>
  </item>`)));
writeFileSync("flux-google.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n<channel>\n<title>L’Univers du Tapis</title>\n<link>${D}</link>\n<description>Tapis modernes L’Univers du Tapis</description>\n${items.join("\n")}\n</channel>\n</rss>\n`);

// Tableau de marges (pour toi, non publié)
const lignes = ["Produit;Taille;Coût fournisseur (€);Prix de vente TTC (€);Coefficient réel"];
for (const p of [...PRODUITS, { ...ACCESSOIRE, nom: ACCESSOIRE.nom }])
  for (const t of p.tailles) lignes.push(`${p.nom};${libelleTaille(t)};${t.cout.toFixed(2).replace(".", ",")};${prixVente(t.cout).toFixed(2).replace(".", ",")};${(prixVente(t.cout) / t.cout).toFixed(2).replace(".", ",")}`);
mkdirSync("../outils-okdimi", { recursive: true });
writeFileSync("../outils-okdimi/marges.csv", "﻿" + lignes.join("\n") + "\n");

console.log(`OK : ${urls.length} pages indexables, ${items.length} variantes dans flux-google.xml`);
