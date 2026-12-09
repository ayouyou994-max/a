// =====================================================================
//  oKdimi — Fonction de paiement Stripe Checkout (Cloudflare Worker)
//  Les prix sont RECALCULÉS ici à partir du catalogue : un client ne
//  peut pas modifier le prix depuis son navigateur.
//
//  Mise en place (gratuit) :
//   1. Compte Stripe (stripe.com) → activer CB, Apple Pay, Google Pay.
//   2. Compte Cloudflare → Workers → créer un Worker, coller ce fichier
//      ET le fichier ../assets/js/catalogue.js (même dossier).
//   3. Variables secrètes du Worker :
//        STRIPE_SECRET_KEY = sk_live_...   (jamais dans le site !)
//        SITE_URL          = https://www.okdimi.fr
//   4. Copier l'adresse du Worker dans catalogue.js → REGLES.paiementApi
// =====================================================================
import { PRODUITS, ACCESSOIRE, REGLES, prixVente, libelleTaille } from "./catalogue.js";

const cors = (origin) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
});

export default {
  async fetch(req, env) {
    const h = cors(env.SITE_URL);
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    if (req.method !== "POST") return new Response("Méthode non autorisée", { status: 405, headers: h });

    const { panier = [], code, client = {} } = await req.json();
    const form = new URLSearchParams();
    let i = 0;
    for (const l of panier.slice(0, 30)) {
      let nom, t;
      if (l.pid === ACCESSOIRE.id) {
        t = ACCESSOIRE.tailles.find((x) => x.id === l.taille);
        nom = `${ACCESSOIRE.nom} ${t && libelleTaille(t)}`;
      } else {
        const p = PRODUITS.find((x) => x.id === l.pid);
        const c = p?.couleurs.find((x) => x.id === l.couleur);
        t = p?.tailles.find((x) => x.id === l.taille);
        if (!c) t = null;
        nom = t && `Tapis ${p.nom} – ${c.nom} – ${libelleTaille(t)}`;
      }
      if (!t) continue;
      const qte = Math.max(1, Math.min(10, parseInt(l.qte, 10) || 1));
      form.append(`line_items[${i}][quantity]`, qte);
      form.append(`line_items[${i}][price_data][currency]`, "eur");
      form.append(`line_items[${i}][price_data][unit_amount]`, Math.round(prixVente(t.cout) * 100));
      form.append(`line_items[${i}][price_data][product_data][name]`, nom);
      i++;
    }
    if (!i) return Response.json({ erreur: "Panier vide" }, { status: 400, headers: h });

    const promo = code && REGLES.promo[code];
    if (promo) {
      // Coupon Stripe créé à la volée (ou crée-le une fois dans le tableau de bord Stripe et mets son ID ici).
      const cp = await stripe(env, "coupons", new URLSearchParams({ percent_off: promo.valeur, duration: "once", name: code }));
      form.append("discounts[0][coupon]", cp.id);
    }

    form.append("mode", "payment");
    form.append("locale", "fr");
    form.append("success_url", `${env.SITE_URL}/confirmation.html?session={CHECKOUT_SESSION_ID}`);
    form.append("cancel_url", `${env.SITE_URL}/paiement.html`);
    if (client.email) form.append("customer_email", String(client.email).slice(0, 200));
    form.append("shipping_address_collection[allowed_countries][0]", "FR");
    form.append("phone_number_collection[enabled]", "true");
    form.append("shipping_options[0][shipping_rate_data][display_name]", "Livraison à domicile suivie");
    form.append("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
    form.append("shipping_options[0][shipping_rate_data][fixed_amount][amount]", "0");
    form.append("shipping_options[0][shipping_rate_data][fixed_amount][currency]", "eur");
    form.append("shipping_options[0][shipping_rate_data][delivery_estimate][minimum][unit]", "business_day");
    form.append("shipping_options[0][shipping_rate_data][delivery_estimate][minimum][value]", REGLES.livraisonMinJours);
    form.append("shipping_options[0][shipping_rate_data][delivery_estimate][maximum][unit]", "business_day");
    form.append("shipping_options[0][shipping_rate_data][delivery_estimate][maximum][value]", REGLES.livraisonMaxJours);
    form.append("consent_collection[terms_of_service]", "required");
    form.append("invoice_creation[enabled]", "true");

    const session = await stripe(env, "checkout/sessions", form);
    return Response.json({ url: session.url }, { headers: h });
  },
};

async function stripe(env, chemin, body) {
  const r = await fetch(`https://api.stripe.com/v1/${chemin}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || "Erreur Stripe");
  return j;
}
