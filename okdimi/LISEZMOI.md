# oKdimi — boutique de tapis modernes

Site statique (HTML, CSS, JavaScript) : rapide, sans abonnement, hébergeable partout.

## Ce que contient le site

| Page | Rôle |
|---|---|
| `index.html` | Accueil : meilleures ventes, pièces, engagements |
| `collection.html` | Tous les tapis avec filtres (salon, chambre, lavables, ronds…) |
| `tapis-*.html` | 8 fiches produit : 7 vues, couleur, taille avec prix qui change, date de livraison calculée, sous-tapis proposé, barre d'achat fixe sur mobile |
| `panier.html` + tiroir panier | Quantités, code promo, sous-tapis assorti, total TTC |
| `paiement.html` | Coordonnées, livraison, case CGV, redirection Stripe |
| `confirmation.html` | Fin de commande |
| `faq.html`, `livraison.html`, `retours.html`, `guide-des-tailles.html`, `contact.html`, `a-propos.html` | Rassurance |
| `cgv.html`, `mentions-legales.html`, `confidentialite.html`, `cookies.html` | Pages légales obligatoires |
| `flux-google.xml` | Flux produits Google Merchant Center (68 variantes) |
| `sitemap.xml`, `robots.txt` | Référencement |
| `visuels-4k.html` | Outil interne : télécharge les 7 vues de chaque variante en PNG 3840 × 3840 |

## Le seul fichier à modifier : `assets/js/catalogue.js`

Produits, coûts fournisseur, coefficient de marge, délais, codes promo et infos société.
Après chaque modification :

```bash
cd okdimi
node build.mjs
```

Cela régénère les pages, le flux Google et `outils-okdimi/marges.csv` (tableau des marges, non publié).

## Prix

`prix de vente = coût AliExpress (livraison incluse) × 2,8`, arrondi vers le haut à x4,90 ou x9,90.
Le coefficient réel obtenu est compris entre 2,8 et 3,1 (voir `outils-okdimi/marges.csv`).

**Attention à la petite taille.** Exemple sur Alvéole, micro-entreprise sans TVA :

| | 80 × 150 | 160 × 230 |
|---|---|---|
| Prix de vente | 39,90 € | 109,90 € |
| Coût AliExpress | − 14,00 € | − 38,00 € |
| URSSAF vente de marchandises (≈ 12,3 %) | − 4,91 € | − 13,52 € |
| Frais Stripe (1,5 % + 0,25 €) | − 0,85 € | − 1,90 € |
| Réserve retours / casse (5 %) | − 2,00 € | − 5,50 € |
| **Reste avant pub Google** | **≈ 18 €** | **≈ 51 €** |

Si une vente coûte 20 à 30 € de publicité, les petits formats ne rapportent rien.
Conseil : faire la pub Google Shopping sur les grandes tailles (160 × 230 et 200 × 290), ou passer le coefficient à 3,2 pour le 80 × 150.
Si tu dépasses le seuil de franchise de TVA, retire encore 1/6 du prix TTC.

## À faire avant la mise en ligne

1. **Infos société** dans `catalogue.js` (`SOCIETE`) : tout ce qui est entre crochets. Sur le site, ces mentions sont surlignées en jaune tant qu'elles ne sont pas remplies.
2. **Médiateur de la consommation** : obligatoire. Adhésion à un médiateur agréé, par exemple CM2C ou Médicys, environ 50 à 150 € par an.
3. **Choisir les vraies annonces AliExpress**, puis mettre le vrai coût et le lien dans `fournisseur` :
   - vendeur noté ≥ 4,5 avec au moins 500 ventes sur l'annonce ;
   - livraison en France en 14 jours ouvrés maximum (AliExpress Choice ou entrepôt européen) ;
   - mêmes tailles que le site ;
   - commande d'un échantillon pour vérifier la qualité et faire tes propres photos.
4. **Photos réelles** (voir ci-dessous).
5. **Paiement** : suivre les étapes en tête de `paiement/worker.js` (Stripe + Cloudflare Worker, gratuit). Sans cela, la page paiement l'annonce clairement et ne débite rien.
6. **Nom de domaine** (`okdimi.fr`) et adresse e-mail `contact@okdimi.fr`.

## Photos : important pour Google Merchant Center

Les visuels actuels sont des **illustrations générées par le site** (fond blanc, 7 vues, export 4K).
Ils servent à présenter la boutique, mais **Google exige des photos qui montrent le vrai produit vendu**.
Une image qui ne correspond pas au tapis livré peut faire suspendre le compte pour « déclaration trompeuse ».

Solution :

1. Demander au vendeur AliExpress ses photos originales en haute définition, ou photographier l'échantillon reçu.
2. Détourer sur fond blanc (Canva « Supprimer l'arrière-plan », possible depuis Claude).
3. Les déposer dans `okdimi/images/` sous le nom `alveole-creme.jpg`, etc., soit les noms déjà utilisés dans `flux-google.xml`.

## Liste de contrôle Google Merchant Center

- [x] Prix TTC identiques sur la page produit et dans le flux, variante par variante (lien `?couleur=…&taille=…`)
- [x] Délais de livraison identiques partout : 7 à 14 jours ouvrés (fiche, panier, paiement, FAQ, CGV, flux, données structurées)
- [x] Politique de retour claire : 30 jours, frais, adresse, remboursement sous 14 jours
- [x] CGV, mentions légales, confidentialité, cookies, contact visibles dans le pied de page
- [x] Données structurées `ProductGroup` + `Offer` + livraison + retours sur chaque fiche
- [x] Paiement sécurisé HTTPS via Stripe, case CGV obligatoire
- [x] Bandeau cookies conforme CNIL : « Tout refuser » aussi visible que « Tout accepter »
- [x] Aucune fausse urgence : pas de faux compte à rebours, pas de faux stock limité, pas de prix barré inventé, pas de faux avis
- [ ] Infos société remplies et **identiques** à celles du compte Merchant Center
- [ ] Vraies photos produit
- [ ] Médiateur renseigné
- [ ] Paiement Stripe activé (Google teste le passage de commande)
- [ ] Domaine propre en HTTPS (pas d'adresse github.io)
- [ ] Mêmes délais et même politique de retour saisis dans Merchant Center → Livraison et retours

## « Urgence » : ce que le site fait, et pourquoi pas plus

Le site pousse à l'achat avec des éléments **vrais** : date de livraison calculée au jour près (jours fériés compris), « En stock », livraison offerte, 30 jours pour changer d'avis.

Les comptes à rebours truqués, les « plus que 2 en stock » inventés et les faux prix barrés sont interdits en France (pratiques commerciales trompeuses, amendes DGCCRF). Ils sont aussi la première cause de suspension Merchant Center. Pour une vraie promotion (soldes, Black Friday), ajoute un vrai code dans `REGLES.promo` avec une vraie date de fin.
