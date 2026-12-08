
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Puff } from "react-loader-spinner";
import tear from "../img/tear.svg";
import API_URL from "../config/api";

const Home = ({ search, sortPrice, fetchRangeValues }) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  const priceMin = fetchRangeValues?.[0];
  const priceMax = fetchRangeValues?.[1];

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const response = await axios.get(
          `${API_URL}/offers`,
          {
            params: {
              title: search || "",
              sort: sortPrice ? "price-desc" : "price-asc",
              priceMin,
              priceMax,
            },
            signal: controller.signal,
          }
        );

        setData(response.data);
      } catch (error) {
        if (axios.isCancel(error)) return;

        console.error(
          "HOME ERROR:",
          error.response?.status,
          error.response?.data || error.message
        );

        setData(null);

        setErrorMessage(
          "Impossible de charger les annonces. Veuillez réessayer."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, [search, sortPrice, priceMin, priceMax]);

  if (isLoading) {
    return (
      <Puff
        height="80"
        width="80"
        radius={1}
        color="#2CB1BA"
        ariaLabel="puff-loading"
        wrapperStyle={{}}
        wrapperClass="home-loader"
        visible={true}
      />
    );
  }

  if (errorMessage) {
    return (
      <div className="home-card-wrapper">
        <p>{errorMessage}</p>

        <button onClick={() => window.location.reload()}>
          Réessayer
        </button>
      </div>
    );
  }

  const offers = data?.offers || [];

  return (
    <>
      <div className="home-hero-bg-img">
        <img
          src={tear}
          alt="form"
          className="home-hero-forme"
        />

        <div>
          <div className="home-hero-ready">
            Prêts à faire du tri dans vos placards ?

            <button
              className="home-hero-ready button"
              onClick={() => navigate("/publish")}
            >
              Commencer à vendre
            </button>
          </div>
        </div>
      </div>

      <div className="home-card-wrapper">
        {offers.length === 0 && (
          <p>Aucune annonce disponible.</p>
        )}

        {offers.map((offer) => {
          const details = offer.product_details || [];

          const brand =
            details.find((detail) => detail.MARQUE)?.MARQUE || "";

          const size =
            details.find((detail) => detail.TAILLE)?.TAILLE || "";

          return (
            <div
              className="card-container"
              key={offer._id}
            >
              <div
                className="card-avatar-username"
                onClick={() => alert("Go to user profile !")}
              >
                <span>
                  {offer.owner?.account?.username || "Utilisateur"}
                </span>
              </div>

              <div
                onClick={() => navigate(`/offer/${offer._id}`)}
              >
                {offer.product_image?.url && (
                  <img
                    src={offer.product_image.url}
                    alt={offer.product_name || "offer"}
                  />
                )}

                <div className="card-price-size-brand">
                  <span>{offer.product_price}€</span>
                  <span>{size}</span>
                  <span>{brand}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

export default Home;
