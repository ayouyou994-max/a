// =====================================================================
//  oKdimi — CATALOGUE ET RÉGLAGES DE LA BOUTIQUE
//  C'est le SEUL fichier à modifier pour changer produits, prix, délais.
//  Après modification : lancer `node build.mjs` dans le dossier okdimi/
//  pour régénérer les pages produits et le flux Google Merchant Center.
// =====================================================================

// ---------- 1. Informations légales de la société (À COMPLÉTER) ----------
// Tout ce qui est entre [crochets] DOIT être remplacé avant la mise en ligne
// et avant l'ouverture du compte Google Merchant Center : Google compare
// ces informations avec celles du compte (adresse, téléphone, nom).
export const SOCIETE = {
  marque: "oKdimi",
  raisonSociale: "[RAISON SOCIALE — ex. oKdimi SAS ou Nom Prénom EI]",
  formeJuridique: "[FORME JURIDIQUE — ex. Entreprise individuelle (micro-entreprise)]",
  capital: "[CAPITAL — supprimer la ligne si entreprise individuelle]",
  siret: "[SIRET 14 CHIFFRES]",
  rcs: "[RCS VILLE — ou « Dispensé d'immatriculation » si micro-entrepreneur non inscrit]",
  tva: "[N° TVA INTRACOMMUNAUTAIRE — ou « TVA non applicable, art. 293 B du CGI »]",
  adresse: "[ADRESSE POSTALE COMPLÈTE, CODE POSTAL, VILLE]",
  adresseRetours: "[ADRESSE DE RETOUR DES COLIS — en France de préférence]",
  email: "contact@okdimi.fr",
  telephone: "[TÉLÉPHONE — ex. 01 23 45 67 89]",
  horaires: "du lundi au vendredi, 9 h – 18 h",
  directeurPublication: "[NOM DU DIRECTEUR DE LA PUBLICATION]",
  hebergeur: "GitHub, Inc. — 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis — www.github.com",
  mediateur: "[NOM DU MÉDIATEUR DE LA CONSOMMATION + SITE WEB — ex. CM2C, www.cm2c.net]",
  domaine: "https://www.okdimi.fr",
};

// ---------- 2. Règles commerciales ----------
export const REGLES = {
  devise: "EUR",
  // Coefficient appliqué au coût fournisseur (produit + livraison AliExpress).
  // 2,8 = milieu de ta fourchette x2,5 – x3.
  coefficient: 2.8,
  // Délais réels annoncés au client (en jours ouvrés, préparation incluse).
  // ⚠️ Google Merchant Center vérifie que ces délais sont identiques
  // sur le site et dans le compte Merchant Center.
  livraisonMinJours: 7,
  livraisonMaxJours: 14,
  livraisonOfferteDes: 0,       // 0 = livraison toujours offerte
  retourJours: 30,              // délai légal = 14 j ; 30 j rassure davantage
  retourGratuit: false,         // true si tu prends en charge le retour
  // Adresse de la fonction de paiement Stripe (voir paiement/worker.js).
  // Vide = paiement désactivé : la page paiement l'indique honnêtement.
  paiementApi: "",
  promo: {                 // codes promo réels (ne jamais en inventer sur le site)
    BIENVENUE10: { type: "pourcent", valeur: 10, libelle: "−10 % sur la première commande" },
  },
};

// Arrondi psychologique : prix se terminant par 4,90 ou 9,90, toujours ≥ coût × coefficient.
export function prixVente(cout, coef = REGLES.coefficient) {
  const brut = cout * coef;
  const dizaine = Math.floor(brut / 10) * 10;
  for (const fin of [4.9, 9.9, 14.9]) {
    if (dizaine + fin >= brut) return Math.round((dizaine + fin) * 100) / 100;
  }
  return Math.round((dizaine + 19.9) * 100) / 100;
}

export const euro = (n) =>
  n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

