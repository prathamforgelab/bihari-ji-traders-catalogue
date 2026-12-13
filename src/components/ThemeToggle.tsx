"use client";
import {useEffect,useState} from "react";
import {Monitor,Moon,Sun} from "lucide-react";
type ThemeMode="system"|"light"|"dark";
const modes:ThemeMode[]=["system","light","dark"];
function applyTheme(mode:ThemeMode){const root=document.documentElement;const systemDark=window.matchMedia("(prefers-color-scheme: dark)").matches;root.dataset.theme=mode;root.classList.toggle("theme-dark",mode==="dark"||(mode==="system"&&systemDark))}
export function ThemeToggle(){
 const [mode,setMode]=useState<ThemeMode>("system");
 useEffect(()=>{let saved:string|null=null;try{saved=localStorage.getItem("bjt-theme")}catch{saved=null}const initial=modes.includes(saved as ThemeMode)?saved as ThemeMode:"system";setMode(initial);applyTheme(initial);const media=window.matchMedia("(prefers-color-scheme: dark)");const change=()=>{if(initial==="system")applyTheme("system")};media.addEventListener?.("change",change);return()=>media.removeEventListener?.("change",change)},[]);
 function cycle(){const next=modes[(modes.indexOf(mode)+1)%modes.length];setMode(next);applyTheme(next);try{localStorage.setItem("bjt-theme",next)}catch{}}
 const Icon=mode==="dark"?Moon:mode==="light"?Sun:Monitor;
 return <button type="button" onClick={cycle} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-700 hover:bg-stone-100" aria-label={"Color theme: "+mode+". Activate to change."} title={"Color theme: "+mode}><Icon className="h-4 w-4" aria-hidden="true"/></button>
}
