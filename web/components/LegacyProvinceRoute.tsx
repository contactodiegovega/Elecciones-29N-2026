"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

function RedirectProvince({ anchor }: { anchor: "provincia" | "calculadora" }) {
  const router = useRouter();
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("province");
    router.replace(code ? `/?province=${encodeURIComponent(code)}#${anchor}` : `/#${anchor}`);
  }, [router, anchor]);
  return <p>La calculadora está ahora en Inicio. <Link href="/" className="underline">Abrir la provincia y su calculadora</Link>.</p>;
}
export default function LegacyProvinceRoute({ anchor = "provincia" }: { anchor?: "provincia" | "calculadora" }) { return <RedirectProvince anchor={anchor} />; }
