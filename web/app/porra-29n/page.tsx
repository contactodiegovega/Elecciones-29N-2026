
import type { Metadata } from "next";
import Porra29N from "@/components/Porra29N";

export const metadata: Metadata = {
  title: "Porra electoral 29N — El Último Diputado",
  description: "Porra electoral para las elecciones generales del 29N.",
};

const miPorra = [
  { nombre: "PP", intervalo: "122–140", color: "#2161CE" },
  { nombre: "PSOE", intervalo: "98–133", color: "#E30613" },
  { nombre: "Vox", intervalo: "51–80", color: "#55B52A" },
  { nombre: "Frente Amplio", intervalo: "5–13", color: "#AA18B0" },
];

export default function PorraPage() {
  return (
    <>
      {/* SECCIÓN 1: MI PORRA */}
      <section className="mb-8 rounded-2xl border bg-white p-6">
        <h2 className="text-2xl font-bold text-slate-900">
          Mi porra para el 29N
        </h2>

        <p className="mt-2 text-slate-600">
          Estos son mis intervalos de diputados para las elecciones generales.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {miPorra.map((partido) => (
            <div
              key={partido.nombre}
              className="rounded-xl border bg-white p-5"
              style={{ borderTop: `4px solid ${partido.color}` }}
            >
              <h3
                className="font-bold"
                style={{ color: partido.color }}
              >
                {partido.nombre}
              </h3>

              <p className="mt-5 text-3xl font-extrabold text-slate-900">
                {partido.intervalo}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                diputados
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECCIÓN 2: HAZ TU PORRA */}
      <Porra29N />
    </>
  );
}
