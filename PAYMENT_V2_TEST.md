# Frontend paiement v2 (Stripe sandbox)

Ne pas fusionner tant que le backend isole et les tests E2E sont valides.
Configurer dans Netlify Deploy Preview uniquement :
- VITE_PAYMENT_V2_API_URL : URL HTTPS de l'instance Render de test distincte.
- VITE_STRIPE_TEST_PUBLIC_KEY : cle publique pk_test_ du meme sandbox Stripe.

Ne pas placer de cle secrete dans VITE_*. Sans ces deux variables, le bouton
de paiement est indisponible. Le paiement v2 n'utilise jamais le montant
fourni par l'etat React Router. Le prix affiche vient de l'API d'offre; le
serveur recalcule et conserve le montant final. En cas d'ecart, aucun appel
de confirmation Stripe n'est lance. Le navigateur transmet seulement l'ID
de l'offre et attend la confirmation du backend apres webhook.

Valider le chemin annonce -> connexion -> commande -> carte test ->
confirmation verifiee. Pour les anciennes E2E utilisant des mocks,
mettre a jour les fixtures afin de simuler la nouvelle requete GET /offer/:id
sur la page paiement et POST/GET /payment/v2/orders.
Aucune carte reelle, aucun paiement live, aucune fusion automatique.
