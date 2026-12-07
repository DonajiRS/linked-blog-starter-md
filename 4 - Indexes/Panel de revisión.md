---
tipo: mapa
cssclasses:
  - panel-revision
  - wide
---
# Panel de revisión

> Se actualiza solo. Regla: **máximo 3 proyectos activos**, cada uno con un siguiente paso claro. Haz clic en una tarjeta para abrirla.

```dataviewjs
// ---------- Configuración ----------
const CARPETA = "0 - Proyectos";
const MAX_ACTIVOS = 3;
const DIAS_OLVIDO = 30;
const DIAS_ACTIVIDAD = 7;
const ICONOS = { personal: "🌿", escritura: "🪶", trabajo: "💼", casa: "🏠" };

// ---------- Datos ----------
const hoy = dv.date("today");
const proyectos = dv.pages(`"${CARPETA}"`).where(p => p.tipo == "proyecto");
const estado = p => String(p.estado ?? "").trim();
const activos = proyectos.where(p => estado(p) == "activo").sort(p => p.revisar ?? hoy.plus({ years: 9 }), "asc");
const pausa = proyectos.where(p => ["en pausa", "algún día"].includes(estado(p))).sort(p => p.file.name);
const cerrados = proyectos.where(p => ["terminado", "descartado"].includes(estado(p))).sort(p => p.file.mtime, "desc");
const vencido = p => p.revisar && dv.date(p.revisar) && dv.date(p.revisar) <= hoy;
const vencidos = proyectos.where(p => vencido(p) && !["terminado", "descartado"].includes(estado(p)));
const notas = dv.pages().where(p => !p.file.path.includes("5 - Template") && !p.file.path.includes(".trash"));
const semillas = notas
  .where(p => p.estado == "semilla" && p.creado && dv.date(p.creado) && dv.date(p.creado) <= hoy.minus({ days: DIAS_OLVIDO }))
  .sort(p => dv.date(p.creado), "asc");
const borradores = notas.where(p => p.estado == "borrador");
const recientes = notas
  .where(p => p.file.mtime >= hoy.minus({ days: DIAS_ACTIVIDAD }) && p.tipo != "mapa" && p.tipo != "etiqueta")
  .sort(p => p.file.mtime, "desc")
  .limit(8);

// ---------- Utilidades ----------
const root = dv.container;
const abrir = (el, path) => el.addEventListener("click", () => app.workspace.openLinkText(path, "", false, { state: { mode: "source", source: false } }));
const titulo = txt => root.createEl("div", { cls: "pr-title", text: txt });
const vacio = (padre, txt) => padre.createEl("div", { cls: "pr-empty", text: txt });
const areaDe = p => { const a = String(p.area ?? "").toLowerCase().trim(); return ICONOS[a] ? a : "otra"; };
const portadaUrl = p => {
  if (!p.portada) return null;
  const ruta = typeof p.portada === "object" && p.portada.path ? p.portada.path : String(p.portada).replace(/^\[\[|\]\]$/g, "");
  const f = app.metadataCache.getFirstLinkpathDest(ruta, p.file.path);
  return f ? app.vault.getResourcePath(f) : null;
};
const tablero = dv.page("0 - Proyectos/Tablero de proyectos");
// Pasos de un proyecto: los de su nota + las tarjetas del tablero con su etiqueta (sin las ideas a futuro)
const pasosDe = p => {
  const et = p.etiqueta ? "#" + String(p.etiqueta).replace(/^#/, "") : null;
  const delTablero = tablero && et ? tablero.file.tasks.where(t => (t.tags ?? []).includes(et) && !String(t.section?.subpath ?? "").includes("Ideas")).array() : [];
  return [...p.file.tasks.array(), ...delTablero];
};
const fechaCorta = d => dv.date(d)?.setLocale("es").toFormat("d LLL") ?? "";

// ---------- Indicadores ----------
const kpis = root.createDiv({ cls: "pr-kpis" });
const kpi = (label, valor, clase, extra) => {
  const k = kpis.createDiv({ cls: "pr-kpi" });
  k.createDiv({ cls: "pr-kpi-label", text: label });
  const v = k.createDiv({ cls: "pr-kpi-value " + (clase ?? ""), text: String(valor) });
  if (extra) v.createEl("small", { text: extra });
};
kpi("Proyectos activos", activos.length, activos.length > MAX_ACTIVOS ? "pr-bad" : "", ` / ${MAX_ACTIVOS}`);
kpi("Revisión vencida", vencidos.length, vencidos.length ? "pr-bad" : "pr-ok");
kpi("Ideas olvidadas", semillas.length, semillas.length > 10 ? "pr-warn" : "pr-ok");
kpi("Borradores", borradores.length);

if (activos.length > MAX_ACTIVOS)
  root.createEl("p", { cls: "pr-bad", text: `⚠️ Tienes ${activos.length} proyectos activos. Pausa ${activos.length - MAX_ACTIVOS} para poder terminar los demás.` });

// ---------- Tarjetas de proyectos activos ----------
titulo("🚀 Proyectos activos");
const grid = root.createDiv({ cls: "pr-grid" });
if (!activos.length) vacio(grid, "No hay proyectos activos. Activa uno de los que están en pausa.");
for (const p of activos) {
  const area = areaDe(p);
  const card = grid.createDiv({ cls: `pr-card area-${area}` });
  abrir(card, p.file.path);

  const cover = card.createDiv({ cls: "pr-cover" });
  const url = portadaUrl(p);
  if (url) cover.style.backgroundImage = `url("${url}")`;
  else cover.setText(ICONOS[area] ?? "📁");

  const body = card.createDiv({ cls: "pr-body" });
  body.createDiv({ cls: "pr-name", text: p.file.name });
  const badges = body.createDiv({ cls: "pr-badges" });
  badges.createSpan({ cls: "pr-badge pr-area", text: p.area ?? "sin área" });

  const tareas = pasosDe(p);
  const hechas = tareas.filter(t => t.completed).length;
  const pct = tareas.length ? Math.round((hechas / tareas.length) * 100) : 0;
  const bar = body.createDiv({ cls: "pr-bar" });
  bar.createDiv().style.width = pct + "%";
  body.createDiv({ cls: "pr-small", text: tareas.length ? `${hechas} de ${tareas.length} pasos · ${pct}%` : "Sin pasos todavía" });

  const sig = String(p.siguiente_paso ?? "").trim();
  body.createDiv({ cls: "pr-next" + (sig ? "" : " pr-missing"), text: sig ? `→ ${sig}` : "⚠️ Falta el siguiente paso" });
  if (p.revisar)
    body.createDiv({ cls: "pr-due " + (vencido(p) ? "pr-bad" : "pr-small"), text: (vencido(p) ? "⏰ Revisar desde " : "📅 Revisar el ") + fechaCorta(p.revisar) });
}

// ---------- Ideas olvidadas ----------
titulo(`🌱 Ideas olvidadas (más de ${DIAS_OLVIDO} días): ¿crece, proyecto o descartar?`);
const chips = root.createDiv({ cls: "pr-chips" });
if (!semillas.length) vacio(chips, "Ninguna. Todas tus ideas están al día.");
for (const s of semillas.limit(12)) {
  const c = chips.createDiv({ cls: "pr-chip" });
  c.createSpan({ text: s.file.name });
  c.createSpan({ cls: "pr-small", text: "· " + fechaCorta(s.creado) });
  abrir(c, s.file.path);
}
if (semillas.length > 12) chips.createDiv({ cls: "pr-small", text: `y ${semillas.length - 12} más…` });

// ---------- Actividad reciente ----------
titulo(`🕒 Actividad reciente (últimos ${DIAS_ACTIVIDAD} días)`);
const act = root.createDiv({ cls: "pr-activity" });
if (!recientes.length) vacio(act, "Sin cambios esta semana.");
for (const n of recientes) {
  const r = act.createDiv({ cls: "pr-row" });
  r.createSpan({ text: (n.tipo == "proyecto" ? "🚀 " : "📝 ") + n.file.name });
  r.createSpan({ cls: "pr-small", text: n.file.mtime.setLocale("es").toRelative() });
  abrir(r, n.file.path);
}

// ---------- En pausa y algún día ----------
titulo("⏸️ En pausa y algún día");
const pz = root.createDiv({ cls: "pr-chips" });
if (!pausa.length) vacio(pz, "Nada en pausa.");
for (const p of pausa) {
  const c = pz.createDiv({ cls: "pr-chip pr-muted" });
  c.createSpan({ text: (estado(p) == "algún día" ? "💭 " : "⏸️ ") + p.file.name });
  if (vencido(p)) c.createSpan({ cls: "pr-small pr-bad", text: "· revisar" });
  abrir(c, p.file.path);
}

// ---------- Cerrados ----------
titulo("🏁 Terminados y descartados");
const cz = root.createDiv({ cls: "pr-chips" });
if (!cerrados.length) vacio(cz, "Aún ninguno. El primero que cierres aparecerá aquí.");
for (const p of cerrados) {
  const c = cz.createDiv({ cls: "pr-chip pr-muted" });
  c.createSpan({ text: (estado(p) == "terminado" ? "✅ " : "🗑️ ") + p.file.name });
  c.createSpan({ cls: "pr-small", text: "· " + fechaCorta(p.file.mtime) });
  abrir(c, p.file.path);
}
```

> [!todo]- Pasos pendientes por proyecto
> ```tasks
> not done
> path includes 0 - Proyectos/Tablero de proyectos
> heading does not include Ideas
> heading does not include pausa
> group by tags
> short mode
> ```
