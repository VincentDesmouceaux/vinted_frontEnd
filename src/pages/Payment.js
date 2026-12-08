
import CheckoutForm from "../components/CheckoutForm";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useLocation, Link } from "react-router-dom";

const stripePromise = loadStripe(
  "pk_test_51M4OnHLatzH89E3n3vTGrAjSKtj4zBiPh3MLCUmeID2hfh0bLh40ZusJgGs4N7Af4aEzLjvjs7t27moE0Dr6fMOx00z9v4qy3v"
);

function Payment() {
  const location = useLocation();

  const title = location.state?.title;
  const price = Number(location.state?.price);

  const protectionFees = 4;
  const shippingFees = 8;
  const total = price + protectionFees + shippingFees;

  if (!title || !Number.isFinite(price) || price <= 0) {
    return (
      <div className="payment-wrapper">
        <div className="payment-container">
          <p>Aucune commande sélectionnée.</p>
          <Link to="/">Retour à l'accueil</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-wrapper">
      <div className="payment-container">
        <div className="payment-card summary">
          <div className="title">
            Résumé de la commande
          </div>

          <div className="content">
            <ul>
              <li>
                Commande
                <span>{price.toFixed(2)}€</span>
              </li>

              <li>
                Frais protection acheteurs
                <span>{protectionFees.toFixed(2)}€</span>
              </li>

              <li>
                Frais de port
                <span>{shippingFees.toFixed(2)}€</span>
              </li>
            </ul>
          </div>

          <div className="divider"></div>

          <div className="content">
            <ul>
              <li className="bold">
                Total
                <span>{total.toFixed(2)}€</span>
              </li>
            </ul>
          </div>

          <div className="payment-card">
            <div className="content">
              Il ne vous reste plus qu'une étape pour vous offrir
              <span className="bold"> {title} </span>.

              Vous allez payer
              <span className="bold">
                {" "}{total.toFixed(2)}€
              </span>
              {" "}(frais de protection et frais de port inclus).

              <div className="divider"></div>
            </div>
          </div>

          <Elements stripe={stripePromise}>
            <CheckoutForm title={title} amount={price} />
          </Elements>
        </div>
      </div>
    </div>
  );
}

export default Payment;
