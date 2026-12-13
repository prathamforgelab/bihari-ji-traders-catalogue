"use client";
import React,{useState} from "react";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {Heart,MapPin,Menu,Search,X} from "lucide-react";
import type {CategorySummary} from "@/lib/catalog-queries";
import {useSavedShortlist} from "./SavedShortlistContext";
import {ThemeToggle} from "./ThemeToggle";
interface SiteHeaderProps {storeName:string;locationText:string;announcementText:string;logoUrl:string|null;categories:CategorySummary[];initialQuery?:string}
const links=[{href:"/",label:"Home"},{href:"/catalogue",label:"Catalogue"},{href:"/brands",label:"Brands"},{href:"/about",label:"About"}];
export function SiteHeader({storeName,locationText,announcementText,logoUrl,categories,initialQuery=""}:SiteHeaderProps){
 const router=useRouter(),pathname=usePathname(); const {items}=useSavedShortlist(); const [query,setQuery]=useState(initialQuery),[menuOpen,setMenuOpen]=useState(false);
 function search(event:React.FormEvent<HTMLFormElement>){event.preventDefault();const value=query.trim();router.push(value?"/catalogue?q="+encodeURIComponent(value):"/catalogue");setMenuOpen(false)}
 return <header className="glass-nav sticky top-0 z-40 w-full"><div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
  <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5">
   <div className="flex min-w-0 items-center gap-2.5">
    <button type="button" onClick={()=>setMenuOpen(v=>!v)} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-700 hover:bg-stone-100 md:hidden" aria-label={menuOpen?"Close navigation menu":"Open navigation menu"} aria-expanded={menuOpen}>{menuOpen?<X className="h-5 w-5"/>:<Menu className="h-5 w-5"/>}</button>
    <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={storeName+" home"}>
     {logoUrl?// eslint-disable-next-line @next/next/no-img-element
      <img src={logoUrl} alt="" className="h-9 w-9 rounded-xl object-contain"/>:<span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B91C1C] text-sm font-bold text-white" aria-hidden="true">BJ</span>}
     <span className="min-w-0 leading-tight"><span className="block truncate text-sm font-semibold tracking-tight text-stone-900 sm:text-base">{storeName}</span><span className="block truncate text-[10px] uppercase tracking-[0.12em] text-stone-500">Kitchenware catalogue</span></span>
    </Link>
   </div>
   <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">{links.map(link=>{const active=link.href==="/" ? pathname==="/" : pathname.startsWith(link.href);return <Link key={link.href} href={link.href} aria-current={active?"page":undefined} className={"rounded-full px-3 py-2 text-xs font-medium "+(active?"bg-stone-900 text-white":"text-stone-600 hover:bg-stone-100")}>{link.label}</Link>})}</nav>
   <div className="flex shrink-0 items-center gap-1"><ThemeToggle/><Link href="/saved" className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-700 hover:bg-stone-100" aria-label={"Saved products shortlist ("+items.length+" saved)"} title="Saved products"><Heart className={"h-4 w-4 "+(items.length?"fill-[#B91C1C] text-[#B91C1C]":"")}/>{items.length>0&&<span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-[#B91C1C] px-1 text-center text-[10px] font-bold leading-4 text-white">{items.length}</span>}</Link><Link href="/about#location" className="hidden h-9 w-9 items-center justify-center rounded-full text-stone-700 hover:bg-stone-100 sm:inline-flex" aria-label="Showroom location" title={locationText}><MapPin className="h-4 w-4"/></Link></div>
   <form onSubmit={search} role="search" aria-label="Search the product catalogue" className="order-3 flex w-full items-center md:order-none md:w-56 lg:w-72"><label htmlFor="header-catalog-search" className="sr-only">Search by product name, model code, or brand</label><div className="relative flex w-full items-center"><Search className="pointer-events-none absolute left-3 h-4 w-4 text-stone-400"/><input id="header-catalog-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products or model codes" className="h-10 w-full rounded-full border border-stone-200 bg-stone-50/80 pl-9 pr-16 text-xs text-stone-900 placeholder:text-stone-500 focus:border-[#B91C1C] focus:bg-white focus:outline-none"/><button className="absolute right-1 h-8 rounded-full bg-stone-900 px-3 text-[11px] font-semibold text-white">Search</button></div></form>
  </div>
  {announcementText&&<div className="hidden border-t border-stone-200/70 py-1.5 text-center text-[10px] text-stone-500 sm:block">{announcementText}</div>}
  {menuOpen&&<div className="border-t border-stone-200/80 py-3 md:hidden"><nav aria-label="Mobile category navigation" className="grid grid-cols-2 gap-2">{links.map(link=><Link key={link.href} href={link.href} onClick={()=>setMenuOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100">{link.label}</Link>)}{categories.map(cat=><Link key={cat.id} href={"/category/"+cat.slug} onClick={()=>setMenuOpen(false)} className="rounded-xl px-3 py-2 text-sm text-stone-600 hover:bg-stone-100">{cat.name}</Link>)}</nav></div>}
 </div></header>
}
