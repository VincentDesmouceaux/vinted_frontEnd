import React from "react";
import { render, screen } from "@testing-library/react";
import Payment from "./Payment";

let mockLocationState;

jest.mock("react-router-dom", () => ({
  useLocation: () => ({ state: mockLocationState }),
  Link: ({ children }) => children,
}));

jest.mock("@stripe/stripe-js", () => ({
  loadStripe: jest.fn(() => Promise.resolve(null)),
}));

jest.mock("@stripe/react-stripe-js", () => ({
  Elements: ({ children }) => children,
}));

jest.mock("../components/CheckoutForm", () => ({
  __esModule: true,
  default: ({ title, amount }) => (
    <div data-testid="checkout">
      {title}:{amount.toFixed(2)}
    </div>
  ),
}));

describe("Payment regression tests", () => {
  beforeEach(() => {
    mockLocationState = undefined;
  });

  test.each([
    [10, "22.00"],
    [20, "32.00"],
    [10.99, "22.99"],
    ["15", "27.00"],
    [0.50, "12.50"],
  ])("calculates checkout total for %s", (price, expected) => {
    mockLocationState = {
      title: "Vinyl",
      price,
    };

    render(<Payment />);

    expect(
      screen.getByTestId("checkout").textContent
    ).toBe(`Vinyl:${expected}`);
  });

  test.each([
    undefined,
    null,
    0,
    -10,
    "invalid",
    Infinity,
  ])("rejects invalid price %s", (price) => {
    mockLocationState = {
      title: "Vinyl",
      price,
    };

    render(<Payment />);

    expect(screen.queryByTestId("checkout")).toBeNull();

    expect(
      screen.getByText("Aucune commande sélectionnée.")
    ).not.toBeNull();
  });

  test("rejects missing order", () => {
    render(<Payment />);

    expect(screen.queryByTestId("checkout")).toBeNull();
  });

  test("rejects missing title", () => {
    mockLocationState = { price: 20 };

    render(<Payment />);

    expect(screen.queryByTestId("checkout")).toBeNull();
  });
});
