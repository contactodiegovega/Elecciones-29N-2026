import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";
import Porra29N from "@/components/Porra29N";
import { PorraEditorialSchema, type PorraEditorial } from "@/lib/porra-editorial";

// Página local de la porra; no publica datos ni resultados.

export const metadata: Metadata = {
  title: "Porra electoral 29N — El Último Diputado",
  description: "Introduce y guarda en tu navegador intervalos de escaños para PP, PSOE, Vox y Frente Amplio.",
};

export default function PorraPage() {
  const allowEditorialIntervals = process.env.ELECTIONS_INTERNAL_REVIEW === "1" || process.env.NODE_ENV === "development";
  const editorial: PorraEditorial | null = allowEditorialIntervals
    ? PorraEditorialSchema.parse(JSON.parse(readFileSync(path.join(process.cwd(), "../config/porra_editorial_reference.json"), "utf8")))
    : null;
  return <Porra29N editorial={editorial} />;
}
