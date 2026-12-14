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
    "Bihari Ji Traders — Hawkins, Futura, Miss Mary, Quik & Mr. Cook Product Catalogue • Kanpur Nagar",
  heroTitle: "Thoughtful essentials for every kitchen.",
  heroSubtitle:
    "Explore pressure cookers, cookware, appliances, and everyday kitchen tools. Product details are linked to their source and shown when verified.",
  heroCtaLabel: "Explore catalogue",
  aboutSummary:
    "Bihari Ji Traders in Danakhori, Kanpur Nagar, presents product information from Hawkins, Futura, Miss Mary, Quik, and Mr. Cook.",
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
