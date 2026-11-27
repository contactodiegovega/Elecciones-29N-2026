import { z } from "zod";
import type { ProvinceData } from "./province";
import type { LabelRow } from "./types";

export const UplStudyCategoryKeySchema = z.enum([
  "abstencion", "psoe", "pp", "vox", "frenteAmplio", "podemos", "sumar", "upl",
  "alantre", "prepal", "otras", "blanco", "nulo", "indecision",
]);
export const UplStudyCategorySchema = z.object({
  key: UplStudyCategoryKeySchema,
  label: z.string(),
  n2023: z.number().int().nonnegative(),
  pct2023: z.number().min(0).max(100).nullable(),
  low2023: z.number().min(0).max(100).nullable(),
  high2023: z.number().min(0).max(100).nullable(),
  n2026: z.number().int().nonnegative(),
  pct2026: z.number().min(0).max(100).nullable(),
  low2026: z.number().min(0).max(100).nullable(),
  high2026: z.number().min(0).max(100).nullable(),
});
export const UplStudySchema = z.object({
  id: z.literal("cis3550-upl-leon"),
  classification: z.literal("internal_review_only"),
  source: z.object({
    title: z.string(), institution: z.string(), study_number: z.number().int(),
    url: z.url(), published_at: z.string(), fieldwork_start: z.string(), fieldwork_end: z.string(),
    download_url: z.url(), download_sha256: z.string(), codebook_sha256: z.string(),
  }),
  threshold: z.object({ min_n: z.number().int(), min_ess: z.number(), method: z.string() }),
  groups: z.object({
    general2023: z.object({ label: z.string(), variable: z.string(), code: z.number().int(), n: z.number().int(), sum_weights: z.number(), ess: z.number(), status: z.string() }),
    regional2026: z.object({ label: z.string(), variable: z.string(), code: z.number().int(), n: z.number().int(), sum_weights: z.number(), ess: z.number(), status: z.string() }),
  }),
  categories: z.array(UplStudyCategorySchema),
  sensitivity: z.array(z.object({ weight: z.string(), psoe: z.number(), pp: z.number(), upl: z.number(), indecision: z.number() })),
  limitations: z.array(z.string()),
  not_measured: z.array(z.string()),
}).superRefine((study, ctx) => {
  if (study.categories.reduce((sum, c) => sum + c.n2023, 0) !== study.groups.general2023.n ||
      study.categories.reduce((sum, c) => sum + c.n2026, 0) !== study.groups.regional2026.n) {
    ctx.addIssue({ code: "custom", message: "Las categorías UPL no cuadran con el tamaño de los subgrupos." });
  }
});
export type UplStudy = z.infer<typeof UplStudySchema>;

export const UPL_BASES = {
  general2023: {
    label: "Votos UPL en generales de 2023",
    short: "Generales 2023",
    votes: 22675,
    election: "2023-07-23",
    note: "Sustituye los 22.675 votos UPL reales por el reparto hipotético.",
  },
  regional2026: {
    label: "Votos UPL en autonómicas de 2026",
    short: "Autonómicas 2026",
    votes: 48931,
    election: "2026-03-15",
    note: "Bloque hipotético de otra convocatoria: no es comparable con el censo general.",
  },
} as const;
export type UplBaseKey = keyof typeof UPL_BASES;

export const UPL_DESTINATIONS = [
  { key: "psoe", label: "PSOE", color: "#E30613", kind: "candidacy" },
  { key: "pp", label: "PP", color: "#1B5FCC", kind: "candidacy" },
  { key: "vox", label: "Vox", color: "#5CB531", kind: "candidacy" },
  { key: "frenteAmplio", label: "Frente Amplio", color: "#71409a", kind: "candidacy" },
  { key: "podemos", label: "Podemos", color: "#8E44AD", kind: "candidacy" },
  { key: "alantre", label: "Proyecto Alantre", color: "#B45309", kind: "candidacy" },
  { key: "prepal", label: "PREPAL", color: "#0F766E", kind: "candidacy" },
  { key: "otras", label: "Otras candidaturas", color: "#57534e", kind: "other" },
  { key: "abstencion", label: "Abstención", color: "#a8a29e", kind: "nonvote" },
  { key: "blanco", label: "Voto en blanco", color: "#78716c", kind: "blank" },
  { key: "indecision", label: "Indecisión / no determinada", color: "#d6d3d1", kind: "nonvote" },
] as const;
export type UplDestinationKey = (typeof UPL_DESTINATIONS)[number]["key"];
export type UplPercentages = Record<UplDestinationKey, number>;
export type UplVotes = Record<UplDestinationKey, number>;

export function emptyUplPercentages(): UplPercentages {
  return Object.fromEntries(UPL_DESTINATIONS.map(d => [d.key, 0])) as UplPercentages;
}

export function uplPercentageTotal(percentages: UplPercentages) {
  const total = UPL_DESTINATIONS.reduce((sum, d) => sum + Math.round(percentages[d.key]), 0);
  return { total, remaining: 100 - total, complete: total === 100 };
}

export function uplVotes(baseVotes: number, percentages: UplPercentages): UplVotes {
  if (!Number.isSafeInteger(baseVotes) || baseVotes < 0) throw new Error("La base de votos UPL debe ser un entero no negativo.");
  if (uplPercentageTotal(percentages).total > 100) throw new Error("El reparto hipotético no puede superar el 100 %.");
  const votes = Object.fromEntries(UPL_DESTINATIONS.map(d => [d.key, Math.round(baseVotes * percentages[d.key] / 100)])) as UplVotes;
  const assigned = UPL_DESTINATIONS.reduce((sum, d) => sum + votes[d.key], 0);
  const residual = baseVotes - assigned;
  if (residual !== 0) {
    const largest = [...UPL_DESTINATIONS].sort((a, b) => votes[b.key] - votes[a.key] || a.key.localeCompare(b.key))[0];
    votes[largest.key] += residual;
  }
  return votes;
}

