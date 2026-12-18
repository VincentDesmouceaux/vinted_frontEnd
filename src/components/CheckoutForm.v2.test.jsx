import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CheckoutForm from "./CheckoutForm";
import axios from "axios";

const mock = vi.hoisted(() => ({ confirm: vi.fn(), getElement: vi.fn() }));
vi.mock("@stripe/react-stripe-js", () => ({
  useStripe: () => ({ confirmCardPayment: mock.confirm }),
  useElements: () => ({ getElement: mock.getElement }),
  CardNumberElement: () => <div data-testid="card-number" />,
  CardExpiryElement: () => <div data-testid="card-expiry" />,
  CardCvcElement: () => <div data-testid="card-cvc" />,
}));
vi.mock("axios", () => ({ default: { post: vi.fn(), get: vi.fn() } }));

const order = { orderId: "order", offerId: "offer", amountCents: 2200,
  currency: "eur", status: "pending", clientSecret: "mock_secret" };
function start() {
  render(<CheckoutForm offerId="offer" expectedCents={2200} api="https://test.invalid" token="mock-token" />);
  fireEvent.click(screen.getByRole("button", { name: "Payer (test)" }));
}
describe("CheckoutForm v2", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mock.getElement.mockReturnValue({ id: "card" });
    mock.confirm.mockResolvedValue({ paymentIntent: { status: "succeeded" } });
    axios.get.mockResolvedValue({ data: { ...order, status: "paid" } });
  });
  test("les champs Stripe sont distincts et le code postal est facultatif", () => {
    render(<CheckoutForm offerId="offer" expectedCents={2200} api="https://test.invalid" token="mock-token" />);
    expect(screen.getByTestId("card-number")).toBeTruthy();
    expect(screen.getByTestId("card-expiry")).toBeTruthy();
    expect(screen.getByTestId("card-cvc")).toBeTruthy();
    expect(screen.getByLabelText("Code postal (facultatif)")).toBeTruthy();
  });
  test("seul offerId transmis; confirmation serveur obligatoire", async () => {
    axios.post.mockResolvedValue({ data: order });
    start();
    expect(await screen.findByText("Merci pour votre achat.")).toBeTruthy();
    expect(axios.post.mock.calls[0][1]).toEqual({ offerId: "offer" });
    expect(axios.post.mock.calls[0][2].headers.Authorization).toBe("Bearer mock-token");
    expect(mock.confirm).toHaveBeenCalledTimes(1);
    expect(mock.confirm).toHaveBeenCalledWith("mock_secret", { payment_method: { card: { id: "card" } } });
    expect(axios.get).toHaveBeenCalledTimes(1);
  });
  test("montant serveur inattendu: aucune confirmation", async () => {
    axios.post.mockResolvedValue({ data: { ...order, amountCents: 9900 } });
    start();
    expect(await screen.findByText(/Le prix a changé/)).toBeTruthy();
    expect(mock.confirm).not.toHaveBeenCalled();
  });
  test("carte refusee: aucun achat confirme", async () => {
    axios.post.mockResolvedValue({ data: order });
    mock.confirm.mockResolvedValue({ error: { message: "Carte refusée" } });
    start();
    expect(await screen.findByText("Carte refusée")).toBeTruthy();
    expect(screen.queryByText("Merci pour votre achat.")).toBeNull();
    expect(axios.get).not.toHaveBeenCalled();
  });
  test("paiement deja en traitement: pas de seconde confirmation Stripe", async () => {
    axios.post.mockResolvedValue({ data: { ...order, status: "processing" } });
    start();
    await waitFor(() => expect(screen.getByText("Merci pour votre achat.")).toBeTruthy());
    expect(mock.confirm).not.toHaveBeenCalled();
  });
});
