---
tipo: mapa
cssclasses:
  - panel-revision
  - home-dashboard
  - wide
---
```dataviewjs
// ================== Configuración ==================
const RUTAS = {
  ideas: "1 - Rough Notes",
  proyectos: "0 - Proyectos",
  plantillaProyecto: "5 - Template/Plantilla - Proyecto.md",
  plantillaRevision: "5 - Template/Plantilla - Revisión semanal.md",
  diario: "Diario",
  pendientes: "Pendientes.md",
};
const ICONOS = { personal: "🌿", escritura: "🪶", trabajo: "💼", casa: "🏠" };

// ================== Utilidades ==================
const root = dv.container;
const ahora = window.moment();
const hoy = dv.date("today");
const abrir = (el, path) => el.addEventListener("click", () => app.workspace.openLinkText(path, "", false, { state: { mode: "source", source: false } }));
const seccion = txt => root.createEl("div", { cls: "pr-title", text: txt });
const nombreLibre = async (carpeta, base) => {
  let n = `${carpeta}/${base}.md`, i = 2;
  while (app.vault.getAbstractFileByPath(n)) n = `${carpeta}/${base} ${i++}.md`;
  return n;
};
const rellenar = (txt, titulo) => txt
  .replace(/{{date:([^}]+)}}/g, (_, f) => window.moment().format(f))
  .replace(/{{date}}/g, window.moment().format("YYYY-MM-DD"))
  .replace(/{{title}}/g, titulo);
const crear = async (carpeta, base, contenido) => {
  if (!app.vault.getAbstractFileByPath(carpeta)) await app.vault.createFolder(carpeta);
  const ruta = await nombreLibre(carpeta, base);
  await app.vault.create(ruta, contenido);
  await app.workspace.openLinkText(ruta, "", false, { state: { mode: "source", source: false } });
  // Modo edición con el cursor al final (si no, hereda el modo lectura de Home)
  { const leaf = app.workspace.getMostRecentLeaf?.() ?? app.workspace.activeLeaf;
    const v = leaf?.getViewState();
    if (v?.type == "markdown" && v.state?.mode == "preview") await leaf.setViewState({ ...v, state: { ...v.state, mode: "source", source: false } });
    const ed = leaf?.view?.editor;
    if (ed) { ed.focus(); ed.setCursor({ line: ed.lastLine(), ch: ed.getLine(ed.lastLine()).length }); } }
};
const desdePlantilla = async (plantilla, carpeta, base) => {
  const f = app.vault.getAbstractFileByPath(plantilla);
  const txt = f ? await app.vault.read(f) : "";
  await crear(carpeta, base, rellenar(txt, base));
};

// ================== Saludo ==================
const h = ahora.hour();
const saludo = h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
const head = root.createDiv({ cls: "hd-head" });
head.createDiv({ cls: "hd-hello", text: saludo });
head.createDiv({ cls: "hd-date", text: ahora.clone().locale("es").format("dddd D [de] MMMM, YYYY") });

// ================== Acciones rápidas ==================
const acciones = [
  ["🌱", "Nueva idea", () => crear(RUTAS.ideas, "Nueva idea",
      `---\ncreado: ${ahora.format("YYYY-MM-DD")}\ntipo: idea\nestado: semilla\ntemas: \n---\n## La idea\n\n\n## ¿Por qué me interesa?\n\n\n## Siguiente paso\n- \n`)],
  ["🚀", "Nuevo proyecto", () => desdePlantilla(RUTAS.plantillaProyecto, RUTAS.proyectos, "Nuevo proyecto")],
  ["📅", "Nota de hoy", () => (app.commands.executeCommandById("daily-notes"), setTimeout(() => { const l = app.workspace.getMostRecentLeaf?.() ?? app.workspace.activeLeaf; const v = l?.getViewState(); if (v?.type == "markdown" && v.state?.mode == "preview") l.setViewState({ ...v, state: { ...v.state, mode: "source", source: false } }); }, 400))],
  ["🗓️", "Revisión semanal", async () => {
      const ruta = `${RUTAS.diario}/Revisión semanal ${ahora.format("GGGG-[W]WW")}.md`;
      if (app.vault.getAbstractFileByPath(ruta)) return app.workspace.openLinkText(ruta, "", false, { state: { mode: "source", source: false } });
      const f = app.vault.getAbstractFileByPath(RUTAS.plantillaRevision);
      const txt = f ? await app.vault.read(f) : "";
      if (!app.vault.getAbstractFileByPath(RUTAS.diario)) await app.vault.createFolder(RUTAS.diario);
      await app.vault.create(ruta, rellenar(txt, "Revisión semanal"));
      app.workspace.openLinkText(ruta, "", false, { state: { mode: "source", source: false } });
  }],
  ["📊", "Hábitos", () => app.workspace.openLinkText("Panel de hábitos", "", false)],
  ["🧭", "Panel de revisión", () => app.workspace.openLinkText("Panel de revisión", "", false)],
  ["💼", "Trabajo", () => app.workspace.openLinkText("Tablero de trabajo", "", false)],
  ["🗂️", "Proyectos", () => app.workspace.openLinkText("Tablero de proyectos", "", false)],
  ["🗺️", "Índice", () => app.workspace.openLinkText("Índice", "", false)],
];
const bar = root.createDiv({ cls: "hd-actions" });
for (const [ico, txt, fn] of acciones) {
  const b = bar.createEl("button", { cls: "hd-btn" });
  b.createSpan({ cls: "hd-ico", text: ico });
  b.createSpan({ text: txt });
  b.addEventListener("click", fn);
}

