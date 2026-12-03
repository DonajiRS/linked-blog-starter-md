---
tipo: mapa
---
# Índice

> 🧭 [[Panel de revisión]] — proyectos, ideas olvidadas y pendientes

## Proyectos
- 🚀 Activos: [[Proyecto Folia]] · [[Ensayo Tener y ser]] · [[Mejoras del sistema de cartas porte]]
- Todos en `0 - Proyectos` · nuevo con *Plantilla - Proyecto*

## Mapas temáticos
- [[Tener y ser]]
- [[Tiempo y escritura]]
- [[Ego y arrogancia]]
- [[Conformidad y rumbo]]
- [[IA, trabajo y atención]]
- [[Mapa de intereses.canvas|Mapa de intereses]]

## Áreas
- Escritura: [[Mini-essay]] · [[Poesía]] · [[Reflexión]]
- Proyectos: [[Folia]] · [[Diseño]] · [[Diseño de interior]] · [[Plantas]]
- Aprender: [[Estudio]] · [[Programacion]] · [[Libro]]
- Trabajo: [[Trabajo]] · [[Tablero de trabajo]] · [[Plan de cambios]]

## 🌱 Semillas por cultivar (lo más reciente)
```dataview
TABLE tipo, creado
WHERE estado = "semilla"
SORT creado DESC
LIMIT 15
```

## 🌿 Borradores listos para pulir
```dataview
TABLE tipo, creado
WHERE estado = "borrador"
SORT creado DESC
```

## 🔗 Notas sueltas (sin enlaces hacia ellas)
```dataview
LIST
FROM "Git2/1 - Rough Notes" OR "Git2/6 - Full Notes"
WHERE length(file.inlinks) = 0
SORT file.name
```
