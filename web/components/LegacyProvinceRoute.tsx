import Link from "next/link";

export default function LegacyProvinceRoute({ anchor = "provincia" }: { anchor?: "provincia" | "calculadora" }) {
  const redirect = `(function(){const go=function(){const code=new URLSearchParams(location.search).get("province");location.replace("/provincias"+(code?"?province="+encodeURIComponent(code):"")+"#${anchor}");};if(document.readyState==="complete")setTimeout(go,500);else addEventListener("load",()=>setTimeout(go,500),{once:true});})();`;
  return <>
    <script dangerouslySetInnerHTML={{ __html: redirect }} />
    <p>La calculadora está ahora en Provincias. <Link href="/provincias" className="underline">Abrir la provincia y su simulador</Link>.</p>
  </>;
}