// ================== Datos ==================
const notas = dv.pages().where(p =>
  !p.file.path.includes("5 - Template") && !p.file.path.includes(".trash") &&
  !["mapa", "etiqueta", "tareas"].includes(p.tipo));
const escritos = notas.where(p => ["ensayo", "poema", "idea", "estudio", "nota", "diario"].includes(p.tipo));
const delMes = escritos.where(p => p.creado && dv.date(p.creado) && dv.date(p.creado) >= hoy.startOf("month"));
const proyectos = dv.pages(`"${RUTAS.proyectos}"`).where(p => p.tipo == "proyecto");
const activos = proyectos.where(p => p.estado == "activo").sort(p => p.revisar ?? hoy.plus({ years: 9 }));
const pendientesPage = dv.page(RUTAS.pendientes);
const tareasP = pendientesPage ? pendientesPage.file.tasks.where(t => !t.completed && !t.text.includes("🔁") && t.text.replace(/[➕🛫⏳📅✅]\s*\d{4}-\d{2}-\d{2}/gu, "").trim()) : [];
const semillas = notas.where(p => p.estado == "semilla");

// ================== Indicadores ==================
const kpis = root.createDiv({ cls: "pr-kpis" });
const kpi = (label, valor, extra, path) => {
  const k = kpis.createDiv({ cls: "pr-kpi" + (path ? " hd-click" : "") });
  k.createDiv({ cls: "pr-kpi-label", text: label });
  const v = k.createDiv({ cls: "pr-kpi-value", text: String(valor) });
  if (extra) v.createEl("small", { text: extra });
  if (path) abrir(k, path);
};
kpi("Escritos este mes", delMes.length, ` de ${escritos.length}`);
kpi("Proyectos activos", activos.length, " / 3", "Panel de revisión");
kpi("Pendientes", tareasP.length, "", RUTAS.pendientes);
kpi("Semillas", semillas.length, "", "Índice");

