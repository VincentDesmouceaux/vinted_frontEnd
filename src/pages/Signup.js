
import axios from "axios";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API_URL from "../config/api";

const Signup = ({ handleToken }) => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorMessage2, setErrorMessage2] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setErrorMessage2("");

    try {
      const response = await axios.post(
        `${API_URL}/user/signup`,
        {
          email,
          username,
          password,
          newsletter,
        }
      );

      if (response.data.token) {
        handleToken(response.data.token);
        navigate("/");
      }
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (message === "Missing parameters") {
        setErrorMessage("Veuillez remplir tous les champs");
      } else if (status === 400) {
        setErrorMessage("Veuillez utiliser un email non déjà utilisé");
      } else if (status === 402) {
        setErrorMessage("Le username n'est pas renseigné");
      } else if (status === 403) {
        setErrorMessage2("Le mail n'est pas renseigné");
      } else {
        setErrorMessage("Une erreur est survenue. Réessaie plus tard.");
      }
    }
  };

  return (
    <div className="signup-container">
      <form className="signup-form" onSubmit={handleSubmit}>
        <h2>S'inscrire</h2>

        <span className="signup-login-error-message">
          {errorMessage}
        </span>

        <input
          type="text"
          name="username"
          placeholder="Nom d'utilisateur"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />

        <span className="signup-login-error-message">
          {errorMessage2}
        </span>

        <input
          type="email"
          name="email"
          placeholder="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <input
          type="password"
          name="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <button className="cursor" type="submit" value="Register">
          S'inscrire
        </button>

        <div className="checkbox-container">
          <div>
            <input
              type="checkbox"
              checked={newsletter}
              onChange={(event) =>
                setNewsletter(event.target.checked)
              }
            />

            <span>S'inscrire à notre newsletter</span>
          </div>

          <p>
            En m'inscrivant je confirme avoir lu et accepté les
            Termes & Conditions et Politique de Confidentialité
            de Vinted. Je confirme avoir au moins 18 ans.
          </p>
        </div>
      </form>

      <Link to="/login">
        Tu as déjà un compte ? Connecte-toi !
      </Link>
    </div>
  );
};

export default Signup;
