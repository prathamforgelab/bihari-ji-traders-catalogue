import React from "react";
import {connection} from "next/server";
import {SiteHeader} from "@/components/SiteHeader";
import {SiteFooter} from "@/components/SiteFooter";
import {MobileBottomNav} from "@/components/MobileBottomNav";
import {getSiteSettings} from "@/lib/settings";
import {getPublicBrandOptions} from "@/lib/brand-queries";
import {getPublishedCategoriesWithCounts,type CategorySummary} from "@/lib/catalog-queries";
import {isDatabaseNotReadyError} from "@/db";
export const revalidate=300;
export default async function StorefrontLayout({children}:{children:React.ReactNode}){
 const [settings,brandOptions]=await Promise.all([getSiteSettings(),getPublicBrandOptions()]);let categories:CategorySummary[]=[];
 try{categories=await getPublishedCategoriesWithCounts()}catch(err){if(!isDatabaseNotReadyError(err))throw err;await connection()}
 return <div className="flex min-h-screen flex-col pb-20 md:pb-0"><a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-stone-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">Skip to main content</a><SiteHeader storeName={settings.storeName} locationText={settings.locationText} announcementText={settings.announcementText} logoUrl={settings.logoUrl} categories={categories}/><main id="main-content" className="flex-1">{children}</main><SiteFooter settings={settings} categories={categories} brandOptions={brandOptions}/><MobileBottomNav/></div>
}
