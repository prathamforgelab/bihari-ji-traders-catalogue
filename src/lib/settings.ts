import { eq } from "drizzle-orm";
import { db, siteSettings, type SiteSettingsRow } from "@/db";

export const DEFAULT_SITE_SETTINGS: Omit<SiteSettingsRow, "updatedAt"> = {
  id: "default",
  storeName: "Bihari Ji Traders",
  locationText:
    "69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh, India",
  streetAddress:
    "69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh, India",
  publicEmail: null,
  whatsappNumber: "+91 9129897487",
  callNumber: "+91 9129897487",
  logoUrl: null,
  announcementText:
    "Bihari Ji Traders — Official Hawkins, Futura, Miss Mary & Quik Product Catalogue • Kanpur Nagar",
  heroTitle: "Explore the Complete Hawkins Kitchen Range",
  heroSubtitle:
    "Browse pressure cookers, cookware, kitchen electricals, gas stoves, glassware, and genuine spare parts with verified specifications, official MRP, and product manuals.",
  heroCtaLabel: "Explore catalogue",
  aboutSummary:
    "Bihari Ji Traders (69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh) serves household cooks and trade dealers with the complete product catalogue from Hawkins Cookers Limited.",
  businessHours: "12 PM – 10 PM",
};

export async function getSiteSettings(): Promise<SiteSettingsRow> {
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, "default"))
      .limit(1);
    if (rows[0]) return rows[0];
  } catch {
    // Table may not exist yet during early build/bootstrap
  }
  return {
    ...DEFAULT_SITE_SETTINGS,
    updatedAt: new Date().toISOString(),
  };
}
