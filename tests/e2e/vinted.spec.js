import { test, expect } from "@playwright/test";

const offer = {
  _id: "e2e-vinyl-001",
  product_name: "Vinyl E2E",
  product_price: 10,
  product_description: "Annonce de test Playwright",
  product_details: [
    { MARQUE: "VDR" },
    { TAILLE: "12 pouces" }
  ],
  product_image: {
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect width='200' height='200' fill='black'/%3E%3C/svg%3E"
  },
  owner: {
    account: { username: "Vendeur E2E" }
  }
};

test.beforeEach(async ({ page }) => {
  // Aucun appel externe réel pendant les tests.
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());

    // Stripe est simulé : aucune transaction externe.
    if (url.hostname === "js.stripe.com") {
      return route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: "window.Stripe = function () { return null; };"
      });
    }


    if (url.pathname.endsWith("/offers")) {
      const title = url.searchParams.get("title") || "";
      const matches = offer.product_name
        .toLowerCase()
        .includes(title.toLowerCase());

      return route.fulfill({
        json: {
          count: matches ? 1 : 0,
          offers: matches ? [offer] : []
        }
      });
    }

    if (url.pathname.endsWith("/offer/e2e-vinyl-001")) {
      return route.fulfill({ json: offer });
    }

    if (url.hostname === "127.0.0.1") {
      return route.continue();
    }

    return route.abort();
  });
});

test("accueil et chargement des annonces", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByAltText("vinted")).toBeVisible();
  await expect(page.getByAltText("Vinyl E2E")).toBeVisible();
  await expect(page.getByText("Vendeur E2E")).toBeVisible();
});

test("recherche avec resultat", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByAltText("Vinyl E2E")).toBeVisible();

  const request = page.waitForRequest(req => {
    const url = new URL(req.url());
    return url.pathname.endsWith("/offers")
      && url.searchParams.get("title") === "Vinyl";
  });

  await page.getByPlaceholder("Recherche des articles").fill("Vinyl");

  await request;
  await expect(page.getByAltText("Vinyl E2E")).toBeVisible();
});

test("recherche sans resultat", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByAltText("Vinyl E2E")).toBeVisible();

  await page.getByPlaceholder("Recherche des articles")
    .fill("article-inexistant");

  await expect(
    page.getByText("Aucune annonce disponible.")
  ).toBeVisible();
});

test("tri des annonces par prix", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByAltText("Vinyl E2E")).toBeVisible();

  const request = page.waitForRequest(req => {
    const url = new URL(req.url());
    return url.pathname.endsWith("/offers")
      && url.searchParams.get("sort") === "price-desc";
  });

  await page.locator(".boxfilter .wrapper").click();
  await request;
});

test("navigation vers une fiche produit", async ({ page }) => {
  await page.goto("/");
  
  const image = page.getByAltText("Vinyl E2E");
  await expect(image).toBeVisible();

  const product = image.locator("..");
  await product.scrollIntoViewIfNeeded();
  await product.click({ timeout: 10000 });


  await expect(page).toHaveURL(/\/offer\/e2e-vinyl-001$/);
  await expect(page.getByText("Annonce de test Playwright")).toBeVisible();
  await expect(page.getByRole("button", { name: "Acheter" })).toBeVisible();
});

test("formulaire de connexion", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByPlaceholder("Adresse email")).toBeVisible();
  await expect(page.getByPlaceholder("Mot de passe")).toBeVisible();

  await page.getByPlaceholder("Adresse email").fill("e2e@example.invalid");
  await page.getByPlaceholder("Mot de passe").fill("TestPassword123");

  await expect(page.getByPlaceholder("Adresse email"))
    .toHaveValue("e2e@example.invalid");
});

test("formulaire inscription", async ({ page }) => {
  await page.goto("/user/signup");

  await expect(page.getByPlaceholder("Nom d'utilisateur")).toBeVisible();
  await expect(page.getByPlaceholder("email", { exact: true })).toBeVisible();
  await expect(page.getByPlaceholder("Mot de passe")).toBeVisible();
});

test("publication protegee sans authentification", async ({ page }) => {
  await page.goto("/publish");
  await expect(page.getByPlaceholder("Adresse email")).toBeVisible();
  await expect(page.getByPlaceholder("Mot de passe")).toBeVisible();
});

test("gestion erreur API", async ({ page }) => {
  await page.route("**/offers?*", route =>
    route.fulfill({
      status: 503,
      json: { message: "Service unavailable" }
    })
  );

  await page.goto("/");

  await expect(
    page.getByText("Impossible de charger les annonces. Veuillez réessayer.")
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Réessayer" })
  ).toBeVisible();
});

test("absence exception JavaScript sur accueil", async ({ page }) => {
  const errors = [];

  page.on("pageerror", error => errors.push(error.message));

  await page.goto("/");
  await expect(page.getByAltText("Vinyl E2E")).toBeVisible();

  expect(errors).toEqual([]);
});


test("paiement sans commande selectionnee", async ({ page }) => {
  await page.goto("/payment");

  await expect(
    page.getByText("Aucune commande sélectionnée.")
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "Retour à l'accueil" })
  ).toBeVisible();
});
