import type { Metadata } from "next";
import LeonSpecial from "@/components/LeonSpecial";
import special from "@/public/data/leon_special.json";
import province from "@/public/data/provinces/24.json";
import { LeonSchema } from "@/lib/leon";
import { ProvinceDataSchema } from "@/lib/province";

export const metadata: Metadata = {
  title: "Especial León — El Último Diputado",
  description: "León: cómo vota una provincia que cambia según las elecciones. UPL, población y el cuarto diputado de 2023, con fuentes y una calculadora histórica.",
};
export default function LeonPage() {
  return <LeonSpecial data={LeonSchema.parse(special)} province={ProvinceDataSchema.parse(province)} />;
}
