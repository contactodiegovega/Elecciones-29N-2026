"use client";
import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("provincechange", callback);
  return () => { window.removeEventListener("popstate", callback); window.removeEventListener("provincechange", callback); };
}
export function useQueryChoice(key: string, choices: string[], fallback: string) {
  const search=useSyncExternalStore(subscribe,()=>window.location.search,()=>"");
  const requested=new URLSearchParams(search).get(key);
  const value=requested && choices.includes(requested) ? requested : fallback;
  const select=(next: string)=>{
    if(!choices.includes(next)) return;
    const url=new URL(window.location.href);
    url.searchParams.set(key,next);
    window.history.replaceState(window.history.state,"",url);
    window.dispatchEvent(new Event("provincechange"));
  };
  return [value,select] as const;
}
