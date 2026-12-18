import React from "react";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";
import axios from "axios";
import { useRef, useState } from "react";

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
function CheckoutForm({ offerId, expectedCents, api, token }) {
  const stripe = useStripe();
  const elements = useElements();
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [paid, setPaid] = useState(false);
  const [pendingId, setPendingId] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements || inFlight.current || paid) return;
    inFlight.current = true;
    setBusy(true);
    setMessage("");
    const config = { headers: { Authorization: `Bearer ${token}` }, timeout: 15000 };
    try {
      let orderId = pendingId;
      if (!orderId) {
        const { data: order } = await axios.post(`${api}/payment/v2/orders`, { offerId }, config);
        if (order.amountCents !== expectedCents || order.currency !== "eur" || order.offerId !== offerId) {
          setMessage("Le prix a changé. Aucun paiement confirmé. Veuillez vérifier la commande.");
          return;
        }
        orderId = order.orderId;
        if (order.status === "paid") { setPaid(true); return; }
        if (order.status !== "processing") {
          if (!order.clientSecret) throw new Error("Missing payment intent");
          const card = elements.getElement(CardElement);
          if (!card) throw new Error("Missing card element");
          const result = await stripe.confirmCardPayment(order.clientSecret, { payment_method: { card } });
          if (result.error) {
            setMessage(result.error.message || "Le paiement a été refusé. Réessayez.");
            return;
          }
        }
        setPendingId(orderId);
      }
      // Ni le retour Stripe.js ni un statut fourni par le navigateur ne valident une vente.
      for (let attempt = 0; attempt < 8; attempt++) {
        const { data: status } = await axios.get(`${api}/payment/v2/orders/${encodeURIComponent(orderId)}`, config);
        if (status.status === "paid" && status.orderId === orderId &&
            status.offerId === offerId && status.amountCents === expectedCents && status.currency === "eur") {
          setPaid(true); return;
        }
        await sleep(1200);
      }
      setMessage("Transaction en attente de confirmation. Vérifiez à nouveau son statut.");
    } catch (_) {
      setMessage("Paiement non confirmé. Réessayez ou vérifiez votre commande.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return <form onSubmit={handleSubmit}>
    {!paid && !pendingId && <CardElement className="StripeElement" />}
    {message && !paid && <p role="status" className="signup-login-error-message">{message}</p>}
    {paid ? <p role="status">Merci pour votre achat.</p> :
      <button type="submit" disabled={!stripe || !elements || busy}>
        {busy ? "Vérification en cours..." : pendingId ? "Vérifier le paiement" : "Payer (test)"}
      </button>}
  </form>;
}
export default CheckoutForm;
