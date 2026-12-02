---
creado: 2026-08-26
tipo: trabajo
---
Ahora tengo una visión completa del sistema. He revisado:

- **Estructura**: Next.js 15 + React 19 + Prisma 4 + PostgreSQL
- **Módulos**: Login, Dashboard, Movimientos, Cartas Porte (gestión/chofer/detalle), Producción, Pagos, Usuarios, Vehículos, Productos, Proveedores
- **Componentes**: Sidebar con permisos, CartaPorteKpiPanel (KPIs con confirmaciones/incumplimientos), ReciboDigital (impresión), RouteMap (Leaflet + OSRM)
- **Datos**: Modelo rico con CartaPorte, Remisiones, Evidencias, KPIs, Pagos, Recetas, Rutas, Clasificaciones

Con base en este análisis, te presento mis sugerencias organizadas por área. Esta es una propuesta de plan — **no modificaré nada hasta que decidas qué implementar** (estamos en modo plan).

---

## 🔍 Análisis y Propuestas de Mejora

### A. Arquitectura y Fundamentos (alto impacto transversal)

1. **Sistema de autenticación con Context Provider centralizado**
    
    - Actualmente cada página lee `localStorage.getItem('token')` manualmente y decodifica el JWT por su cuenta (Sidebar, CartaPorteKpiPanel, login, etc. tienen código duplicado de parseo de JWT).
    - **Propuesta**: Crear un `AuthContext` que exponga `{ user, rol, permissions, loading }` y persista la sesión, eliminando la duplicación y manejando token expirado globalmente (redirigir a /login al 401).
2. **Cliente de datos con SWR o React Query**
    
    - Todas las páginas usan `fetch` crudo en `useEffect` sin cache, sin revalidación, sin manejo de loading/error estandarizado. En la gestión de cartas (1913 líneas) se cargan todas las cartas de golpe sin paginación.
    - **Propuesta**: Introducir SWR para cache, revalidación automática, y mutaciones optimistas. Mejor UX (datos frescos) y menos código repetido.
3. **Sistema de notificaciones/toasts global**
    
    - Cada página implementa su propio toast con `useState` (cartas-portes, chofer, gestión, recibo digital). El detalle de carta porte usa `alert()` para feedback.
    - **Propuesta**: Un `ToastProvider` reutilizable con variantes success/error/info, colas, y auto-dismiss — reemplazar los `alert()` por toasts contextuales.
4. **Seguridad del token JWT**
    
    - El token vive en `localStorage` (vulnerable a XSS). Las cookies `httpOnly` son más seguras para JWT.
    - **Propuesta**: Migrar a cookies `httpOnly` + `sameSite: 'lax'` gestionadas por el API route de login, reduciendo superficie de ataque.

---

### B. Experiencia del Chofer (uso en campo, alta frecuencia)

5. **Vista optimizada para móvil/tablet del Chofer**
    
    - La página de chofer (1688 líneas) está diseñada como escritorio. Los choferes probablemente usan celular en ruta.
    - **Propuesta**: Layout responsive con tarjetas grandes, botones táctiles grandes, cámara integrada via `<input capture>` para subir evidencias directamente, navegación por gestos.
6. **Captura de geolocalización al marcar remisión como entregada**
    
    - Ya existe `RouteMap` con coordenadas de remisiones, pero no se captura la ubicación real del chofer al confirmar entrega.
    - **Propuesta**: Al marcar una remisión como ENTREGADO/INCIDENCIA, capturar `navigator.geolocation` y guardar lat/lng + timestamp en la evidencia o remisión, permitiendo auditar que la entrega ocurrió en el lugar correcto.
7. **Soporte offline / PWA para choferes**
    
    - En zonas sin señal, un chofer no puede ver sus cartas ni subir evidencias.
    - **Propuesta**: Convertir la app en PWA con Service Worker para cachear cartas asignadas y encolar subidas de evidencia cuando vuelva la conexión (Background Sync API).
8. **Galería de evidencias con lightbox y múltiples fotos**
    
    - En `cartas-portes/[id]/page.tsx` las evidencias se muestran como lista simple 96x96 sin preview ampliado. En la vista de chofer hay preview pero limitado.
    - **Propuesta**: Galería con lightbox, zoom, rotación, y subida múltiple con compresión de imágenes (reducir peso de fotos de 5MB a ~500KB antes de subir).
9. **Notificaciones push para estado de cartas y pagos**
    
    - Los choferes deben refrescar manualmente para ver si les asignaron una carta o si les pagaron.
    - **Propuesta**: Notificaciones (Web Push API o sondeo con SWR) cuando: se asigna una carta, se aprueba/rechaza un KPI, se registra un pago.

---

### C. Gestión de Cartas Porte y KPIs

10. **Paginación / virtualización en la vista de Gestión**
    
    - `GestionIndex` carga TODAS las cartas con `remisiones`, `evidencias`, `payments`, `kpiConfirmations` incluidos. Con cientos de cartas esto degradará el rendimiento.
    - **Propuesta**: Paginación server-side + filtros aplicados en el backend, o virtualización de la lista con `react-window`.
11. **Acciones en lote (bulk)**
    
    - Confirmar/rechazar KPIs, cambiar estado, o asignar chofer se hace uno por uno. El panel de pendientes por chofer muestra contadores pero no permite actuar en lote.
    - **Propuesta**: Selección múltiple + "Confirmar KPIs seleccionados", "Cambiar estado a X para N cartas", "Asignar chofer a selección".
