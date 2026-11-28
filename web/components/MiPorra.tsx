
const partidos = [
  { nombre: "PP", intervalo: "122–140", color: "#2161CE" },
  { nombre: "PSOE", intervalo: "98–133", color: "#E30613" },
  { nombre: "Vox", intervalo: "51–80", color: "#55B52A" },
  { nombre: "Frente Amplio", intervalo: "5–13", color: "#AA18B0" },
];

export default function MiPorra() {
  return (
    <section className="rounded-2xl border bg-white p-6">
      <h2 className="text-2xl font-bold text-slate-900">
        Mi porra para el 29N
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Mis intervalos de diputados para las elecciones generales.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {partidos.map((partido) => (
          <div
            key={partido.nombre}
            className="rounded-xl border p-5"
            style={{ borderTop: `4px solid ${partido.color}` }}
          >
            <h3
              className="font-bold"
              style={{ color: partido.color }}
            >
              {partido.nombre}
            </h3>
            <p className="mt-5 text-3xl font-bold text-slate-900">
              {partido.intervalo}
            </p>
            <p className="text-sm text-slate-500">diputados</p>
          </div>
        ))}
      </div>
    </section>
  );
}
