
import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { Puff } from "react-loader-spinner";
import API_URL from "../config/api";

const Offer = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const { id } = useParams();

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const response = await axios.get(
          `${API_URL}/offer/${id}`,
          {
            signal: controller.signal,
          }
        );

        setData(response.data);
      } catch (error) {
        if (axios.isCancel(error)) return;

        console.error(
          "OFFER ERROR:",
          error.response?.data || error.message
        );

        setData(null);
        setErrorMessage("Cette annonce est indisponible.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, [id]);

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

  if (errorMessage || !data) {
    return (
      <div className="offer-body">
        <p>{errorMessage || "Annonce introuvable."}</p>
        <Link to="/">Retour à l'accueil</Link>
      </div>
    );
  }

  return (
    <div className="offer-body">
      <div className="offer-container">
        <div className="offer-pictures">
          {data.product_image?.url && (
            <img
              className="offer-picture"
              src={data.product_image.url}
              alt={data.product_name}
            />
          )}
        </div>

        <div className="offer-infos">
          <div>
            <span className="offer-price">
              {data.product_price} €
            </span>

            <ul className="offer-list">
              {(data.product_details || []).map((detail, index) => {
                const objectKey = Object.keys(detail)[0];

                return (
                  <li key={index}>
                    <span>{objectKey}</span>
                    <span>{detail[objectKey]}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="divider"></div>

          <div className="offer-content">
            <p className="name">
              {data.product_name}
            </p>

            <p className="description">
              {data.product_description || data.description}
            </p>

            <div className="offer-avatar-username">
              <span>
                {data.owner?.account?.username || "Utilisateur"}
              </span>
            </div>
          </div>

          <Link
            to="/payment"
            state={{
              offerId: id,
              title: data.product_name,
              price: data.product_price,
            }}
          >
            <button>Acheter</button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Offer;
