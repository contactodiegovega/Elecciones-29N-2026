import type { Metadata } from "next";
import Porra29N from "@/components/Porra29N";

// Página local de la porra; no publica datos ni resultados.

export const metadata: Metadata = {
  title: "Porra 29N — El Último Diputado",
  description: "Introduce y guarda en tu navegador intervalos de escaños para PP, PSOE, Vox y Frente Amplio.",
};

export default function PorraPage() {
  return <Porra29N />;
}
