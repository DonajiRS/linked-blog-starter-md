---
tipo: mapa
cssclasses:
  - panel-revision
  - home-dashboard
  - wide
---
# Banco de preguntas

> Todas las preguntas que te has hecho al escribir, reunidas solas. Elige una que todavía no puedas responder y escribe sobre ella. Toca una pregunta para abrir la nota donde la escribiste.

```dataviewjs
await dv.view("Scripts/ideas-comun");
const { preguntas, crearNota } = window.ideas;
const root = dv.container;
const qs = await preguntas(dv);
const hoyStr = window.moment().format("YYYY-MM-DD");
root.createDiv({ cls: "pr-small", text: `${qs.length} preguntas en ${new Set(qs.map(q => q.path)).size} notas` });
const grupos = {};
for (const q of qs) (grupos[q.nombre] ??= []).push(q);
for (const nombre of Object.keys(grupos).sort((a, b) => a.localeCompare(b, "es"))) {
  const t = root.createEl("div", { cls: "pr-title hd-click", text: "📝 " + nombre });
  t.addEventListener("click", () => app.workspace.openLinkText(grupos[nombre][0].path, "", false, { state: { mode: "source", source: false } }));
  const lista = root.createDiv({ cls: "pr-activity" });
  for (const q of grupos[nombre]) {
    const r = lista.createDiv({ cls: "pr-row" });
    r.createSpan({ cls: "hd-question-sm", text: q.texto });
    const b = r.createEl("button", { cls: "hd-btn", text: "✍️ Escribir" });
    b.addEventListener("click", e => {
      e.stopPropagation();
      crearNota("1 - Rough Notes", `Respuesta - ${q.texto.replace(/[¿?]/g, "").slice(0, 60)}`,
        `---\ncreado: ${hoyStr}\ntipo: ensayo\nestado: semilla\ntemas:\n  - "[[${q.nombre}]]"\n---\n> ${q.texto}\n> — [[${q.nombre}]]\n\n`);
    });
    r.addEventListener("click", () => app.workspace.openLinkText(q.path, "", false, { state: { mode: "source", source: false } }));
  }
}
```
