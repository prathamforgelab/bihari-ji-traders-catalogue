import fs from "node:fs";
import path from "node:path";
import { db, categories, products, productImages, productSpecs, productManuals } from "@/db";

async function main() {
  const [cats, prods, imgs, specs, manuals] = await Promise.all([
    db.select().from(categories),
    db.select().from(products),
    db.select().from(productImages),
    db.select().from(productSpecs),
    db.select().from(productManuals),
  ]);

  const catNameById = new Map(cats.map((c) => [c.id, c.name]));
  const imgsByProd = new Map<string, number>();
  const specsByProd = new Map<string, number>();
  const manualsByProd = new Map<string, number>();

  let missingLocalFiles = 0;
  for (const img of imgs) {
    imgsByProd.set(img.productId, (imgsByProd.get(img.productId) ?? 0) + 1);
    if (img.url.startsWith("/media/")) {
      const diskPath = path.resolve(process.cwd(), "public", img.url.slice(1));
      if (!fs.existsSync(diskPath)) {
        missingLocalFiles++;
        if (missingLocalFiles <= 10) {
          console.error(`Missing image file on disk: ${diskPath}`);
        }
      }
    }
  }
  for (const s of specs) {
    specsByProd.set(s.productId, (specsByProd.get(s.productId) ?? 0) + 1);
  }
  for (const m of manuals) {
    manualsByProd.set(m.productId, (manualsByProd.get(m.productId) ?? 0) + 1);
  }

  const byBrand: Record<string, number> = {};
  const byCategory: Record<string, number> = {};
  let verifiedMrp = 0;
  let unverifiedMrp = 0;
  let multiImageCount = 0;
  let singleImageCount = 0;
  let zeroImageCount = 0;
  let zeroSpecsCount = 0;
  let zeroManualsCookerCookware = 0;

  for (const p of prods) {
    byBrand[p.brand] = (byBrand[p.brand] ?? 0) + 1;
    const cname = catNameById.get(p.categoryId) || p.categoryId;
    byCategory[cname] = (byCategory[cname] ?? 0) + 1;

    if (p.mrpStatus === "verified" && p.mrpPaise && p.mrpPaise > 0) verifiedMrp++;
    else unverifiedMrp++;

    const ic = imgsByProd.get(p.id) ?? 0;
    if (ic >= 3) multiImageCount++;
    else if (ic >= 1) singleImageCount++;
    else zeroImageCount++;

    if ((specsByProd.get(p.id) ?? 0) === 0) zeroSpecsCount++;
    if (
      (p.categoryId === "cat-pressure-cookers" || p.categoryId === "cat-cookware") &&
      (manualsByProd.get(p.id) ?? 0) === 0
    ) {
      zeroManualsCookerCookware++;
    }
  }

  console.log("=== CATALOGUE VERIFICATION SUMMARY ===");
  console.log(`Total products: ${prods.length}`);
  console.log("By Brand:", byBrand);
  console.log("By Category:", byCategory);
  console.log(`Verified MRP: ${verifiedMrp}, Unverified/Pending MRP: ${unverifiedMrp}`);
  console.log(
    `Images: 3-5 views=${multiImageCount}, 1-2 views=${singleImageCount}, 0 views=${zeroImageCount}`
  );
  console.log(`Missing image files on disk: ${missingLocalFiles}`);
  console.log(`Products without detail specs rows: ${zeroSpecsCount}`);
  console.log(
    `Cookers/Cookware without mapped manual: ${zeroManualsCookerCookware}`
  );

  if (missingLocalFiles > 0) {
    process.exitCode = 1;
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
