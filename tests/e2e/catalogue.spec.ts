import fs from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR =
  "test-results/screenshots";

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

test.describe("Public Storefront & Catalogue Discovery", () => {
  test("homepage follows public catalogue composition without login wall, cart, or availability badges", async ({
    page,
  }, testInfo) => {
    await page.goto("/");
    await expect(
      page.getByText(/Bihari Ji Traders/i).first()
    ).toBeVisible();
    await expect(
      page.locator("#main-content").getByText(/Kanpur Nagar/i).first()
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Explore catalogue/i })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Glassware/i }).first()
    ).toBeVisible();

    // Keep the product showcase free of purchase controls. The page may describe
    // that ordering is unavailable, so inspect interactive controls only.
    const purchaseControls = page.locator("button, a").filter({
      hasText: /add to cart|checkout|buy now|shopping cart/i,
    });
    await expect(purchaseControls).toHaveCount(0);
    const bodyText = await page.locator("body").innerText();
    // No availability/stock system anywhere
    expect(bodyText).not.toMatch(/\bin stock\b|\bout of stock\b|enquire for availability/i);
    // No customer account / registration prompts
    expect(bodyText).not.toMatch(/customer login|create account|sign up|register now/i);

    // Check zero horizontal overflow at current viewport
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(overflow).toBe(false);

    // Capture full-page visual review screenshot
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `home-${testInfo.project.name}.png`),
      fullPage: true,
    });

    if (testInfo.project.name === "desktop") {
      await page.setViewportSize({ width: 820, height: 1180 });
      const tabletOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(tabletOverflow).toBe(false);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, "home-tablet.png"),
        fullPage: false,
      });
      await page.setViewportSize({ width: 1280, height: 800 });
    }
  });

  test("brand directory includes the registry entries", async ({ page }) => {
    await page.goto("/brands");
    await expect(page.getByRole("heading", { name: "Explore our brands" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Hawkins/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Mr. Cook/i }).first()).toBeVisible();
    await page.getByRole("link", { name: /Mr. Cook/i }).first().click();
    await expect(page).toHaveURL(new RegExp("/brand/mr-cook$"));
    await expect(page.getByRole("heading", { name: "Mr. Cook Products" })).toBeVisible();
  });

  test("mobile and desktop layouts fit required widths and theme modes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
    for (const width of [320, 360, 390, 430, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const overflowDetails = await page.evaluate(() => {
        const viewport = window.innerWidth;
        const elements = [
          document.documentElement,
          document.body,
          ...Array.from(document.querySelectorAll("body *")),
        ];
        const details = elements.map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            tag: element.tagName.toLowerCase(),
            id: element.id || undefined,
            className: typeof element.className === "string" ? element.className.slice(0, 80) : undefined,
            text: (element.textContent || "").trim().slice(0, 36),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            width: Math.round(rect.width),
            clientWidth: element.clientWidth,
            scrollWidth: element.scrollWidth,
          };
        });
        return {
          viewport,
          document: details.slice(0, 2),
          offenders: details
            .filter((element) => element.scrollWidth > element.clientWidth + 1 || element.right > viewport + 1 || element.left < -1)
            .slice(0, 12),
        };
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, "horizontal overflow at " + width + "px: " + JSON.stringify(overflowDetails)).toBe(false);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const theme = page.getByRole("button", { name: /Color theme:/ });
    await theme.click(); await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await theme.click(); await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("html")).toHaveClass(/theme-dark/);
    const footerBgDark = await page.locator("footer").evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(footerBgDark).not.toBe("rgb(244, 243, 240)");
    await theme.click(); await expect(page.locator("html")).toHaveAttribute("data-theme", "system");

    await page.goto("/catalogue");
    for (const width of [320, 360, 390, 430, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const catOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(catOverflow, `catalogue overflow at ${width}px`).toBe(false);
    }

    await page.goto("/brand/mr-cook?q=Silky");
    await expect(page.getByRole("heading", { name: "Mr. Cook Products" })).toBeVisible();
    const silkyProduct = page.getByRole("link", { name: /Mr\. Cook Silky Premium Pressure Cooker/i }).first();
    await expect(silkyProduct).toBeVisible();
    await silkyProduct.click();
    await expect(page).toHaveURL(/\/product\/silky-pressure-cooker$/);
    await expect(page.getByRole("heading", { name: "Mr. Cook Silky Premium Pressure Cooker" })).toBeVisible();
    await expect(page.getByText(/Model: MC-/)).toHaveCount(0);
    await expect(page.getByText(/Official MRP not published/i)).toBeVisible();
    await expect(page.getByText("1 / 11")).toBeVisible();
    await expect(page.getByText("Guarantee: 5 Years")).toBeVisible();
    await expect(page.getByRole("link", { name: /Official Hawkins Listing/i })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /All Cookbooks/i })).toHaveCount(0);
    for (const width of [320, 360, 390, 430, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const detailOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(detailOverflow, `product detail overflow at ${width}px`).toBe(false);
    }
    const productLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    const productJsonLd = productLd.map((entry) => JSON.parse(entry)).find((entry) => entry["@type"] === "Product");
    expect(productJsonLd).toBeTruthy();
    expect(productJsonLd).not.toHaveProperty("sku");
    expect(productJsonLd).not.toHaveProperty("mpn");
    const mrcookPurchaseControls = page.locator("button, a").filter({hasText:/add to cart|checkout|buy now|shopping cart/i});
    await expect(mrcookPurchaseControls).toHaveCount(0);
  });

  test("responsive product basket supports add, quantity adjustments, reload persistence, and unlisted item cleanup", async ({
    page,
  }) => {
    await page.goto("/catalogue?q=FSS40");
    const addButtons = page.getByRole("button", { name: /^Add .* to basket$/i });
    await expect(addButtons.first()).toBeVisible();
    await addButtons.first().click();

    await expect(
      page.getByRole("link", { name: /Product basket \(1 item\)/i }).first()
    ).toBeVisible();

    const incCardBtn = page.getByRole("button", { name: /^Increase quantity of /i }).first();
    await incCardBtn.click();
    await expect(
      page.getByRole("link", { name: /Product basket \(2 items\)/i }).first()
    ).toBeVisible();

    // Add a second distinct product from its detail page
    await page.goto("/product/silky-pressure-cooker");
    await page.getByRole("button", { name: /Add Mr\. Cook Silky Premium Pressure Cooker to basket/i }).click();
    await expect(page.getByRole("link", { name: /View basket \(3\)/i })).toBeVisible();

    // Persists across full reload without login
    await page.reload();
    await expect(
      page.getByRole("link", { name: /Product basket \(3 items\)/i }).first()
    ).toBeVisible();

    // Open /basket and test all 7 viewport widths plus quantity/remove/clear controls
    await page.goto("/basket");
    await expect(page.getByRole("heading", { name: "Product Basket" })).toBeVisible();
    await expect(page.getByText(/Futura Stainless Steel/i).first()).toBeVisible();
    await expect(page.getByText(/Mr\. Cook Silky Premium Pressure Cooker/i).first()).toBeVisible();

    for (const width of [320, 360, 390, 430, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const basketOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(basketOverflow, `basket overflow at ${width}px`).toBe(false);
    }

    // Increment FSS40 quantity to 3 via basket controls
    await page
      .getByRole("button", { name: /Increase quantity of Futura Stainless Steel/i })
      .first()
      .click();
    await expect(page.getByText(/4 items · 2 models/i)).toBeVisible();

    // Reload and confirm updated quantity persists
    await page.reload();
    await expect(page.getByText(/4 items · 2 models/i)).toBeVisible();

    // Ensure no commerce / checkout / registration / stock language leaks into /basket
    const basketPurchase = page.locator("button, a").filter({
      hasText: /add to cart|checkout|buy now|shopping cart/i,
    });
    await expect(basketPurchase).toHaveCount(0);

    // Simulate an item becoming drafted/removed from public catalogue by adding a draft Mr. Cook ID to storage
    await page.evaluate(() => {
      const key = "bjt_catalogue_basket_v1";
      const current = JSON.parse(window.localStorage.getItem(key) || "[]");
      current.push({
        id: "mrcook-8985160024367",
        slug: "mr-cook-caldo-1000-watt-dry-iron",
        displayName: "Mr. Cook Caldo 1000 Watt Dry Iron",
        modelCode: "",
        brand: "Mr. Cook",
        imageUrl: null,
        quantity: 2,
      });
      window.localStorage.setItem(key, JSON.stringify(current));
    });

    await page.reload();
    await expect(
      page.getByText(/1 item in your basket is no longer listed in the public catalogue/i)
    ).toBeVisible();
    await expect(page.getByText("Removed from catalogue").first()).toBeVisible();
    await page.getByRole("button", { name: /Remove unlisted item/i }).click();
    await expect(page.getByText("Removed from catalogue")).toHaveCount(0);

    // Clear remaining items and verify empty state
    await page.getByRole("button", { name: /Clear basket/i }).click();
    await expect(page.getByRole("heading", { name: /Your basket is empty/i })).toBeVisible();
  });

  test("normalized model search finds CL 50 -> CL50, product detail shows specs, manuals, comparison, and WhatsApp/Call", async ({
    page,
  }, testInfo) => {
    await page.goto("/catalogue");

    if (testInfo.project.name === "mobile") {
      await page.getByRole("button", { name: /Filters/i }).click();
      await expect(
        page.getByRole("dialog", { name: /Filter catalogue/i })
      ).toBeVisible();
      await page.getByRole("button", { name: /Close filters/i }).click();
    }

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `catalogue-${testInfo.project.name}.png`),
      fullPage: false,
    });

    // Normalized model-code search ("CL 50" resolves CL50)
    const searchInput = page.locator("#header-catalog-search");
    await searchInput.fill("CL 50");
    await searchInput.press("Enter");
    await expect(page).toHaveURL(/\/catalogue\?q=CL(\+|%20)50/);
    await expect(page.getByText("CL50").first()).toBeVisible();

    // Direct inspection of FSS40 detail page
    await searchInput.fill("FSS40");
    await searchInput.press("Enter");
    await expect(page).toHaveURL(/\/catalogue\?q=FSS40/);

    await page
      .getByRole("link", { name: /Futura Stainless Steel 4 Litre/i })
      .first()
      .click();

    await expect(page).toHaveURL(/\/product\/.*fss40/);
    await expect(page.getByText("Model: FSS40")).toBeVisible();
    await expect(page.getByText("421 x 238 x 144.8 mm")).toBeVisible();
    await expect(page.getByText("3.69 kg").first()).toBeVisible();
    await expect(page.getByText("7 mm", { exact: true }).first()).toBeVisible();
    await expect(page.getByText(/Official Manufacturer MRP/i)).toBeVisible();
    await expect(page.getByText(/written guarantee card/i)).toBeVisible();
    await expect(
      page.getByRole("link", {
        name: /Futura & Futura Stainless Steel Pressure Cooker Cookbook/i,
      })
    ).toBeVisible();
    await expect(page.getByText(/Suitable Usage/i).first()).toBeVisible();
    await expect(page.getByText(/Compare with Related Models/i)).toBeVisible();

    // Verified WhatsApp & Call buttons with configured +91 9129897487
    const waLink = page.getByRole("link", { name: /WhatsApp Bihari Ji Traders/i });
    await expect(waLink).toBeVisible();
    const waHref = await waLink.getAttribute("href");
    expect(waHref).toContain("https://wa.me/919129897487?text=");
    expect(decodeURIComponent(waHref!)).toContain("FSS40");

    const callLink = page.getByRole("link", { name: /Call \+91 9129897487/i });
    await expect(callLink).toBeVisible();
    expect(await callLink.getAttribute("href")).toBe("tel:+919129897487");

    // Zero availability/stock phrasing on product detail page
    const detailText = await page.locator("body").innerText();
    expect(detailText).not.toMatch(/\bin stock\b|\bout of stock\b|enquire for availability/i);

    const detailOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(detailOverflow).toBe(false);

    if (testInfo.project.name === "desktop") {
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, "product-fss40-desktop.png"),
        fullPage: true,
      });
    }

    // Empty search results state
    await page.goto("/catalogue?q=ZZZZ_NONEXISTENT_MODEL_999");
    await expect(
      page.getByRole("heading", { name: /No matching products found/i })
    ).toBeVisible();
  });

  test("categories including Glassware, brands, and draft-exclusion rules work cleanly", async ({
    page,
  }) => {
    await page.goto("/category/pressure-cookers");
    await expect(
      page.getByRole("heading", { name: "Pressure Cookers" })
    ).toBeVisible();

    await page.goto("/category/glassware");
    await expect(
      page.getByRole("heading", { name: "Glassware" })
    ).toBeVisible();
    await expect(page.getByText(/QPM15|QPP15/).first()).toBeVisible();

    await page.goto("/brand/miss-mary");
    await expect(
      page.getByRole("heading", { name: "Miss Mary Products" })
    ).toBeVisible();
    await expect(page.getByText("MM30").first()).toBeVisible();

    // Draft record (LIDSST20 missing official image) is NOT exposed publicly
    const draftRes = await page.goto("/product/glass-lid-tpan-2l-lidsst20");
    expect(draftRes?.status()).toBe(404);
  });

  test("sitemap.xml and robots.txt are accessible and exclude admin and drafts", async ({
    request,
  }) => {
    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain("Disallow: /admin");
    expect(robotsTxt).toContain("Disallow: /basket");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const xml = await sitemapRes.text();
    expect(xml).toContain("/catalogue");
    expect(xml).toContain("/category/glassware");
    expect(xml).not.toContain("/admin");
    expect(xml).not.toContain("lidsst20");
  });
});

