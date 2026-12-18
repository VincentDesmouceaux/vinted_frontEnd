
import {
  useStripe,
  useElements,
  CardElement,
} from "@stripe/react-stripe-js";
import axios from "axios";
import { useState } from "react";
import API_URL from "../config/api";

const CheckoutForm = ({ title, amount }) => {
  const stripe = useStripe();
  const elements = useElements();

  const [completed, setCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements || isLoading || completed) {
      return;
    }

    setErrorMessage("");
    setIsLoading(true);

    try {
      const cardElement = elements.getElement(CardElement);

      if (!cardElement) {
        throw new Error("Le formulaire de paiement est indisponible.");
      }

      const stripeResponse = await stripe.createToken(cardElement);

      if (stripeResponse.error) {
        throw new Error(stripeResponse.error.message);
      }

      if (!stripeResponse.token) {
        throw new Error("Impossible de générer le token Stripe.");
      }

      const stripeToken = stripeResponse.token.id;

      const response = await axios.post(
        `${API_URL}/payment`,
        {
          stripeToken,
          title,
          amount,
        }
      );

      if (response.data === "succeeded") {
        setCompleted(true);
        console.log("PAYMENT SUCCESS");
      } else {
        setErrorMessage(
          "Le paiement n'a pas pu être validé."
        );
      }
    } catch (error) {
      console.error(
        "PAYMENT ERROR:",
        error.response?.status,
        error.message
      );

      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Une erreur est survenue pendant le paiement."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {!completed && (
        <CardElement className="StripeElement" />
      )}

      {errorMessage && (
        <p className="signup-login-error-message">
          {errorMessage}
        </p>
      )}

      {completed ? (
        <p>Merci pour votre achat.</p>
      ) : (
        <button
          type="submit"
          disabled={!stripe || !elements || isLoading}
        >
          {isLoading ? "Paiement en cours..." : "Payer"}
        </button>
      )}
    </form>
  );
};

export default CheckoutForm;
