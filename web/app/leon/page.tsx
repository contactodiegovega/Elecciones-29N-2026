import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";
import LeonSpecial from "@/components/LeonSpecial";
import special from "@/public/data/leon_special.json";
import province from "@/public/data/provinces/24.json";
import { LeonSchema } from "@/lib/leon";
import { ProvinceDataSchema } from "@/lib/province";
import { UplStudySchema, type UplStudy } from "@/lib/upl-analysis";

export const metadata: Metadata = {
  title: "Especial León — El Último Diputado",
  description: "León: cómo vota una provincia que cambia según las elecciones. UPL, población y el cuarto diputado de 2023, con fuentes y una calculadora histórica.",
};
export default function LeonPage() {
  const study: UplStudy | null = process.env.ELECTIONS_INTERNAL_REVIEW === "1"
    ? UplStudySchema.parse(JSON.parse(readFileSync(path.join(process.cwd(), "../archive/analysis/upl_cis3550.json"), "utf8")))
    : null;
  return <LeonSpecial data={LeonSchema.parse(special)} province={ProvinceDataSchema.parse(province)} study={study} />;
}
