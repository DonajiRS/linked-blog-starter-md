// Sección de hábitos de una nota diaria: agrega las casillas del día (una sola vez) y muestra el avance.
await dv.view("Git2/Scripts/habitos-comun");
const { leerLista, tocaHoy, HEADING } = window.habitos;
const pagina = dv.current();
const fecha = dv.luxon.DateTime.fromISO(pagina.file.name);
const root = dv.container;
if (!fecha.isValid) {
  root.createEl("p", { text: "Esta sección solo funciona en notas diarias con nombre AAAA-MM-DD." });
} else {
  const deHoy = (await leerLista()).filter(h => tocaHoy(h, fecha));
  const file = app.vault.getAbstractFileByPath(pagina.file.path);
  // Insertar las casillas debajo de este bloque si la sección aún no tiene ninguna
  await app.vault.process(file, data => {
    const i = data.indexOf("## " + HEADING);
    if (i < 0 || !deHoy.length) return data;
    const ini = data.indexOf("```dataviewjs", i);
    const fin = ini < 0 ? -1 : data.indexOf("\n```", ini + 3);
    if (fin < 0) return data;
    const finLinea = data.indexOf("\n", fin + 4);
    const corte = finLinea < 0 ? data.length : finLinea;
    const siguiente = data.slice(corte).search(/\n## /);
    const seccion = siguiente < 0 ? data.slice(corte) : data.slice(corte, corte + siguiente);
    if (/^\s*- \[.\]/m.test(seccion)) return data;
    const lineas = deHoy.map(h => `- [ ] ${h.nombre}`).join("\n");
    return data.slice(0, corte) + "\n" + lineas + data.slice(corte);
  });
  const tareas = pagina.file.tasks.where(t => t.section?.subpath == HEADING);
  const hechas = tareas.where(t => t.completed).length;
  const total = tareas.length || deHoy.length;
  const pct = total ? Math.round(hechas / total * 100) : 0;
  const box = root.createDiv({ attr: { style: "display:flex;align-items:center;gap:10px;font-size:0.85em;color:var(--text-muted)" } });
  const barra = box.createDiv({ attr: { style: "flex:1;height:6px;border-radius:3px;background:var(--background-modifier-border);overflow:hidden" } });
  barra.createDiv({ attr: { style: `height:100%;width:${pct}%;background:var(--interactive-accent)` } });
  box.createSpan({ text: total ? `${hechas} de ${total} · ${pct}%` : "Hoy no toca ningún hábito" });
}
