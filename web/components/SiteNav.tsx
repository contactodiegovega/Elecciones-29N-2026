"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export const MAIN_NAV = [
  { href: "/", label: "Inicio" },
  { href: "/provincias", label: "Provincias" },
  { href: "/participacion", label: "Participación" },
  { href: "/historico", label: "Historia electoral" },
  { href: "/leon", label: "Especial León" },
  { href: "/porra-29n", label: "Porra 29N" },
];

export default function SiteNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => href === "/" ? path === "/" : path.startsWith(href) ||
    (href === "/provincias" && ["/diputados", "/territorio", "/ultimo-escano", "/tu-provincia", "/simulador", "/que-pasaria-si"].some(p => path.startsWith(p)));
  return <>
    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="nav-principal" className="ml-auto min-h-11 rounded-lg border border-line px-4 py-2 text-sm font-semibold lg:hidden">{open ? "Cerrar menú" : "Menú"}</button>
    <nav id="nav-principal" aria-label="Principal" onKeyDown={e => { if (e.key === "Escape") { setOpen(false); document.querySelector<HTMLButtonElement>('[aria-controls="nav-principal"]')?.focus(); } }} className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 pb-2 text-base lg:ml-auto lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-0.5 lg:pb-0 lg:text-sm`}>
      {MAIN_NAV.map(n => <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={active(n.href) ? "page" : undefined}
        className={`flex min-h-11 items-center rounded-lg px-3 py-2 font-medium transition ${active(n.href) ? "bg-ink text-white" : "text-stone-700 hover:bg-stone-100"}`}>{n.label}</Link>)}
    </nav>
  </>;
}