// ---------- 3. Produits ----------
// cout = prix AliExpress TTC livraison incluse, en euros, pour chaque taille.
// ⚠️ Les coûts ci-dessous sont des ESTIMATIONS du marché (déc. 2026).
// Remplace-les par les prix exacts relevés sur l'annonce AliExpress choisie
// (vendeur noté ≥ 4,5, ≥ 500 ventes, livraison France ≤ 14 jours ouvrés),
// et colle le lien dans `fournisseur`.
export const PRODUITS = [
  {
    id: "alveole",
    nom: "Alvéole",
    accroche: "Tapis en relief nid d'abeille",
    categorie: "salon",
    pieces: ["Salon", "Chambre", "Bureau"],
    style: "Géométrique",
    motif: "honeycomb",
    bestseller: true,
    description:
      "Un relief alvéolé sculpté dans un velours ras et dense. Les hexagones captent la lumière différemment selon l'heure, ce qui donne du volume à la pièce sans charger la décoration. Le dos antidérapant le maintient en place sur parquet comme sur carrelage.",
    points: [
      "Relief 3D nid d'abeille sculpté",
      "Velours ras 10 mm, doux sous le pied",
      "Dos antidérapant intégré",
      "Ne perd pas ses fibres",
    ],
    matiere: "100 % polyester (velours ras)",
    hauteur: 10,
    poidsM2: 1.6,
    entretien: "Aspirer sans brosse rotative. Taches : tamponner à l'eau tiède savonneuse. Lavable en machine à 30 °C (programme délicat) jusqu'au format 120 × 170 cm.",
    origine: "Fabriqué en Chine",
    couleurs: [
      { id: "creme", nom: "Crème", hex: ["#efe8dc", "#e2d8c6", "#d3c6b0"] },
      { id: "perle", nom: "Gris perle", hex: ["#d9d7d2", "#c6c3bc", "#aeaaa2"] },
      { id: "terracotta", nom: "Terracotta", hex: ["#c47a5a", "#b06647", "#97543a"] },
    ],
    tailles: [
      { id: "80x150", l: 80, L: 150, cout: 14 },
      { id: "120x170", l: 120, L: 170, cout: 23 },
      { id: "160x230", l: 160, L: 230, cout: 38 },
      { id: "200x290", l: 200, L: 290, cout: 61 },
    ],
    fournisseur: "[LIEN ANNONCE ALIEXPRESS]",
  },
  {
    id: "atlas",
    nom: "Atlas",
    accroche: "Tapis berbère style Beni Ouarain",
    categorie: "salon",
    pieces: ["Salon", "Chambre"],
    style: "Berbère",
    motif: "berber",
    bestseller: true,
    description:
      "L'esprit des tapis berbères de l'Atlas : un fond écru, des losanges tracés à main levée et de fines franges nouées. Ses poils mi-longs apportent chaleur et douceur, tandis que son motif graphique s'accorde aux intérieurs contemporains comme aux styles bohème et japandi.",
    points: [
      "Motif losanges inspiré de l'artisanat berbère",
      "Poils mi-longs 20 mm, très moelleux",
      "Finition à franges",
      "Dos coton renforcé",
    ],
    matiere: "Polyester effet laine, dos coton",
    hauteur: 20,
    poidsM2: 2.1,
    entretien: "Aspirer dans le sens du poil sans brosse rotative. Secouer régulièrement. Nettoyage à sec ou détachage localisé.",
    origine: "Fabriqué en Chine",
    couleurs: [
      { id: "ecru", nom: "Écru & noir", hex: ["#f2ece1", "#2b2724", "#e6ddcd"] },
      { id: "sable", nom: "Sable & brun", hex: ["#e8dccb", "#6b4b37", "#dbcbb4"] },
    ],
    tailles: [
      { id: "80x150", l: 80, L: 150, cout: 17 },
      { id: "120x170", l: 120, L: 170, cout: 27 },
      { id: "160x230", l: 160, L: 230, cout: 44 },
      { id: "200x290", l: 200, L: 290, cout: 69 },
    ],
    fournisseur: "[LIEN ANNONCE ALIEXPRESS]",
  },
  {
    id: "nuage",
    nom: "Nuage",
    accroche: "Tapis shaggy ultra-doux uni",
    categorie: "chambre",
    pieces: ["Chambre", "Salon", "Chambre d'enfant"],
    style: "Uni",
    motif: "shaggy",
    bestseller: true,
    description:
      "Des poils longs et soyeux qui enveloppent les pieds dès le saut du lit. Nuage apporte une sensation de cocon et une isolation phonique appréciable. Sa teinte unie se fond dans toutes les décorations.",
    points: [
      "Poils longs 40 mm, effet soyeux",
      "Isolation thermique et phonique",
      "Coloris unis lumineux",
      "Dos antidérapant",
    ],
    matiere: "100 % polyester micro-fibre",
    hauteur: 40,
    poidsM2: 2.4,
    entretien: "Aspirer sans brosse, puissance réduite. Brosser à la main pour redonner du gonflant. Détachage localisé uniquement.",
    origine: "Fabriqué en Chine",
    couleurs: [
      { id: "ivoire", nom: "Ivoire", hex: ["#f4f0e8", "#e9e2d5", "#ffffff"] },
      { id: "taupe", nom: "Taupe", hex: ["#a39586", "#8f8072", "#b8ab9d"] },
      { id: "anthracite", nom: "Anthracite", hex: ["#4a4a4c", "#3a3a3c", "#5d5d60"] },
    ],
    tailles: [
      { id: "80x150", l: 80, L: 150, cout: 12 },
      { id: "120x170", l: 120, L: 170, cout: 20 },
      { id: "160x230", l: 160, L: 230, cout: 34 },
      { id: "200x290", l: 200, L: 290, cout: 55 },
    ],
    fournisseur: "[LIEN ANNONCE ALIEXPRESS]",
  },
  {
    id: "dune",
    nom: "Dune",
    accroche: "Tapis abstrait lavable, tons terre",
    categorie: "salon",
    pieces: ["Salon", "Salle à manger", "Bureau"],
    style: "Abstrait",
    motif: "dune",
    bestseller: true,
    lavable: true,
    description:
      "Des courbes douces aux couleurs du désert — sable, ocre et terre cuite — pour une ambiance chaleureuse et apaisante. Dune est lavable en machine : un café renversé n'est plus un drame. Sa faible épaisseur permet de passer sous les portes.",
    points: [
      "Lavable en machine à 30 °C",
      "Motif abstrait tons terre, tendance 2026",
      "Fin (7 mm) : passe sous les portes",
      "Dos antidérapant en caoutchouc doux",
    ],
    matiere: "Polyester velours imprimé, dos caoutchouc",
    hauteur: 7,
    poidsM2: 1.3,
    entretien: "Lavable en machine à 30 °C, programme délicat, essorage 600 tours max. jusqu'au 160 × 230 cm (selon capacité du tambour). Séchage à plat.",
    origine: "Fabriqué en Chine",
    couleurs: [
      { id: "desert", nom: "Désert", hex: ["#ead9c2", "#c98d5e", "#8e5a3c", "#d9b896"] },
      { id: "sauge", nom: "Sauge", hex: ["#e6e4d8", "#9aa58c", "#5f6b58", "#c9ccb8"] },
    ],
    tailles: [
      { id: "80x150", l: 80, L: 150, cout: 13 },
      { id: "120x170", l: 120, L: 170, cout: 21 },
      { id: "160x230", l: 160, L: 230, cout: 35 },
      { id: "200x290", l: 200, L: 290, cout: 57 },
    ],
    fournisseur: "[LIEN ANNONCE ALIEXPRESS]",
  },
  {
    id: "marbre",
    nom: "Marbre",
    accroche: "Tapis moderne effet marbre",
    categorie: "salon",
    pieces: ["Salon", "Bureau", "Entrée"],
    style: "Moderne",
    motif: "marble",
    lavable: true,
    description:
      "Les veines fines et irrégulières du marbre de Carrare, reproduites sur un velours ras au toucher satiné. Un tapis graphique qui apporte une touche luxueuse et minérale aux intérieurs épurés.",
    points: [
      "Veinage marbre haute définition",
      "Velours ras satiné",
      "Lavable en machine à 30 °C",
      "Dos antidérapant",
    ],
    matiere: "Polyester velours imprimé, dos antidérapant",
    hauteur: 8,
    poidsM2: 1.4,
    entretien: "Lavable en machine à 30 °C, programme délicat, jusqu'au 120 × 170 cm. Au-delà : détachage localisé à l'eau savonneuse.",
    origine: "Fabriqué en Chine",
    couleurs: [
      { id: "carrare", nom: "Blanc Carrare", hex: ["#f3f2ef", "#8d8b86", "#c9c6bf"] },
      { id: "nero", nom: "Nero Marquina", hex: ["#232324", "#e8e6e1", "#4a4a4b"] },
    ],
    tailles: [
      { id: "80x150", l: 80, L: 150, cout: 13 },
      { id: "120x170", l: 120, L: 170, cout: 21 },
      { id: "160x230", l: 160, L: 230, cout: 35 },
      { id: "200x290", l: 200, L: 290, cout: 57 },
    ],
    fournisseur: "[LIEN ANNONCE ALIEXPRESS]",
  },
  {
    id: "lin",
    nom: "Lin",
    accroche: "Tapis tissé plat lavable, effet naturel",
    categorie: "salle-a-manger",
    pieces: ["Salle à manger", "Cuisine", "Salon"],
    style: "Naturel",
    motif: "flatweave",
    lavable: true,
    description:
      "L'aspect naturel d'un tissage jute et lin, avec la facilité d'entretien d'une fibre moderne. Plat et résistant, Lin est idéal sous une table de salle à manger : les chaises glissent sans accrocher et il passe en machine.",
    points: [
      "Tissage plat effet jute naturel",
      "Idéal sous une table : les chaises glissent",
      "Lavable en machine",
      "Bordure ton sur ton",
    ],
    matiere: "Polyester et coton tissés à plat",
    hauteur: 5,
    poidsM2: 1.1,
    entretien: "Lavable en machine à 30 °C, programme délicat. Séchage à plat. Repassage déconseillé.",
    origine: "Fabriqué en Chine",
    couleurs: [
      { id: "naturel", nom: "Naturel", hex: ["#d8c7a8", "#c4b08c", "#e6d8be"] },
      { id: "galet", nom: "Galet", hex: ["#c9c5bc", "#aaa59a", "#dedad2"] },
    ],
    tailles: [
      { id: "80x150", l: 80, L: 150, cout: 11 },
      { id: "120x170", l: 120, L: 170, cout: 18 },
      { id: "160x230", l: 160, L: 230, cout: 30 },
      { id: "200x290", l: 200, L: 290, cout: 49 },
    ],
    fournisseur: "[LIEN ANNONCE ALIEXPRESS]",
  },
  {
    id: "arche",
    nom: "Arche",
    accroche: "Tapis rond motif arches",
    categorie: "chambre",
    pieces: ["Chambre", "Chambre d'enfant", "Salon"],
    style: "Rond",
    motif: "arches",
    rond: true,
    description:
      "Un tapis rond aux arches concentriques, doux et graphique. Parfait au pied d'un lit, sous une table basse ronde ou dans un coin lecture. Ses tons poudrés réchauffent une chambre en un instant.",
    points: [
      "Format rond, motif arches en relief",
      "Velours ras 10 mm",
      "Dos antidérapant",
      "Couleurs douces et poudrées",
    ],
    matiere: "100 % polyester velours, dos antidérapant",
    hauteur: 10,
    poidsM2: 1.5,
    entretien: "Aspirer sans brosse rotative. Lavable en machine à 30 °C pour le Ø 120 cm. Détachage localisé pour les autres tailles.",
    origine: "Fabriqué en Chine",
    couleurs: [
      { id: "poudre", nom: "Rose poudré", hex: ["#f1e4dc", "#d9a99a", "#c08372", "#e8cfc4"] },
      { id: "miel", nom: "Miel", hex: ["#f2e8d6", "#d6a85f", "#a8743a", "#e6d0a8"] },
    ],
    tailles: [
      { id: "d120", l: 120, L: 120, cout: 16, rond: true },
      { id: "d160", l: 160, L: 160, cout: 27, rond: true },
      { id: "d200", l: 200, L: 200, cout: 42, rond: true },
    ],
    fournisseur: "[LIEN ANNONCE ALIEXPRESS]",
  },
  {
    id: "couloir-alveole",
    nom: "Alvéole Couloir",
    accroche: "Tapis de couloir nid d'abeille",
    categorie: "couloir",
    pieces: ["Couloir", "Entrée", "Cuisine"],
    style: "Géométrique",
    motif: "honeycomb",
    description:
      "Le relief nid d'abeille de notre best-seller Alvéole, en format long pour habiller un couloir, une entrée ou le devant d'un plan de travail. Dos antidérapant pour une tenue parfaite dans les zones de passage.",
    points: [
      "Format couloir, relief nid d'abeille",
      "Résistant au passage",
      "Dos antidérapant",
      "Lavable en machine à 30 °C",
    ],
    matiere: "100 % polyester (velours ras)",
    hauteur: 10,
    poidsM2: 1.6,
    entretien: "Lavable en machine à 30 °C, programme délicat. Séchage à plat.",
    origine: "Fabriqué en Chine",
    couleurs: [
      { id: "creme", nom: "Crème", hex: ["#efe8dc", "#e2d8c6", "#d3c6b0"] },
      { id: "perle", nom: "Gris perle", hex: ["#d9d7d2", "#c6c3bc", "#aeaaa2"] },
    ],
    tailles: [
      { id: "60x200", l: 60, L: 200, cout: 15 },
      { id: "80x250", l: 80, L: 250, cout: 22 },
      { id: "80x300", l: 80, L: 300, cout: 27 },
    ],
    fournisseur: "[LIEN ANNONCE ALIEXPRESS]",
  },
];

