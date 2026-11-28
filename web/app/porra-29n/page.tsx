
import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";

import MiPorra from "@/components/MiPorra";
import Porra29N from "@/components/Porra29N";
import {
  PorraEditorialSchema,
  type PorraEditorial,
} from "@/lib/porra-editorial";

export const metadata: Metadata = {
  title: "Porra electoral 29N — El Último Diputado",
  description:
    "Introduce y guarda en tu navegador intervalos de escaños para PP, PSOE, Vox y Frente Amplio.",
};

export default function PorraPage() {
  const editorialData = PorraEditorialSchema.parse(
    JSON.parse(
      readFileSync(
        path.join(process.cwd(), "lib/porra_personal_config.json"),
        "utf8"
      )
    )
  );

  const localReview =
    process.env.LOCAL_REVIEW === "1" &&
    !process.env.VERCEL &&
    !process.env.NETLIFY &&
    !process.env.PUBLIC_RELEASE;

  const allowEditorialIntervals =
    process.env.ELECTIONS_INTERNAL_REVIEW === "1" ||
    process.env.NODE_ENV === "development" ||
    localReview ||
    editorialData.public_release_authorized;

  const editorial: PorraEditorial | null =
    allowEditorialIntervals ? editorialData : null;

  return (
    <>
      {editorial && <MiPorra />}
      <Porra29N />
    </>
  );
}
