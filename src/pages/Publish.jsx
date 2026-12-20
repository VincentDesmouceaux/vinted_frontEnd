
import axios from "axios";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../config/api";
import { validateImage } from "../utils/validateImage";

const Publish = ({ token }) => {
  const [picture, setPicture] = useState(null);
  const canvasRef = useRef(null);
  const [previewReady, setPreviewReady] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [condition, setCondition] = useState("");
  const [city, setCity] = useState("");
  const [price, setPrice] = useState("");
  const [newsletter, setNewsletter] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    setPreviewReady(false);

    if (!picture) return;

    async function renderPreview() {
      let bitmap;

      try {
        bitmap = await createImageBitmap(picture);

        if (cancelled || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const scale = Math.min(
          1,
          800 / bitmap.width,
          400 / bitmap.height
        );

        canvas.width = Math.max(
          1, Math.round(bitmap.width * scale)
        );
        canvas.height = Math.max(
          1, Math.round(bitmap.height * scale)
        );

        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Canvas unavailable");
        }

        context.drawImage(
          bitmap, 0, 0, canvas.width, canvas.height
        );

        setPreviewReady(true);
      } catch {
        if (!cancelled) {
          setPicture(null);
          setPreviewReady(false);
          setErrorMessage(
            "Impossible de décoder cette image."
          );
        }
      } finally {
        bitmap?.close();
      }
    }

    renderPreview();

    return () => {
      cancelled = true;
    };
  }, [picture]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!picture) {
      setErrorMessage("Veuillez ajouter une photo.");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("picture", picture);
      formData.append("title", title);
      formData.append("description", description);
      formData.append("brand", brand);
      formData.append("size", size);
      formData.append("color", color);
      formData.append("condition", condition);
      formData.append("city", city);
      formData.append("price", price);

      await axios.post(
        `${API_URL}/offer/publish`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      navigate("/");
    } catch (error) {
      console.error(
        "PUBLISH ERROR:",
        error.response?.status,
        error.response?.data || error.message
      );

      setErrorMessage(
        "Impossible de publier l'article. Veuillez réessayer."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    const validationError = validateImage(file);

    if (validationError) {
      setPicture(null);
      setPreviewReady(false);
      setErrorMessage(validationError);
      event.target.value = "";
      return;
    }

    setErrorMessage("");
    setPicture(file);
    setPreviewReady(false);
  };

  return (
    <div className="publish-main">
      <div className="publish-container">
        <h2>Vends ton article</h2>

        <form onSubmit={handleSubmit}>
          <div className="file-select">
            <div className="dashed-preview-without">
              <div className="input-design-default">
                <label htmlFor="picture" className="label-file">
                  <div
                    className="preview-container"
                    hidden={!previewReady}
                  >
                    <canvas
                      ref={canvasRef}
                      role="img"
                      aria-label="Prévisualisation"
                      className="preview-image"
                      style={{
                        maxWidth: "100%",
                        maxHeight: "200px",
                        objectFit: "contain",
                        borderRadius: "4px",
                      }}
                    />
                  </div>

                  {!previewReady && (
                    <>
                      <span className="input-sign">+</span>
                      <span>Ajoute une photo</span>
                    </>
                  )}
                </label>

                <input
                  style={{ display: "none" }}
                  type="file"
                  id="picture"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                />
              </div>
            </div>
          </div>

          <div className="text-input-section">
            <div className="text-input">
              <h4>Titre</h4>

              <input
                type="text"
                name="title"
                placeholder="ex: Chemise Sézane verte"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />
            </div>

            <div className="text-input">
              <h4>Décris ton article</h4>

              <textarea
                name="description"
                id="description"
                rows="5"
                placeholder="ex: porté quelquefois, taille correctement"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                required
              />
            </div>
          </div>

          <div className="text-input-section">
            <div className="text-input">
              <h4>Marque</h4>

              <input
                type="text"
                name="selectedBrand"
                placeholder="ex: Zara"
                id="selectedBrand"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
              />
            </div>

            <div className="text-input">
              <h4>Taille</h4>

              <input
                type="text"
                name="selectedSize"
                placeholder="ex: L / 40 / 12"
                id="selectedSize"
                value={size}
                onChange={(event) => setSize(event.target.value)}
              />
            </div>

            <div className="text-input">
              <h4>Couleur</h4>

              <input
                type="text"
                name="color"
                placeholder="ex: Fuchsia"
                id="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
              />
            </div>

            <div className="text-input">
              <h4>Etat</h4>

              <input
                type="text"
                name="condition"
                placeholder="ex: Neuf avec étiquette"
                id="wearRate"
                value={condition}
                onChange={(event) =>
                  setCondition(event.target.value)
                }
              />
            </div>

            <div className="text-input">
              <h4>Lieu</h4>

              <input
                type="text"
                name="city"
                placeholder="ex: Paris"
                id="city"
                value={city}
                onChange={(event) => setCity(event.target.value)}
              />
            </div>
          </div>

          <div className="text-input-section">
            <div className="text-input">
              <h4>Prix</h4>

              <div className="checkbox-section">
                <input
                  type="number"
                  name="price"
                  placeholder="0,00€"
                  id="price"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  required
                />

                <div className="checkbox-input">
                  <label
                    htmlFor="exchange"
                    className="checkbox-design"
                  />

                  <input
                    type="checkbox"
                    name="exchange"
                    id="exchange"
                    checked={newsletter}
                    onChange={(event) =>
                      setNewsletter(event.target.checked)
                    }
                  />

                  <span>
                    Je suis intéressé(e) par les échanges
                  </span>
                </div>
              </div>
            </div>
          </div>

          {errorMessage && (
            <p className="signup-login-error-message">
              {errorMessage}
            </p>
          )}

          <div className="form-button-div">
            <button
              type="submit"
              className="form-validation"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Publication en cours..." : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Publish;
