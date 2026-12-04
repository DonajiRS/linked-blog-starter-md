---
tipo: mapa
cssclasses:
  - panel-revision
  - home-dashboard
  - wide
---
# Panel de hábitos

> Se calcula con tus notas diarias. Un día sin nota diaria cuenta como fallado en los hábitos que tocaban. Hoy no cuenta en los porcentajes hasta que termine. Lista de hábitos: [[Hábitos]].

```dataviewjs
await dv.view("Scripts/habitos-comun");
const { leerLista, tocaHoy, limpiar, HEADING, DIARIO } = window.habitos;
const RANGO = 30;          // días que se analizan
const root = dv.container;
const hoy = dv.date("today");
const DOW = ["", "lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
const titulo = t => root.createEl("div", { cls: "pr-title", text: t });
const color = p => p >= 80 ? "var(--color-green)" : p >= 50 ? "var(--color-orange)" : "var(--color-red)";

// ---------- Registro: día -> { hábito: hecho } ----------
const lista = await leerLista();
const registro = {};
for (const p of dv.pages(`"${DIARIO}"`)) {
  const d = dv.luxon.DateTime.fromISO(p.file.name);
  if (!d.isValid) continue;
  const tareas = p.file.tasks.where(t => t.section?.subpath == HEADING);
  if (!tareas.length) continue;
  const dia = {};
  for (const t of tareas) dia[limpiar(t.text)] = t.completed;
  registro[d.toISODate()] = dia;
}
const fechas = Object.keys(registro).sort();
if (!fechas.length) {
  root.createEl("p", { cls: "pr-empty", text: "Aún no hay registros. Crea tu nota de hoy desde Home (📅 Nota de hoy) y marca tus hábitos; mañana empezarás a ver estadísticas." });
} else {
  const inicioReg = dv.luxon.DateTime.fromISO(fechas[0]);
  const desde = dv.luxon.DateTime.max(inicioReg, hoy.minus({ days: RANGO - 1 }));

  // ¿Tocaba el hábito ese día y se hizo? (con nota: lo que dice la nota; sin nota: según la lista)
  const estado = (nombre, d) => {
    const dia = registro[d.toISODate()];
    if (dia) return nombre in dia ? (dia[nombre] ? "hecho" : "fallado") : "libre";
    const h = lista.find(x => x.nombre == nombre);
    return h && tocaHoy(h, d) ? "fallado" : "libre";
  };
  const nombres = [...new Set([...lista.map(h => h.nombre), ...Object.values(registro).flatMap(Object.keys)])];
  const dias = [];
  for (let d = desde; d <= hoy; d = d.plus({ days: 1 })) dias.push(d);
  const pasados = dias.filter(d => d < hoy);

  // Cumplimiento en un periodo [ini, fin): sin hoy y sin días antes del primer registro
  const periodo = (ini, fin, solo) => {
    let t = 0, h = 0;
    const a = dv.luxon.DateTime.max(ini, inicioReg), b = dv.luxon.DateTime.min(fin, hoy);
    for (let d = a; d < b; d = d.plus({ days: 1 }))
      for (const n of (solo ? [solo] : nombres)) { const e = estado(n, d); if (e != "libre") { t++; if (e == "hecho") h++; } }
    return { t, h, pct: t ? Math.round(h / t * 100) : null };
  };
  const iniSem = hoy.startOf("week"), iniMes = hoy.startOf("month");
  const fmtPct = p => p == null ? "—" : p + "%";

  const stats = nombres.map(n => {
    let tocaba = 0, hechos = 0;
    for (const d of pasados) { const e = estado(n, d); if (e != "libre") { tocaba++; if (e == "hecho") hechos++; } }
    // racha actual: hacia atrás desde hoy (hoy cuenta solo si ya está hecho)
    let racha = 0;
    for (let d = hoy; d >= inicioReg; d = d.minus({ days: 1 })) {
      const e = estado(n, d);
      if (e == "libre") continue;
      if (e == "hecho") racha++;
      else if (d.hasSame(hoy, "day")) continue;
      else break;
    }
    let mejor = 0, cur = 0;
    for (let d = inicioReg; d <= hoy; d = d.plus({ days: 1 })) {
      const e = estado(n, d);
      if (e == "libre") continue;
      if (e == "hecho") { cur++; mejor = Math.max(mejor, cur); } else if (!d.hasSame(hoy, "day")) cur = 0;
    }
    return { n, tocaba, hechos, pct: tocaba ? Math.round(hechos / tocaba * 100) : null, racha, mejor, hoy: estado(n, hoy),
      sem: periodo(iniSem, hoy, n).pct, mes: periodo(iniMes, hoy, n).pct };
  });

  // ---------- Indicadores ----------
  const totT = stats.reduce((a, s) => a + s.tocaba, 0), totH = stats.reduce((a, s) => a + s.hechos, 0);
  const deHoy = stats.filter(s => s.hoy != "libre");
  const kpis = root.createDiv({ cls: "pr-kpis" });
  const kpi = (l, v, extra, c) => { const k = kpis.createDiv({ cls: "pr-kpi" }); k.createDiv({ cls: "pr-kpi-label", text: l }); const x = k.createDiv({ cls: "pr-kpi-value", text: String(v) }); if (c) x.style.color = c; if (extra) x.createEl("small", { text: extra }); };
  const pctG = totT ? Math.round(totH / totT * 100) : null;
  kpi("Cumplimiento", pctG == null ? "—" : pctG + "%", ` · ${pasados.length} días`, pctG == null ? null : color(pctG));
  kpi("Hoy", deHoy.filter(s => s.hoy == "hecho").length, ` / ${deHoy.length}`);
  const top = [...stats].sort((a, b) => b.racha - a.racha)[0];
  kpi("Mejor racha actual", top ? top.racha : 0, top && top.racha ? " · " + top.n : "");
  kpi("Días sin nota", pasados.filter(d => !registro[d.toISODate()]).length, "", "var(--text-muted)");

  // ---------- Esta semana / Este mes ----------
  titulo("📊 Esta semana y este mes (sin contar hoy)");
  const comp = root.createDiv({ cls: "pr-kpis" });
  const tarjeta = (label, p, ant, nombreAnt) => {
    const k = comp.createDiv({ cls: "pr-kpi" });
    k.createDiv({ cls: "pr-kpi-label", text: label });
    const v = k.createDiv({ cls: "pr-kpi-value", text: fmtPct(p.pct) });
    if (p.pct != null) { v.style.color = color(p.pct); v.createEl("small", { text: ` · ${p.h} de ${p.t}` }); }
    let txt = p.t ? "" : "Sin días registrados todavía";
    let col = "var(--text-muted)";
    if (ant && p.pct != null) {
      if (ant.pct == null) txt = `Sin datos de ${nombreAnt} para comparar`;
      else {
        const dif = p.pct - ant.pct;
        txt = dif == 0 ? `= igual que ${nombreAnt}` : `${dif > 0 ? "▲" : "▼"} ${Math.abs(dif)} pts vs ${nombreAnt} (${ant.pct}%)`;
        if (dif) col = dif > 0 ? "var(--color-green)" : "var(--color-red)";
      }
    }
    if (txt) k.createDiv({ cls: "pr-small", text: txt }).style.color = col;
  };
  const pSem = periodo(iniSem, hoy), semAnt = periodo(iniSem.minus({ weeks: 1 }), iniSem);
  const pMes = periodo(iniMes, hoy), mesAnt = periodo(iniMes.minus({ months: 1 }), iniMes);
  tarjeta("Esta semana", pSem, semAnt, "la semana pasada");
  tarjeta("Semana pasada", semAnt);
  tarjeta(`Este mes · ${hoy.setLocale("es").toFormat("LLLL")}`, pMes, mesAnt, "el mes pasado");
  tarjeta("Mes pasado", mesAnt);

  // ---------- Ranking: de lo que más fallas a lo que menos ----------
  titulo(`📉 Dónde fallas más (últimos ${pasados.length} días)`);
  const lista2 = root.createDiv({ cls: "hb-list" });
  const orden = [...stats].sort((a, b) => (a.pct ?? 101) - (b.pct ?? 101));
  for (const s of orden) {
    const row = lista2.createDiv({ cls: "hb-row" });
    const info = row.createDiv({ cls: "hb-info" });
    info.createDiv({ cls: "pr-name", text: s.n });
    info.createDiv({ cls: "pr-small", text: s.pct == null ? "Sin datos todavía" : `${s.hechos} de ${s.tocaba} · racha ${s.racha} · mejor ${s.mejor} · semana ${fmtPct(s.sem)} · mes ${fmtPct(s.mes)}` });
    const bar = row.createDiv({ cls: "hb-bar" });
    const fill = bar.createDiv(); fill.style.width = (s.pct ?? 0) + "%"; fill.style.background = color(s.pct ?? 0);
    row.createDiv({ cls: "hb-pct", text: s.pct == null ? "—" : s.pct + "%" }).style.color = s.pct == null ? "" : color(s.pct);
    const grid = row.createDiv({ cls: "hb-grid" });
    for (const d of dias) {
      const e = estado(s.n, d);
      const c = grid.createDiv({ cls: "hb-cell hb-" + (d.hasSame(hoy, "day") && e == "fallado" ? "pendiente" : e) });
      c.setAttr("aria-label", `${d.setLocale("es").toFormat("ccc d LLL")}: ${e == "libre" ? "no tocaba" : d.hasSame(hoy, "day") && e == "fallado" ? "pendiente" : e}`);
    }
  }

  // ---------- Por día de la semana ----------
  titulo("📅 Cumplimiento por día de la semana");
  const sem = root.createDiv({ cls: "hb-week" });
  for (let w = 1; w <= 7; w++) {
    let t = 0, h = 0;
    for (const d of pasados.filter(x => x.weekday == w))
      for (const s of stats) { const e = estado(s.n, d); if (e != "libre") { t++; if (e == "hecho") h++; } }
    const p = t ? Math.round(h / t * 100) : null;
    const col = sem.createDiv({ cls: "hb-wcol" });
    const barra = col.createDiv({ cls: "hb-wbar" });
    const f = barra.createDiv(); f.style.height = (p ?? 0) + "%"; f.style.background = p == null ? "transparent" : color(p);
    col.createDiv({ cls: "pr-small", text: p == null ? "—" : p + "%" });
    col.createDiv({ cls: "hb-wlabel", text: DOW[w] });
  }
}
```

**Leyenda:** cuadro de color = hecho · rojo tenue = fallado · borde = pendiente hoy · vacío = no tocaba.
