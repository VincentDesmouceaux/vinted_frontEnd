import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import Payment from "./Payment";
import axios from "axios";
import Cookies from "js-cookie";

let mockLocationState;
vi.mock("react-router-dom", () => ({
  useLocation: () => ({ state: mockLocationState }),
  Link: ({ children }) => children,
}));
vi.mock("@stripe/stripe-js", () => ({ loadStripe: vi.fn(() => Promise.resolve(null)) }));
vi.mock("@stripe/react-stripe-js", () => ({ Elements: ({ children }) => children }));
vi.mock("axios", () => ({ default: { get: vi.fn() } }));
vi.mock("js-cookie", () => ({ default: { get: vi.fn() } }));
vi.mock("../components/CheckoutForm", () => ({ default: () => <div data-testid="checkout" /> }));

describe("Payment: prix et identifiant annonces", () => {
  beforeEach(() => {
    mockLocationState = undefined;
    vi.clearAllMocks();
    Cookies.get.mockReturnValue(undefined);
  });
  test("sans offre: aucun appel API", () => {
    render(<Payment />);
    expect(screen.getByText("Aucune commande sélectionnée.")).toBeTruthy();
    expect(axios.get).not.toHaveBeenCalled();
  });
  test.each([10, 20, 10.99, 0.50])("prix officiel %s, router falsifie ignore", async price => {
    mockLocationState = { offerId: "test-offer", title: "FAUX TITRE", price: 0.01 };
    axios.get.mockResolvedValue({ data: { product_name: "Vinyl", product_price: price } });
    render(<Payment />);
    await waitFor(() => expect(screen.getAllByText((price + 12).toFixed(2) + "€").length).toBeGreaterThan(0));
    expect(screen.queryByText("FAUX TITRE")).toBeNull();
    expect(screen.getByText("Connectez-vous pour payer")).toBeTruthy();
  });
  test.each([undefined, null, 0, -10, "15", NaN, Infinity, 10.001])("prix serveur invalide %s", async price => {
    mockLocationState = { offerId: "test-offer", title: "Vinyl", price: 15 };
    axios.get.mockResolvedValue({ data: { product_name: "Vinyl", product_price: price } });
    render(<Payment />);
    expect(await screen.findByText("Aucune commande sélectionnée.")).toBeTruthy();
    expect(screen.queryByTestId("checkout")).toBeNull();
  });
  test("erreur serveur", async () => {
    mockLocationState = { offerId: "test-offer" };
    axios.get.mockRejectedValue(new Error("offline"));
    render(<Payment />);
    expect(await screen.findByText("Aucune commande sélectionnée.")).toBeTruthy();
  });
});