const MATCHERS: Partial<Record<UplDestinationKey, RegExp>> = {
  psoe: /PSOE|PARTIDO SOCIALISTA OBRERO ESPAÑOL/i,
  pp: /\bPP\b|PARTIDO POPULAR/i,
  vox: /VOX/i,
  frenteAmplio: /FRENTE AMPLIO|\(FA\)/i,
  podemos: /PODEMOS/i,
  alantre: /ALANTRE/i,
  prepal: /PREPAL|REGIONALISTA DEL PAIS LEON/i,
};
const UPL_MATCHER = /U\.?P\.?L\.?|UNIÓN DEL PUEBLO LEONÉS|UNION DEL PUEBLO LEONES/i;

export function isPrimaryCandidacy(label: string) {
  return Object.values(MATCHERS).some(pattern => pattern.test(label)) || UPL_MATCHER.test(label);
}

function partyFor(label: string) {
  if (MATCHERS.psoe?.test(label)) return "PSOE";
  if (MATCHERS.pp?.test(label)) return "PP";
  if (MATCHERS.vox?.test(label)) return "VOX";
  return null;
}

function colorFor(label: string) {
  if (MATCHERS.frenteAmplio?.test(label)) return "#71409a";
  if (MATCHERS.podemos?.test(label)) return "#8E44AD";
  if (MATCHERS.alantre?.test(label)) return "#B45309";
  if (MATCHERS.prepal?.test(label)) return "#0F766E";
  return "#737373";
}

export type UplScenario = {
  key: string;
  label: string;
  baseLabel: string;
  baseElection: string;
  baseVotes: number;
  rows: LabelRow[];
  initialBlank: number;
  colors: Record<string, string>;
  audit: {
    removedUplVotes: number;
    assignedToCandidacies: number;
    blankVotesAdded: number;
    abstentionVotes: number;
    unassignedVotes: number;
    poolVotes: number;
    validVotes: number;
    otherTarget: string | null;
  };
};

export function buildUplScenario({ province, candidates, baseKey, percentages, otherTarget = "" }: {
  province: ProvinceData; candidates: string[]; baseKey: UplBaseKey; percentages: UplPercentages; otherTarget?: string;
}): UplScenario {
  if (!uplPercentageTotal(percentages).complete) throw new Error("El reparto hipotético debe sumar exactamente el 100 %.");
  const base = UPL_BASES[baseKey];
  const votes = uplVotes(base.votes, percentages);
  const uplRow = province.rows.find(row => UPL_MATCHER.test(row.label));
  const removedUplVotes = uplRow?.v ?? 0;
  const rows = province.rows.filter(row => !UPL_MATCHER.test(row.label)).map(row => ({ ...row, s: 0, share: 0 }));
  const labels = [...new Set([...rows.map(row => row.label), ...candidates])];
  const add = (label: string, amount: number) => {
    if (amount <= 0) return;
    let row = rows.find(item => item.label === label);
    if (!row) {
      row = { p: province.code, label, party: partyFor(label), v: 0, s: 0, share: 0 };
      rows.push(row);
    }
    row.v += amount;
    row.share = 0;
  };
  let assignedToCandidacies = 0;
  for (const destination of UPL_DESTINATIONS) {
    if (destination.kind !== "candidacy" || !votes[destination.key]) continue;
    const pattern = MATCHERS[destination.key];
    const label = pattern ? labels.find(item => pattern.test(item)) : undefined;
    if (!label) throw new Error(`No hay una candidatura proclamada para ${destination.label}.`);
    add(label, votes[destination.key]);
    assignedToCandidacies += votes[destination.key];
  }
  const target = otherTarget.trim();
  if (votes.otras > 0 && target) {
    if (isPrimaryCandidacy(target)) throw new Error("Otras candidaturas debe asignarse a una lista no principal.");
    if (!labels.includes(target)) throw new Error("La candidatura elegida para otras no está proclamada.");
    add(target, votes.otras);
  }
  const initialBlank = province.turnout.votos_blancos + votes.blanco;
  const validVotes = rows.reduce((sum, row) => sum + row.v, initialBlank);
  const colors = {
    ...province.colors,
    ...Object.fromEntries(candidates.map(label => [label, colorFor(label)])),
    ...Object.fromEntries(rows.map(row => [row.label, province.colors[row.label] ?? colorFor(row.label)])),
  };
  return {
    key: `${baseKey}-${rows.map(row => `${row.label}:${row.v}`).join("|")}-${initialBlank}`,
    label: `Escenario UPL · ${base.short}`,
    baseLabel: base.label,
    baseElection: base.election,
    baseVotes: base.votes,
    rows,
    initialBlank,
    colors,
    audit: {
      removedUplVotes,
      assignedToCandidacies: assignedToCandidacies + (votes.otras > 0 && target ? votes.otras : 0),
      blankVotesAdded: votes.blanco,
      abstentionVotes: votes.abstencion + votes.indecision,
      unassignedVotes: votes.otras > 0 && target ? 0 : votes.otras,
      poolVotes: base.votes,
      validVotes,
      otherTarget: votes.otras > 0 && target ? target : null,
    },
  };
}
