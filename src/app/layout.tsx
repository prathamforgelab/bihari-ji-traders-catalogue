import type {Metadata} from "next";
import {BasketProvider} from "@/components/BasketContext";
import {SavedShortlistProvider} from "@/components/SavedShortlistContext";
import "./globals.css";
const siteUrl=process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/,"")||"https://biharijitraders.com";
export const metadata:Metadata={metadataBase:new URL(siteUrl),title:{default:"Bihari Ji Traders | Kitchenware Catalogue — Kanpur",template:"%s | Bihari Ji Traders"},description:"Browse product information from Hawkins and other kitchenware brands at Bihari Ji Traders in Kanpur. Specifications and manufacturer prices are shown when verified.",openGraph:{type:"website",locale:"en_IN",siteName:"Bihari Ji Traders — Kitchenware Catalogue"},robots:{index:true,follow:true}};
const themeScript='(function(){try{var t=localStorage.getItem("bjt-theme");t=t==="light"||t==="dark"?t:"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=t;document.documentElement.classList.toggle("theme-dark",d)}catch(e){document.documentElement.dataset.theme="system"}})()';
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en" data-theme="system" data-scroll-behavior="smooth" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeScript}}/></head><body className="min-h-screen bg-[var(--page-bg)] text-[var(--ink)] antialiased"><BasketProvider><SavedShortlistProvider>{children}</SavedShortlistProvider></BasketProvider></body></html>}
