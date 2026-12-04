// Herramientas creativas compartidas. Se carga con: await dv.view("Scripts/ideas-comun")
// Deja en window.ideas: { pool, preguntas, azar, crearNota, fragmento }
const TIPOS = ["ensayo", "poema", "idea", "estudio", "nota", "diario"];

// Notas con contenido propio (sin plantillas, mapas, etiquetas, tareas ni proyectos)
const pool = dv => dv.pages().where(p =>
  TIPOS.includes(p.tipo) &&
  !p.file.path.includes("5 - Template") &&
  !p.file.path.includes(".trash"));

// Generador pseudoaleatorio con semilla (para que el "del día" no cambie en todo el día)
function azar(semilla) {
  let h = 2166136261;
  for (const c of String(semilla)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6D2B79F5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Texto limpio de una nota (sin propiedades, código ni sintaxis de enlaces)
async function cuerpo(path) {
  const f = app.vault.getAbstractFileByPath(path);
  if (!f) return "";
  const txt = await app.vault.cachedRead(f);
  return txt
    .replace(/^---[\s\S]*?\n---\n?/, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[\[[^\]]*\]\]/g, "")
    .replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "");
}

async function fragmento(path, max = 170) {
  const t = (await cuerpo(path))
    .split("\n")
    .filter(l => l.trim() && !/^\s*(#|- \[|>|\|)/.test(l))
    .join(" ")
    .replace(/[*_=]{1,3}/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > max ? t.slice(0, max).replace(/\s+\S*$/, "") + "…" : t;
}

// Todas las preguntas escritas en tus notas: [{ texto, path, nombre }]
async function preguntas(dv) {
  if (window.ideas?._cache && Date.now() - window.ideas._cacheT < 60000) return window.ideas._cache;
  const salida = [];
  const vistos = new Set();
  for (const p of pool(dv)) {
    const texto = await cuerpo(p.file.path);
    for (const linea of texto.split("\n")) {
      if (/^\s*(#|- \[)/.test(linea) || !linea.includes("?")) continue;
      const limpia = linea.replace(/^\s*[-*>]\s*/, "").replace(/[*_=]{1,3}/g, "");
      const partes = limpia.match(/[^.!?¡\n]*\?+/g) ?? [];
      for (let q of partes) {
        q = q.replace(/¿/g, "").replace(/^[\s,;:"“”'-]+/, "").replace(/\?+$/, "").trim();
        if (q.length > 160) q = q.slice(q.lastIndexOf(",", q.length - 40) + 1).trim();
        if (q.length < 12 || q.length > 200 || q.split(" ").length < 3) continue;
        q = "¿" + q.charAt(0).toUpperCase() + q.slice(1) + "?";
        const clave = q.toLowerCase();
        if (vistos.has(clave)) continue;
        vistos.add(clave);
        salida.push({ texto: q, path: p.file.path, nombre: p.file.name });
      }
    }
  }
  window.ideas._cache = salida;
  window.ideas._cacheT = Date.now();
  return salida;
}

// Crea una nota con nombre libre en la carpeta y la abre
async function crearNota(carpeta, base, contenido) {
  const seguro = base.replace(/[\\/:*?"<>|#^[\]]/g, "").replace(/\s+/g, " ").trim().slice(0, 80) || "Nueva idea";
  let ruta = `${carpeta}/${seguro}.md`, i = 2;
  while (app.vault.getAbstractFileByPath(ruta)) ruta = `${carpeta}/${seguro} ${i++}.md`;
  await app.vault.create(ruta, contenido);
  await app.workspace.openLinkText(ruta, "", false, { state: { mode: "source", source: false } });
  // Modo edición con el cursor al final (si no, hereda el modo lectura de Home)
  { const leaf = app.workspace.getMostRecentLeaf?.() ?? app.workspace.activeLeaf;
    const v = leaf?.getViewState();
    if (v?.type == "markdown" && v.state?.mode == "preview") await leaf.setViewState({ ...v, state: { ...v.state, mode: "source", source: false } });
    const ed = leaf?.view?.editor;
    if (ed) { ed.focus(); ed.setCursor({ line: ed.lastLine(), ch: ed.getLine(ed.lastLine()).length }); } }
}

window.ideas = { ...(window.ideas ?? {}), pool, preguntas, azar, crearNota, fragmento };