test.describe("Owner-Only Admin Security & Operations", () => {
  test("unauthenticated admin routes and backups reject access and no customer signup route exists", async ({
    page,
    request,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(
      page.getByText(/Public Catalogue Visitors Do Not Need an Account/i)
    ).toBeVisible();

    const registerRes = await request.get("/register");
    expect(registerRes.status()).toBe(404);

    const apiList = await request.get("/api/admin/products");
    expect(apiList.status()).toBe(401);

    const apiBackup = await request.get("/api/admin/backup");
    expect(apiBackup.status()).toBe(401);

    const apiPatch = await request.patch("/api/admin/settings", {
      data: { storeName: "Hack" },
    });
    expect(apiPatch.status()).toBe(401);
  });

  test("owner login, taxonomy, phone validation, backup download, review queue, and audit log work end-to-end", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "Run stateful E2E on desktop project"
    );
    const ownerEmail = process.env.OWNER_EMAIL;
    const ownerPassword = process.env.OWNER_INITIAL_PASSWORD;
    test.skip(!ownerEmail || !ownerPassword, "Owner test credentials not provided");

    await page.goto("/admin/login");
    await page.locator("#owner-email").fill(ownerEmail!);
    await page.locator("#owner-password").fill(ownerPassword!);
    await page.getByRole("button", { name: /Sign in to Owner Console/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: /Catalogue overview/i })
    ).toBeVisible();

    // Ensure zero availability UI in admin dashboard
    const dashText = await page.locator("body").innerText();
    expect(dashText).not.toMatch(/Store Availability|in stock|out of stock/i);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "admin-dashboard-desktop.png"),
      fullPage: true,
    });

    // Verify authenticated JSON backup download contains complete catalogue snapshot
    const backupRes = await page.request.get("/api/admin/backup");
    expect(backupRes.status()).toBe(200);
    const backupJson = (await backupRes.json()) as {
      products?: unknown[];
      categories?: unknown[];
    };
    expect(backupJson.products?.length).toBeGreaterThanOrEqual(584);
    expect(backupJson.categories?.length).toBe(7);

    // Check Category Manager loads all 7 categories including Glassware
    await page.goto("/admin/taxonomy");
    await expect(
      page.getByRole("heading", { name: /Categories & Brand Structure/i })
    ).toBeVisible();
    await expect(page.locator('input[value="Glassware"]')).toBeVisible();

    // Reject malformed phone number '+ 9129897487' cleanly, then restore valid '+91 9129897487'
    await page.goto("/admin/settings");
    const callInput = page.locator("#call-number");
    await callInput.fill("+ 9129897487");
    await page.getByRole("button", { name: /Save Store Settings/i }).click();
    await expect(
      page.getByText(/Invalid Telephone number/i)
    ).toBeVisible();

    await callInput.fill("+91 9129897487");
    await page.getByRole("button", { name: /Save Store Settings/i }).click();
    await expect(
      page.getByText(/Store settings saved successfully/i)
    ).toBeVisible();

    // Review queue lists LIDSST20 and exposes zero availability controls
    await page.goto("/admin/products?reviewOnly=1");
    await expect(page.getByText("LIDSST20").first()).toBeVisible();
    const productsAdminText = await page.locator("body").innerText();
    expect(productsAdminText).not.toMatch(/All Availability|In Stock|Out of Stock/i);

    // Audit log records settings update
    await page.goto("/admin/audit");
    await expect(page.getByText("update_settings").first()).toBeVisible();

    // Sign out
    await page.getByRole("button", { name: /Sign out/i }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
