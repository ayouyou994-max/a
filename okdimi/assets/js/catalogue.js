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
  marque: "L’Univers du Tapis",
  exploitant: "oKdimi",                 // nom commercial de la société
  raisonSociale: "[RAISON SOCIALE — ex. oKdimi SAS ou Nom Prénom EI]",
  formeJuridique: "[FORME JURIDIQUE — ex. Entreprise individuelle (micro-entreprise)]",
  capital: "[CAPITAL — supprimer la ligne si entreprise individuelle]",
  siret: "[SIRET 14 CHIFFRES]",
  rcs: "[RCS VILLE — ou « Dispensé d'immatriculation » si micro-entrepreneur non inscrit]",
  tva: "[N° TVA INTRACOMMUNAUTAIRE — ou « TVA non applicable, art. 293 B du CGI »]",
  adresse: "[ADRESSE POSTALE COMPLÈTE, CODE POSTAL, VILLE]",
  adresseRetours: "[ADRESSE DE RETOUR DES COLIS — en France de préférence]",
  email: "contact@luniversdutapis.fr",
  telephone: "[TÉLÉPHONE — ex. 01 23 45 67 89]",
  horaires: "du lundi au vendredi, 9 h – 18 h",
  directeurPublication: "[NOM DU DIRECTEUR DE LA PUBLICATION]",
  hebergeur: "GitHub, Inc. — 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis — www.github.com",
  mediateur: "[NOM DU MÉDIATEUR DE LA CONSOMMATION + SITE WEB — ex. CM2C, www.cm2c.net]",
  domaine: "https://www.luniversdutapis.fr",   // [À VÉRIFIER : nom de domaine à réserver]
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
  {
    id: "cocon",
    nom: "Cocon",
    accroche: "Tapis fausse fourrure ultra-douce",
    categorie: "chambre",
    pieces: ["Chambre", "Salon", "Chambre d'enfant"],
    style: "Fourrure",
    motif: "fur",
    description:
      "Une fausse fourrure dense et soyeuse, d'une douceur comparable à celle du lapin, sans aucune matière animale. Cocon transforme une descente de lit ou un coin lecture en véritable nid douillet.",
    points: [
      "Fausse fourrure effet lapin, 100 % sans origine animale",
      "Poils soyeux 35 mm, toucher velouté",
      "Dos antidérapant en daim synthétique",
      "Reflets lumineux selon l'angle",
    ],
    matiere: "Fausse fourrure polyester, dos suédine antidérapant",
    hauteur: 35,
    poidsM2: 1.2,
    entretien: "Secouer et brosser à la main. Lavage à la main à 30 °C avec une lessive douce, séchage à plat loin d'une source de chaleur. Ne pas repasser.",
    origine: "Fabriqué en Chine",
    couleurs: [
      { id: "neige", nom: "Blanc neige", hex: ["#f7f5f1", "#ebe6de", "#ffffff"] },
      { id: "perle", nom: "Gris perle", hex: ["#cfccc7", "#bab6b0", "#e2dfda"] },
      { id: "camel", nom: "Camel", hex: ["#c79a6b", "#b3855a", "#d9b48c"] },
    ],
    tailles: [
      { id: "80x150", l: 80, L: 150, cout: 13 },
      { id: "120x170", l: 120, L: 170, cout: 22 },
      { id: "160x230", l: 160, L: 230, cout: 37 },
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

// =====================================================================
// 4. Rubriques (comme RugVista : par pièce et par type de tapis)
// =====================================================================
export const PIECES = [
  { id: "salon", nom: "Salon", texte: "La pièce où l'on vit : un grand tapis structure l'espace, réchauffe le sol et réunit canapé et fauteuils." },
  { id: "chambre", nom: "Chambre", texte: "Le premier pas de la journée mérite de la douceur : poils longs, fourrure ou velours ras, au pied ou sous le lit." },
  { id: "salle-a-manger", nom: "Salle à manger", texte: "Des tapis plats et faciles à vivre, sur lesquels les chaises glissent et qui passent à la machine après un dîner animé." },
  { id: "entree-couloir", nom: "Entrée & couloir", texte: "Des formats longs et résistants pour habiller les passages et accueillir vos invités avec élégance." },
  { id: "chambre-enfant", nom: "Chambre d'enfant", texte: "Doux pour jouer au sol, lavables pour la vie de famille, ronds et colorés pour rêver." },
];

export const TYPES = [
  { id: "ras", nom: "Tapis ras", texte: "Velours ras dense et doux : faciles à entretenir, ils mettent en valeur motifs et reliefs." },
  { id: "poils-longs", nom: "Tapis à poils longs", texte: "Shaggy moelleux et enveloppant, pour un confort absolu sous les pieds." },
  { id: "fourrure", nom: "Tapis fausse fourrure", texte: "La douceur soyeuse de la fourrure, sans matière animale." },
  { id: "berbere", nom: "Tapis berbère", texte: "Losanges graphiques et franges : l'esprit artisanal de l'Atlas marocain." },
  { id: "lavable", nom: "Tapis lavables", texte: "Ils passent en machine : le choix serein des familles et des amis des animaux." },
  { id: "rond", nom: "Tapis ronds", texte: "Ils adoucissent les lignes d'une pièce, sous une table ronde ou dans un coin lecture." },
  { id: "couloir", nom: "Tapis de couloir", texte: "Formats longs pour couloirs, entrées et cuisines." },
  { id: "effet-jute", nom: "Tapis effet jute", texte: "L'aspect naturel d'un tissage en fibres, la facilité d'entretien en plus." },
];

// Rubriques, types et descriptions longues de chaque produit.
const COMPLEMENTS = {
  alveole: {
    rubriques: ["salon", "chambre"], types: ["ras"],
    longue: [
      "Le tapis Alvéole est né d'une idée simple : apporter du relief sans ajouter de motif. Ses hexagones, sculptés en creux dans un velours ras et serré, dessinent un nid d'abeille délicat qui change d'aspect au fil de la journée. Le matin, la lumière rasante révèle chaque alvéole ; le soir, sous une lampe, il prend une profondeur presque minérale.",
      "Côté confort, son velours de 10 mm est dense et doux sous le pied, sans être épais : les portes passent, les pieds de meubles restent stables et l'aspirateur glisse sans accrocher. Les fibres sont fixées sur une trame serrée : Alvéole ne bouloche pas et ne perd pas ses poils, même dans une pièce de passage.",
      "Son dos antidérapant le maintient en place sur parquet, stratifié ou carrelage. Pour une tenue parfaite sur les grands formats, ajoutez notre sous-tapis assorti.",
    ],
    deco: "En crème ou gris perle, il éclaire un salon aux tons naturels et se marie au bois clair, au lin et au rotin. Le terracotta réchauffe un intérieur blanc ou béton et répond aux céramiques et aux plantes vertes.",
  },
  atlas: {
    rubriques: ["salon", "chambre"], types: ["berbere", "poils-longs"],
    longue: [
      "Inspiré des tapis tissés par les tribus du Moyen Atlas, Atlas reprend le langage graphique des Beni Ouarain : un fond écru, des losanges tracés comme à main levée et de petits symboles disséminés. Chaque ligne est volontairement irrégulière, pour retrouver le charme d'une pièce faite main.",
      "Ses poils mi-longs de 20 mm offrent une épaisseur généreuse et chaleureuse. Le toucher rappelle la laine, avec un entretien bien plus simple et un prix accessible. Les franges nouées aux extrémités signent le style berbère.",
      "Le dos en coton renforcé assure une bonne tenue au sol et évite que le tapis se déforme avec le temps.",
    ],
    deco: "Atlas est la pièce maîtresse des intérieurs bohème, scandinaves et japandi. Associez-le à un canapé clair, à des coussins en laine bouclée et à du bois brut. Dans une chambre, il se glisse aux deux tiers sous le lit.",
  },
  nuage: {
    rubriques: ["chambre", "salon", "chambre-enfant"], types: ["poils-longs"],
    longue: [
      "Nuage porte bien son nom : ses poils longs de 40 mm, fins et soyeux, offrent une sensation d'enveloppement immédiate. C'est le tapis que l'on cherche du pied en sortant du lit, celui sur lequel on s'assoit volontiers pour lire ou jouer.",
      "Au-delà du confort, ses fibres denses jouent un vrai rôle d'isolant. Elles coupent le froid du carrelage et absorbent une partie des bruits de pas, un atout dans les appartements.",
      "Uni et lumineux, il s'accorde à toutes les décorations. Son dos antidérapant le maintient en place, même lorsque les enfants jouent dessus.",
    ],
    deco: "L'ivoire illumine une chambre et agrandit visuellement l'espace. Le taupe s'accorde aux bois foncés et au lin lavé. L'anthracite donne du caractère à un salon contemporain noir et blanc.",
  },
  dune: {
    rubriques: ["salon", "salle-a-manger", "chambre-enfant"], types: ["ras", "lavable"],
    longue: [
      "Dune s'inspire des paysages désertiques au coucher du soleil. Ses formes organiques superposées mêlent le sable, l'ocre et la terre cuite, les couleurs phares de la décoration 2026. Le motif, imprimé en haute définition dans la fibre, ne s'efface pas au lavage.",
      "Sa grande force : il passe en machine. Un café renversé, un goûter qui tombe ou une patte boueuse ne sont plus un drame. Sa faible épaisseur (7 mm) lui permet aussi de glisser sous les portes et de rester parfaitement à plat.",
      "Le dos en caoutchouc souple antidérapant protège vos sols et garantit une tenue impeccable, sans sous-tapis.",
    ],
    deco: "Désert réchauffe un intérieur blanc et bois. Ajoutez une touche de terracotta, du rotin et des plantes pour une ambiance méditerranéenne. Sauge apporte une note apaisante et naturelle, idéale dans un bureau ou une chambre.",
  },
  marbre: {
    rubriques: ["salon", "entree-couloir"], types: ["ras", "lavable"],
    longue: [
      "Marbre reproduit avec finesse les veines du marbre de Carrare et du Nero Marquina. Les nervures, fines ou plus marquées, traversent la surface comme dans une vraie plaque de pierre. Le résultat est graphique, élégant et résolument contemporain.",
      "Son velours ras au toucher satiné capte légèrement la lumière et adoucit l'effet minéral. Fin et souple, il se pose à plat dès le déballage. Il est aussi lavable en machine pour les petits formats.",
      "Un choix de caractère pour un salon épuré, un bureau ou une entrée qui doit faire bonne impression.",
    ],
    deco: "Blanc Carrare se marie au laiton, au velours et aux tables basses en verre. Nero Marquina crée un contraste spectaculaire dans un intérieur clair ou s'accorde à un mobilier noir pour une ambiance hôtel de luxe.",
  },
  lin: {
    rubriques: ["salle-a-manger", "entree-couloir", "salon"], types: ["effet-jute", "lavable"],
    longue: [
      "Lin a l'apparence d'un tissage naturel de jute et de lin, avec la praticité d'une fibre moderne. Sa trame plate et régulière, soulignée par une double bordure ton sur ton, apporte une élégance discrète, presque artisanale.",
      "Pensé pour la salle à manger, il est plat et ferme : les chaises glissent sans accrocher et les miettes partent d'un coup d'aspirateur. Contrairement à un vrai jute, il ne gratte pas et passe en machine.",
      "Sa matière résistante supporte les passages répétés. Il convient aussi parfaitement à une cuisine ouverte ou à une entrée.",
    ],
    deco: "Naturel s'accorde aux tables en chêne, aux chaises cannées et aux suspensions en osier. Galet, plus minéral, accompagne les intérieurs gris, blancs ou béton ciré.",
  },
  arche: {
    rubriques: ["chambre", "chambre-enfant", "salon"], types: ["ras", "rond"],
    longue: [
      "Arche joue avec une forme phare du design actuel : l'arche, déclinée en arcs concentriques aux tons poudrés. Sur un tapis rond, le motif crée un effet de profondeur douce et graphique.",
      "Son velours ras de 10 mm est agréable pour s'asseoir ou jouer au sol, et assez fin pour qu'un fauteuil ou une table d'appoint reste stable. Le dos antidérapant évite les glissades.",
      "Le format rond casse les lignes droites d'une pièce. Il délimite un coin lecture, habille le pied d'un lit ou se glisse sous une table ronde.",
    ],
    deco: "Rose poudré est parfait dans une chambre d'enfant ou une chambre parentale douce. Miel réchauffe un salon aux tons naturels et s'accorde au bois clair et au bouclé.",
  },
  "couloir-alveole": {
    rubriques: ["entree-couloir"], types: ["ras", "couloir", "lavable"],
    longue: [
      "Le relief nid d'abeille de notre best-seller Alvéole, décliné en format long. Les hexagones sculptés rythment la longueur d'un couloir et donnent du caractère à une entrée sans la surcharger.",
      "Pensé pour les zones de passage, son velours ras et serré résiste au piétinement et se nettoie facilement. Il passe en machine à 30 °C, un vrai plus devant un plan de travail ou une porte d'entrée.",
      "Son dos antidérapant le maintient bien en place, même dans un couloir très fréquenté.",
    ],
    deco: "Laissez 10 à 15 cm de sol visible de chaque côté pour un rendu harmonieux. En crème, il éclaire un couloir sombre ; en gris perle, il cache mieux les traces du quotidien.",
  },
  cocon: {
    rubriques: ["chambre", "chambre-enfant", "salon"], types: ["fourrure", "poils-longs"],
    longue: [
      "Cocon offre la douceur d'une fourrure de lapin, sans aucune matière animale. Ses poils de 35 mm, fins et serrés, ont un toucher velouté qui invite à marcher pieds nus. Selon l'angle, la lumière fait naître de légers reflets soyeux.",
      "Léger et souple, il se déplace facilement : au pied du lit, devant un fauteuil, sur une banquette ou même en plaid sur un banc d'entrée. Son dos en suédine antidérapante protège les sols et le maintient en place.",
      "Lavable à la main, il retrouve tout son gonflant après un simple brossage.",
    ],
    deco: "Blanc neige apporte une touche cocooning à une chambre blanche ou beige. Gris perle s'accorde aux intérieurs scandinaves. Camel réchauffe un salon en cuir et bois foncé.",
  },
};
for (const p of PRODUITS) Object.assign(p, COMPLEMENTS[p.id] || {});
