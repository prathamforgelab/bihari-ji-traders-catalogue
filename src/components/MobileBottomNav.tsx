"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {House,Info,LayoutGrid,ShoppingBag,Tags} from "lucide-react";
import {useBasket} from "./BasketContext";
const items=[
 {href:"/",label:"Home",icon:House,match:(p:string)=>p==="/"},
 {href:"/catalogue",label:"Catalogue",icon:LayoutGrid,match:(p:string)=>p.startsWith("/catalogue")||p.startsWith("/category")},
 {href:"/brands",label:"Brands",icon:Tags,match:(p:string)=>p.startsWith("/brands")||p.startsWith("/brand/")},
 {href:"/basket",label:"Basket",icon:ShoppingBag,match:(p:string)=>p.startsWith("/basket"),isBasket:true},
 {href:"/about",label:"Store",icon:Info,match:(p:string)=>p.startsWith("/about")},
];
export function MobileBottomNav(){
 const path=usePathname();
 const {hydrated,totalQuantity}=useBasket();
 const basketCount=hydrated?totalQuantity:0;
 return <nav aria-label="Mobile navigation" className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 md:hidden">{items.map(item=>{const Icon=item.icon,active=item.match(path),showBadge=Boolean(item.isBasket&&basketCount>0);return <Link key={item.href} href={item.href} aria-current={active?"page":undefined} aria-label={item.isBasket?`Product basket (${basketCount} ${basketCount===1?"item":"items"})`:undefined} className={"relative flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium "+(active?"text-[#B91C1C]":"text-stone-500")}><span className="relative inline-flex"><Icon className="h-5 w-5" aria-hidden="true"/>{showBadge&&<span className="absolute -right-2 -top-1 min-w-4 rounded-full bg-[#B91C1C] px-1 text-center text-[9px] font-bold leading-4 text-white">{basketCount>99?"99+":basketCount}</span>}</span><span>{item.label}</span></Link>})}</nav>;
}