// Accessoire proposé dans le panier (très forte marge, réduit les retours).
export const ACCESSOIRE = {
  id: "sous-tapis",
  nom: "Sous-tapis antidérapant",
  accroche: "Maintient le tapis, protège le sol",
  tailles: [
    { id: "80x150", l: 80, L: 150, cout: 4 },
    { id: "120x170", l: 120, L: 170, cout: 6 },
    { id: "160x230", l: 160, L: 230, cout: 9 },
    { id: "200x290", l: 200, L: 290, cout: 14 },
  ],
};

export const CATEGORIES = [
  { id: "salon", nom: "Salon" },
  { id: "chambre", nom: "Chambre" },
  { id: "salle-a-manger", nom: "Salle à manger" },
  { id: "couloir", nom: "Couloir & entrée" },
];

// ---------- Utilitaires ----------
export const trouverProduit = (id) => PRODUITS.find((p) => p.id === id);

export function libelleTaille(t) {
  return t.rond ? `Ø ${t.l} cm` : `${t.l} × ${t.L} cm`;
}

export function prixMin(p) {
  return Math.min(...p.tailles.map((t) => prixVente(t.cout)));
}

// Sous-tapis : on choisit la taille la plus proche du tapis.
export function sousTapisPour(tailleId) {
  return ACCESSOIRE.tailles.find((t) => t.id === tailleId) || null;
}
