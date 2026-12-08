
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import API_URL from "../config/api";

const Login = ({ handleToken }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const response = await axios.post(
        `${API_URL}/user/login`,
        {
          email,
          password,
        }
      );

      if (response.data.token) {
        handleToken(response.data.token);
        navigate("/");
      } else {
        setErrorMessage("Impossible de récupérer le token.");
      }
    } catch (error) {
      const status = error.response?.status;

      if (status === 400) {
        setErrorMessage(
          "Merci de renseigner email et mot de passe."
        );
      } else if (status === 401) {
        setErrorMessage(
          "Mauvais email et/ou mot de passe."
        );
      } else if (!error.response) {
        setErrorMessage(
          "Impossible de joindre le serveur. Réessaie dans quelques instants."
        );
      } else {
        setErrorMessage(
          "Une erreur est survenue. Réessaie plus tard."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signup-container">
      <h2>Se Connecter</h2>

      <form
        className="signup-form"
        onSubmit={handleSubmit}
      >
        <input
          placeholder="Adresse email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <input
          placeholder="Mot de passe"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <span className="signup-login-error-message">
          {errorMessage}
        </span>

        <button
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Connexion..." : "Se connecter"}
        </button>
      </form>

      <Link to="/user/signup">
        Pas encore de compte ? Inscris-toi !
      </Link>
    </div>
  );
};

export default Login;
