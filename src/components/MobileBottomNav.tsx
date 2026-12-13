"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {Heart,House,Info,LayoutGrid,Tags} from "lucide-react";
const items=[
 {href:"/",label:"Home",icon:House,match:(p:string)=>p==="/"},
 {href:"/catalogue",label:"Catalogue",icon:LayoutGrid,match:(p:string)=>p.startsWith("/catalogue")||p.startsWith("/category")},
 {href:"/brands",label:"Brands",icon:Tags,match:(p:string)=>p.startsWith("/brands")||p.startsWith("/brand/")},
 {href:"/saved",label:"Saved",icon:Heart,match:(p:string)=>p.startsWith("/saved")},
 {href:"/about",label:"Store",icon:Info,match:(p:string)=>p.startsWith("/about")},
];
export function MobileBottomNav(){const path=usePathname();return <nav aria-label="Mobile navigation" className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 md:hidden">{items.map(item=>{const Icon=item.icon,active=item.match(path);return <Link key={item.href} href={item.href} aria-current={active?"page":undefined} className={"flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium "+(active?"text-[#B91C1C]":"text-stone-500")}><Icon className="h-5 w-5" aria-hidden="true"/><span>{item.label}</span></Link>})}</nav>}
