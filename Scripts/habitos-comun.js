// Funciones compartidas de hábitos. Se carga con: await dv.view("Git2/Scripts/habitos-comun")
// Deja en window.habitos: { leerLista, tocaHoy, limpiar, HEADING, CONFIG, DIARIO }
const CONFIG = "Git2/Hábitos.md";
const DIARIO = "Git2/Diario";
const HEADING = "🔁 Hábitos";
const DIAS = { lun: 1, mar: 2, mie: 3, mié: 3, jue: 4, vie: 5, sab: 6, sáb: 6, dom: 7 };

async function leerLista() {
  const f = app.vault.getAbstractFileByPath(CONFIG);
  if (!f) return [];
  const txt = await app.vault.cachedRead(f);
  const lista = [];
  for (const linea of txt.split("\n")) {
    const m = linea.match(/^\s*[-*]\s+(?!\[)([^|]+?)\s*\|\s*(.+)$/);
    if (!m) continue;
    const dias = m[2].toLowerCase().trim();
    const set = dias.includes("diario") ? [1, 2, 3, 4, 5, 6, 7]
      : dias.split(/[,\s]+/).map(d => DIAS[d.trim()]).filter(Boolean);
    lista.push({ nombre: m[1].trim(), dias: set });
  }
  return lista;
}
const tocaHoy = (h, fecha) => h.dias.includes(fecha.weekday);
const limpiar = t => t.replace(/[✅➕⏳📅🛫❌]\s*\d{4}-\d{2}-\d{2}/gu, "").replace(/\s+/g, " ").trim();

window.habitos = { leerLista, tocaHoy, limpiar, HEADING, CONFIG, DIARIO };
