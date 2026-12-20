import React from "react";
import CheckoutForm from "../components/CheckoutForm";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useLocation, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import API_URL from "../config/api";

const testKey = import.meta.env.VITE_STRIPE_TEST_PUBLIC_KEY || "";
const stagingAPI = (import.meta.env.VITE_PAYMENT_V2_API_URL || "").replace(/\/$/, "");
const stripePromise = testKey.startsWith("pk_test_") ? loadStripe(testKey) : null;

const euros = (cents) => (cents / 100).toFixed(2) + "€";

function Payment() {
  const location = useLocation();
  const offerId = location.state?.offerId;
  const [offer, setOffer] = useState(null);
  const [error, setError] = useState(false);
  const token = Cookies.get("token");
  useEffect(() => {
    setOffer(null);
    setError(false);
    if (typeof offerId !== "string" || !offerId) return;
    const controller = new AbortController();
    axios.get(`${stagingAPI || API_URL}/offer/${encodeURIComponent(offerId)}`, { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        const price = data?.product_price;
        const cents = Math.round(price * 100);
        if (!data?.product_name || typeof price !== "number" || !Number.isSafeInteger(cents) ||
          cents <= 0 || Math.abs(cents - price * 100) > 0.000001 ||
          cents + 1200 > 99999999) {
          setError(true); return;
        }
        setOffer({ id: offerId, title: data.product_name, cents });
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [offerId]);

  if (!offerId || error) return <div className="payment-wrapper"><div className="payment-container">
    <p>Aucune commande sélectionnée.</p><Link to="/">Retour à l'accueil</Link>
  </div></div>;

  if (!offer || offer.id !== offerId) return <div className="payment-wrapper">
    <p>Chargement de la commande…</p>
  </div>;

  const total = offer.cents + 1200;
  return <div className="payment-wrapper"><div className="payment-container">
    <div className="payment-card summary">
      <div className="title">Résumé de la commande</div>
      <div className="content"><ul>
        <li>Commande<span>{euros(offer.cents)}</span></li>
        <li>Frais protection acheteurs<span>{euros(400)}</span></li>
        <li>Frais de port<span>{euros(800)}</span></li>
      </ul></div>
      <div className="divider"></div>
      <div className="content"><ul><li className="bold">Total<span>{euros(total)}</span></li></ul></div>
      <div className="payment-card"><div className="content">
        Il ne vous reste plus qu'une étape pour vous offrir <span className="bold">{offer.title}</span>.
        Vous allez payer <span className="bold">{euros(total)}</span> (frais de protection et frais de port inclus).
      </div></div>
      {!token ? <p><Link to="/login">Connectez-vous pour payer</Link></p> :
        !stripePromise || !stagingAPI ? <p>Paiement test indisponible.</p> :
        <Elements stripe={stripePromise}><CheckoutForm offerId={offerId} expectedCents={total} api={stagingAPI} token={token} /></Elements>}
    </div>
  </div></div>;
}
export default Payment;