// ================== Proyectos activos ==================
seccion("🚀 En lo que estoy trabajando");
const grid = root.createDiv({ cls: "pr-grid" });
if (!activos.length) grid.createDiv({ cls: "pr-empty", text: "Sin proyectos activos. Activa uno desde el Panel de revisión." });
for (const p of activos) {
  const area = ICONOS[String(p.area ?? "").toLowerCase()] ? String(p.area).toLowerCase() : "otra";
  const card = grid.createDiv({ cls: `pr-card hd-mini area-${area}` });
  abrir(card, p.file.path);
  const body = card.createDiv({ cls: "pr-body" });
  const top = body.createDiv({ cls: "hd-row" });
  top.createSpan({ cls: "hd-ico", text: ICONOS[area] ?? "📁" });
  top.createSpan({ cls: "pr-name", text: p.file.name });
  const tb = dv.page("0 - Proyectos/Tablero de proyectos"), et = p.etiqueta ? "#" + String(p.etiqueta).replace(/^#/, "") : null;
  const t = [...p.file.tasks.array(), ...(tb && et ? tb.file.tasks.where(x => (x.tags ?? []).includes(et) && !String(x.section?.subpath ?? "").includes("Ideas")).array() : [])];
  const hechas = t.filter(x => x.completed).length;
  const pct = t.length ? Math.round(hechas / t.length * 100) : 0;
  const b = body.createDiv({ cls: "pr-bar" }); b.createDiv().style.width = pct + "%";
  body.createDiv({ cls: "pr-small", text: `${hechas}/${t.length} pasos · ${pct}%` });
  const sig = String(p.siguiente_paso ?? "").trim();
  body.createDiv({ cls: "pr-next" + (sig ? "" : " pr-missing"), text: sig ? `→ ${sig}` : "⚠️ Falta el siguiente paso" });
}

// ================== Hábitos de hoy ==================
const rutaHoy = `${RUTAS.diario}/${ahora.format("YYYY-MM-DD")}.md`;
const notaHoy = dv.page(rutaHoy);
seccion(`🔁 Hábitos de hoy (${ahora.clone().locale("es").format("dddd")}) · toca para marcar`);
const hb = root.createDiv({ cls: "pr-chips" });
const habHoy = notaHoy ? notaHoy.file.tasks.where(t => t.section?.subpath == "🔁 Hábitos") : [];
if (!notaHoy || !habHoy.length) {
  const b = hb.createEl("button", { cls: "hd-btn", text: notaHoy ? "📅 Abrir la nota de hoy para generar tus hábitos" : "📅 Crear la nota de hoy para marcar tus hábitos" });
  b.addEventListener("click", () => notaHoy ? app.workspace.openLinkText(rutaHoy, "", false, { state: { mode: "source", source: false } }) : (app.commands.executeCommandById("daily-notes"), setTimeout(() => { const l = app.workspace.getMostRecentLeaf?.() ?? app.workspace.activeLeaf; const v = l?.getViewState(); if (v?.type == "markdown" && v.state?.mode == "preview") l.setViewState({ ...v, state: { ...v.state, mode: "source", source: false } }); }, 400)));
} else {
  const hechos = habHoy.where(t => t.completed).length;
  hb.createDiv({ cls: "pr-chip pr-muted", text: `${hechos} de ${habHoy.length}` });
  for (const t of habHoy) {
    const c = hb.createDiv({ cls: "pr-chip" + (t.completed ? " hd-done" : "") });
    c.setText((t.completed ? "✓ " : "○ ") + t.text.replace(/[✅]\s*\d{4}-\d{2}-\d{2}/u, "").trim());
    c.addEventListener("click", async () => {
      const f = app.vault.getAbstractFileByPath(rutaHoy);
      await app.vault.process(f, data => {
        const lineas = data.split("\n");
        const l = lineas[t.line] ?? "";
        lineas[t.line] = /^\s*- \[ \]/.test(l) ? l.replace("- [ ]", "- [x]") : l.replace(/- \[[xX]\]/, "- [ ]");
        return lineas.join("\n");
      });
    });
  }
  const ver = hb.createDiv({ cls: "pr-chip pr-muted", text: "📊 Panel de hábitos" });
  abrir(ver, "Panel de hábitos");
}
```

> [!todo]+ ✅ Pendientes ([[Pendientes|ver todo]])
> ```tasks
> not done
> path regex matches /^Pendientes\.md$/
> description regex matches /\S/
> is not recurring
> group by heading
> short mode
> hide task count
> ```

```dataviewjs
// ================== ✨ Para crear: choque de ideas + pregunta del día ==================
await dv.view("Scripts/ideas-comun");
const { pool, preguntas, azar, crearNota, fragmento } = window.ideas;
const root = dv.container;
const IDEAS = "1 - Rough Notes";
const hoyStr = window.moment().format("YYYY-MM-DD");
const abrir = (el, path) => el.addEventListener("click", e => { e.stopPropagation(); app.workspace.openLinkText(path, "", false, { state: { mode: "source", source: false } }); });
const boton = (padre, txt, fn) => { const b = padre.createEl("button", { cls: "hd-btn", text: txt }); b.addEventListener("click", fn); return b; };

root.createEl("div", { cls: "pr-title", text: "✨ Para crear" });
const cols = root.createDiv({ cls: "hd-cols" });

// ---------- Choque de ideas ----------
const choque = cols.createDiv({ cls: "hd-panel" });
const notas = pool(dv).where(p => p.tipo != "diario").array();
const temasDe = p => new Set([].concat(p.temas ?? []).map(t => String(t?.path ?? t)));
let tirada = 0;
const elegir = () => {
  const r = azar(`${hoyStr}#${tirada}`);
  const a = notas[Math.floor(r() * notas.length)];
  const ta = temasDe(a);
  let otras = notas.filter(b => b.file.path != a.file.path && ![...temasDe(b)].some(x => ta.has(x)));
  if (!otras.length) otras = notas.filter(b => b.file.path != a.file.path);
  return [a, otras[Math.floor(r() * otras.length)]];
};
const pintarChoque = async () => {
  choque.empty();
  choque.createDiv({ cls: "hd-panel-title", text: "🔀 Choque de ideas" });
  choque.createDiv({ cls: "pr-small", text: "Dos notas tuyas que no se conocen. ¿Qué tienen en común? ¿Qué nace si las juntas?" });
  if (notas.length < 2) return;
  const [a, b] = elegir();
  const par = choque.createDiv({ cls: "hd-pair" });
  for (const [i, n] of [a, b].entries()) {
    if (i == 1) par.createDiv({ cls: "hd-plus", text: "+" });
    const c = par.createDiv({ cls: "hd-idea" });
    c.createDiv({ cls: "pr-name", text: n.file.name });
    c.createDiv({ cls: "pr-small", text: n.tipo ?? "" });
    const frag = c.createDiv({ cls: "hd-frag" });
    fragmento(n.file.path, 140).then(t => frag.setText(t));
    abrir(c, n.file.path);
  }
  const acc = choque.createDiv({ cls: "hd-actions" });
  boton(acc, "🔀 Otra combinación", () => { tirada++; pintarChoque(); });
  boton(acc, "🌱 Crear semilla con este choque", () => crearNota(IDEAS, `Choque - ${a.file.name} + ${b.file.name}`,
    `---\ncreado: ${hoyStr}\ntipo: idea\nestado: semilla\ntemas:\n  - "[[${a.file.name}]]"\n  - "[[${b.file.name}]]"\n---\n` +
    `Choque entre [[${a.file.name}]] y [[${b.file.name}]].\n\n## ¿Qué tienen en común?\n- \n\n## ¿Qué pasa si las junto?\n- \n\n## ¿Qué idea nueva sale de aquí?\n- \n`));
};
await pintarChoque();

// ---------- Pregunta del día ----------
const caja = cols.createDiv({ cls: "hd-panel" });
const todas = await preguntas(dv);
const largas = todas.filter(q => q.texto.split(" ").length >= 6);
const qs = [...largas, ...todas.filter(q => !largas.includes(q))];
let qi = largas.length ? Math.floor(azar(`${hoyStr}?`)() * largas.length) : 0;
const pintarPregunta = () => {
  caja.empty();
  caja.createDiv({ cls: "hd-panel-title", text: "❓ Pregunta del día" });
  caja.createDiv({ cls: "pr-small", text: `Una de las ${qs.length} preguntas que te has hecho al escribir. ¿Ya tienes respuesta?` });
  if (!qs.length) { caja.createDiv({ cls: "pr-empty", text: "Aún no hay preguntas en tus notas." }); return; }
  const q = qs[qi % qs.length];
  caja.createDiv({ cls: "hd-question", text: q.texto });
  const fuente = caja.createDiv({ cls: "pr-small hd-source", text: `— de “${q.nombre}”` });
  abrir(fuente, q.path);
  const acc = caja.createDiv({ cls: "hd-actions" });
  boton(acc, "🔀 Otra pregunta", () => { qi = (qi + 1 + Math.floor(Math.random() * (qs.length - 1))) % qs.length; pintarPregunta(); });
  boton(acc, "✍️ Escribir sobre esto", () => crearNota(IDEAS, `Respuesta - ${q.texto.replace(/[¿?]/g, "").slice(0, 60)}`,
    `---\ncreado: ${hoyStr}\ntipo: ensayo\nestado: semilla\ntemas:\n  - "[[${q.nombre}]]"\n---\n> ${q.texto}\n> — [[${q.nombre}]]\n\n`));
  const ver = boton(acc, "📚 Todas", () => app.workspace.openLinkText("Banco de preguntas", "", false));
};
pintarPregunta();
```

```dataviewjs
// ================== Utilidades ==================
const root = dv.container;
const hoy = dv.date("today");
const abrir = (el, path) => el.addEventListener("click", () => app.workspace.openLinkText(path, "", false, { state: { mode: "source", source: false } }));
const seccion = (padre, txt) => padre.createEl("div", { cls: "pr-title", text: txt });
const rel = d => d.setLocale("es").toRelative();
const notas = dv.pages().where(p =>
  !p.file.path.includes("5 - Template") && !p.file.path.includes(".trash") &&
  !["mapa", "etiqueta", "tareas"].includes(p.tipo));

const cols = root.createDiv({ cls: "hd-cols" });
const izq = cols.createDiv(), der = cols.createDiv();

// ================== Sigue escribiendo ==================
seccion(izq, "✍️ Sigue escribiendo (borradores)");
const borr = notas.where(p => p.estado == "borrador").sort(p => p.file.mtime, "desc").limit(5);
const lb = izq.createDiv({ cls: "pr-activity" });
if (!borr.length) lb.createDiv({ cls: "pr-empty", text: "No hay borradores abiertos." });
for (const n of borr) {
  const r = lb.createDiv({ cls: "pr-row" });
  r.createSpan({ text: n.file.name });
  r.createSpan({ cls: "pr-small", text: `${n.tipo ?? ""} · ${rel(n.file.mtime)}` });
  abrir(r, n.file.path);
}

// ================== Recientes ==================
seccion(der, "🕒 Editadas recientemente");
const rec = notas.sort(p => p.file.mtime, "desc").limit(6);
const lr = der.createDiv({ cls: "pr-activity" });
for (const n of rec) {
  const r = lr.createDiv({ cls: "pr-row" });
  r.createSpan({ text: (n.tipo == "proyecto" ? "🚀 " : "📝 ") + n.file.name });
  r.createSpan({ cls: "pr-small", text: rel(n.file.mtime) });
  abrir(r, n.file.path);
}

// ================== Mapa de escritura ==================
const SEMANAS = 20;
const conteo = {};
for (const n of notas) {
  const d = n.creado ? dv.date(n.creado) : null;
  if (d) { const k = d.toFormat("yyyy-MM-dd"); conteo[k] = (conteo[k] ?? 0) + 1; }
}
const inicio = hoy.minus({ weeks: SEMANAS - 1 }).startOf("week");
const total = Object.entries(conteo).filter(([k]) => k >= inicio.toFormat("yyyy-MM-dd")).reduce((a, [, v]) => a + v, 0);
seccion(root, `🔥 Notas creadas en las últimas ${SEMANAS} semanas: ${total}`);
const heat = root.createDiv({ cls: "hd-heat" });
for (let w = 0; w < SEMANAS; w++) {
  const col = heat.createDiv({ cls: "hd-week" });
  for (let d = 0; d < 7; d++) {
    const dia = inicio.plus({ weeks: w, days: d });
    const cell = col.createDiv({ cls: "hd-day" });
    if (dia > hoy) { cell.addClass("hd-future"); continue; }
    const c = conteo[dia.toFormat("yyyy-MM-dd")] ?? 0;
    cell.addClass("hd-l" + Math.min(c, 4));
    cell.setAttr("aria-label", `${dia.setLocale("es").toFormat("d LLL")}: ${c} nota${c == 1 ? "" : "s"}`);
  }
}

// ================== Redescubre ==================
const pulidas = notas.where(p => p.estado == "pulido" && ["ensayo", "poema"].includes(p.tipo)).sort(p => p.file.name);
if (pulidas.length) {
  const n = pulidas[hoy.ordinal % pulidas.length];
  seccion(root, "💡 Redescubre (cambia cada día)");
  const card = root.createDiv({ cls: "hd-quote" });
  card.createDiv({ cls: "pr-name", text: n.file.name });
  card.createDiv({ cls: "pr-small", text: `${n.tipo} · escrito ${n.creado ? dv.date(n.creado).setLocale("es").toFormat("d LLL yyyy") : ""}` });
  const f = app.vault.getAbstractFileByPath(n.file.path);
  app.vault.cachedRead(f).then(txt => {
    const cuerpo = txt.replace(/^---[\s\S]*?---\n/, "").replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2").trim();
    card.createDiv({ cls: "hd-quote-text", text: cuerpo.slice(0, 280) + (cuerpo.length > 280 ? "…" : "") });
  });
  abrir(card, n.file.path);
}

// ================== Explorar ==================
seccion(root, "🗺️ Explorar");
const ex = root.createDiv({ cls: "pr-chips" });
const mapas = dv.pages('"4 - Indexes"').where(p => p.tipo == "mapa").sort(p => p.file.name);
for (const m of mapas) { const c = ex.createDiv({ cls: "pr-chip" }); c.setText("🧭 " + m.file.name); abrir(c, m.file.path); }
const leyendo = dv.pages('"2 - Source Material"').where(p => p.lectura == "leyendo");
for (const l of leyendo) { const c = ex.createDiv({ cls: "pr-chip pr-muted" }); c.setText("📖 " + l.file.name); abrir(c, l.file.path); }
```