12. **Dashboard de KPIs con métricas agregadas**
    
    - El `CartaPorteKpiPanel` confirma/incumple KPIs individuales, pero no hay vista de tendencias: % de cumplimiento por chofer, KPI más fallado, evolución mensual.
    - **Propuesta**: Tablero de KPIs con gráficas (cumplimiento por chofer, por ruta, por tipo de KPI) usando las libs ya instaladas (`recharts`/`chart.js`).
13. **Exportación de reportes de cartas y KPIs**
    
    - Los movimientos ya exportan a Excel/PDF, pero las cartas porte y sus KPIs no.
    - **Propuesta**: Exportar lista filtrada de cartas a Excel/PDF con detalle de remisiones, estados, KPIs y pagos — útil para auditoría.
14. **Historial / bitácora de cambios por carta porte**
    
    - No hay modelo `AuditLog` ni histórico de cambios de estado, reasignaciones de chofer, confirmaciones de KPI.
    - **Propuesta**: Modelo `CartaPorteEvento` (timestamp, usuario, tipo, descripción) visible como timeline en el detalle de la carta.

---

### D. Inventario y Movimientos

15. **Alertas de stock mínimo / crítico**
    
    - `Producto` tiene `stock` pero no `stockMinimo`. El dashboard muestra "top 5 por stock" pero no alertas de quiebres.
    - **Propuesta**: Campo `stockMinimo` en `Producto` + indicador visual (badge rojo) en productos y dashboard + sección "Productos por agotarse".
16. **Dashboard con KPIs de negocio**
    
    - El dashboard actual muestra 4 gráficas pero ningún indicador numérico (total cartas hoy, pagos pendientes, KPIs incumplidos hoy, monto total entregado, valor de inventario).
    - **Propuesta**: Tarjetas de KPIs arriba del dashboard (cartas activas, pagos pendientes, monto por cobrar, KPIs pendientes de revisión) — los datos ya existen vía endpoints como `pendientes-kpis`.
17. **Búsqueda global**
    
    - Cada módulo tiene su propia búsqueda. No hay un buscador global que cruce productos, cartas, remisiones, choferes.
    - **Propuesta**: Barra de búsqueda global (Cmd/Ctrl+K) que abra un palette con resultados de productos, cartas porte, choferes, vehículos.
18. **Movimientos: escáner de código de barras**
    
    - La captura de movimientos es manual con dropdowns. Para inventario físico sería más rápido un escáner.
    - **Propuesta**: Soporte de entrada por código de barras/SKU en el modal de movimientos usando la cámara o un lector USB (los lectores HID emiten teclado, solo hace falta un input enfocado).

---

### E. Producción

19. **Asistente guiado de producción (wizard)**
    
    - La página de producción (1782 líneas) tiene flujos complejos (materia prima → subproductos → producto final, mermas, transformar-batch vs transformar-final). Es fácil equivocarse.
    - **Propuesta**: Wizard paso a paso con validación en cada paso, previsualización del resultado, y confirmación final mostrando impacto en stock.
20. **Cálculo de costo y merma en tiempo real**
    
    - `recalcular-costos` existe como API pero no se ve en la UI.
    - **Propuesta**: Mostrar costo unitario calculado y merma estimada en vivo mientras se arma la transformación.

---

### F. Calidad de código y mantenibilidad

21. **Refactor de componentes gigantes**
    
    - `gestion/page.tsx` (1913 líneas), `chofer/page.tsx` (1688), `movimientos/page.tsx` (1462), `produccion/page.tsx` (1782), `ReciboDigital.tsx` (1467) son archivos enormes.
    - **Propuesta**: Extraer subcomponentes (filtros, modales, tabla, KPI panel, formulario) en archivos dedicados bajo `components/cartas-portes/`, `components/movimientos/`, etc. Más testeable y mantenible.
22. **Centralización de tipos compartidos**
    
    - `KPI_LABELS`, `Remision`, `Evidencia`, `CartaDetail` están duplicados en al menos 3 archivos (gestión, chofer, [id]).
    - **Propuesta**: Carpeta `src/types/` con tipos compartidos (ej. `types/carta-porte.ts`) y constantes compartidas, reduciendo desincronización.
23. **Estados de carga y esqueletos**
    
    - Muchas páginas muestran `Cargando...` en texto plano o nada mientras cargan.
    - **Propuesta**: Skeleton loaders consistentes con el diseño para tablas y tarjetas.

---

## 🎯 Recomendación de prioridades

Siendo realista con el esfuerzo/impacto, mi orden sugerido sería:

| Prioridad | Mejora                                | Impacto               | Esfuerzo   |
| --------- | ------------------------------------- | --------------------- | ---------- |
| 🥇 1      | A.1 AuthContext + A.3 Toasts globales | Alto, transversal     | Medio      |
| 🥈 2      | B.6 Geolocalización al entregar       | Alto, auditoría       | Medio      |
| 🥉 3      | B.5 Vista móvil del chofer            | Alto, uso diario      | Medio      |
| 4         | C.10 Paginación en gestión            | Alto, escala          | Medio      |
| 5         | D.16 KPIs numéricos en dashboard      | Alto, visibilidad     | Bajo       |
| 6         | C.14 Historial/bitácora de cartas     | Medio, auditoría      | Medio-alto |
| 7         | D.15 Alertas de stock mínimo          | Medio, operación      | Bajo       |
| 8         | F.22 Tipos compartidos + A.2 SWR      | Medio, mantenibilidad | Medio      |
