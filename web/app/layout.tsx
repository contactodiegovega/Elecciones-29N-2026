import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "El Último Diputado — Entiende cómo vota España",
  description: "Explora los resultados, la participación y la historia electoral de cada provincia con datos oficiales, visualizaciones claras y fuentes verificables.",
  openGraph: {
    title: "Entiende cómo vota España · El Último Diputado",
    description: "Resultados, participación e historia electoral de las 52 provincias, explicados con datos oficiales.",
    type: "website",
    locale: "es_ES",
  },
  twitter: { card: "summary", title: "Entiende cómo vota España", description: "Resultados, participación e historia electoral de cada provincia con datos oficiales." },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-paper font-sans text-ink antialiased">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-2">
          Saltar al contenido
        </a>
        <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5">
            <Link href="/" className="flex items-center gap-2.5" aria-label="El Último Diputado · Inicio">
              <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
              <span className="text-lg font-extrabold leading-none tracking-tight">El Último <span className="text-accent">Diputado</span></span>
            </Link>
            <SiteNav />
          </div>
        </header>
        <main id="contenido" className="mx-auto max-w-6xl px-4 py-6 md:py-8">
          {children}
        </main>
        <footer className="mt-12 border-t border-line bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 text-xs leading-relaxed text-stone-500">
            <p className="text-base font-bold text-ink">El Último Diputado · Del voto al territorio</p>
            <p className="mt-2 max-w-4xl">
              Resultados oficiales de 2023: Ministerio del Interior y JEC. Reglas: artículo 163 de la LOREG.
              Geometría: Eurostat GISCO (© EuroGeographics). Demografía del archivo: INE (CC BY 4.0).
              Los escenarios son matemáticos e hipotéticos; no son previsiones electorales.
            </p>
            <nav aria-label="Recursos complementarios" className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {[
                ["/demografia", "Demografía"],
                ["/territorio", "Atlas histórico"],
                ["/analisis", "Más análisis"],
                ["/aprende", "Aprende D’Hondt"],
                ["/laboratorio-ml", "Laboratorio ML"],
                ["/metodologia/modelos", "Modelos"],
                ["/metodologia", "Metodología y fuentes"],
                ["/partidos", "Catálogo de candidaturas"],
              ].map(([href, label]) => <Link key={href} href={href} className="underline underline-offset-2">{label}</Link>)}
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
