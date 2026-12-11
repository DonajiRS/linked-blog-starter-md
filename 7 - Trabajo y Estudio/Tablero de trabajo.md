---

kanban-plugin: board

---

## 📥 Entrada

- [ ] Problema con los formatos, intentar ver en el respaldo los archivos para recuperarlos #alpha
- [ ] Plan para respaldos automáticos de los 3 servidores principales #infra
- [ ] Arreglar xml sitios que puedan visualizarse en el #alpha
- [ ] Formato cuentar por cobrar por cliente por factura #alpha


## 📋 Por hacer

- [ ] Crear un diagrama con prioridades para nuevos proyectos de la empresa @{2026-10-01} #planeacion
- [ ] Factible cargar QR de productos con celular y pistola lectora @{2026-10-02} #investigar


## 🔨 En curso · máximo 3

- [ ] Añadir proxy a docker y configurarlo #infra


## ⏳ Esperando a alguien



## ✅ Hecho

**Complete**
- [x] Cambiar las interfaces del apartado de producción para que quede mas coherente con la identidad visual ✅ 2026-12-11
	Usuarios, Vehículos, Cartas porte, todo lo de almacen. 
	#sistema #cartas-porte
- [x] Jean responsiva celular y pedir el otro de vuelta #soporte ✅ 2026-12-11
- [x] Limpieza general de los equipos para octubre #soporte ✅ 2026-12-07
- [x] [[Servidor DOMINIO 2026-10-07]] #infra ✅ 2026-12-07
- [x] Quitar permisos de cambio de mes en las empresas #sistema ✅ 2026-12-07
- [x] Observaciones por partida Deta_prod en cada articulo de la factura CDC #sistema ✅ 2026-12-07
- [x] Pedidos comercial cambiar formato al mismo de pei #sistema ✅ 2026-12-07
- [x] Agregar filtro por proveedor #sistema #movimientos ✅ 2026-12-07
- [x] Problema timbrado adri #alpha ✅ 2026-12-07
- [x] Mandar ticket error alpha @{2026-10-01} #alpha ✅ 2026-12-07
- [x] Agregar correo a gabriel #soporte ✅ 2026-12-07


## 🗑️ Cancelado

- [ ] Ideas o pedidos nuevos: anótalos aquí y ordénalos después #nota
- [ ] Limpiar computadora cesar @{2026-10-08} #soporte
- [ ] Codigos de barra #alpha
- [ ] Agregar logica para poder conectar una carta porte de tipo paqueteria a otra carta porte para que aparezca en el mapa #sistema #cartas-porte
- [ ] Usar los datos de la carta anterior para poder crear mas facilmente una carta de paqueteria con los mismos datos #sistema #cartas-porte
- [ ] Agregar control de remisiones cuando son entregas a paqueteria para no sumar de mas #sistema #pagos
- [ ] Deshacer sustitución? #sistema #cartas-porte
- [ ] Problema con paqueteria, no se paga como solo 1 aunque sea mas de 1 remisión #sistema #pagos


***

## Archive

- [x] Problema con existencia producto perfil marco 240 #sistema
- [x] Corregir calculo del total de la entrada en el sistema, no usar el costo del producto para calcular la salida si no el total del producto a partir de sus subproductos #sistema #produccion
- [x] CORRER SEPCAS PARA PROYECTOS Y DOMOS #sistema
- [x] Problema por complementos de pagos, algunos se timbran, otros no se timbran y otros se timbran en el sat pero no en alpha #alpha
- [x] Instalar contpaq juan #soporte
- [x] Buscador por clientes, choferes UI @{2026-10-05} #sistema #choferes
- [x] Enlace de alpha en la compu de karina (remota) #soporte
- [x] Usuario alpha con acceso a clientes notas camino real y sucursal camino real #alpha
- [x] COMPAQ: vence el 25 #soporte
- [x] Agregar firmas logo y quitar leyendas a la carta porte impresa #sistema #cartas-porte
- [x] Agregar placas del vehiculo a la carta porte #sistema #cartas-porte
- [x] Agregar pantalla para cargar coordenadas a la sustitución #sistema #cartas-porte
- [x] Formatear compu karina #soporte
- [x] Problema con la API de whatsapp #infra
- [x] DNS no funciona arreglarlo #infra
- [x] Telefono FAbian #soporte
- [x] Modificación de formato CESAR #sistema
- [x] Agregar el backup a la base de datos #infra
- [x] Problema con filtros en apartado de pagos, problema con filtro de pago y fecha #sistema #pagos
- [x] Cartas marcadas como entregada ya no pueden cambiar de ese estado #sistema #cartas-porte
- [x] No generar pagos con KPI pendientes #sistema #pagos
- [x] Bloquear la creación de cartas porte con observación paqueteria para no permitir agregar otro tipo que no sea paqueteria #sistema #cartas-porte
- [x] Bloquear la eliminación y subida de evidencia en cartas porte con estado entregado #sistema #choferes
- [x] Agregar control para bloquear las remisiones sustituidas #sistema #choferes
- [x] Cambiar la configuración con la que se llenan las direcciones de las remisiones para no caer en el fallback de la dirección del cliente #sistema #cartas-porte
- [x] Las cartas porte pueden tener un estado cancelado/sustituido mostrandose en la vista del chofer como canselada y si tiene evidencia debe moverse a la nueva remisión  a la que sera sustituida, mostrar un modal que le pida al usuario capturar la remisión por la que sera sustituida #sistema #cartas-porte
- [x] Modificar el formato de impresión de carta porte para que se vea mejor #sistema #cartas-porte
- [x] Remisiones cargan en el nombre el nombre de entrega en lugar de mostrar el nombre del cliente #sistema #cartas-porte
- [x] Cartas porte para los choferes mostrar mas arriba las cartas que no esten entregadas y bajar las cartas que esten entregadas #sistema #choferes
- [x] Las fechas de las cartas porte no estan iguales que las fechas del sistema #sistema #cartas-porte
- [x] Modificar dirección de la empresa #sistema
- [x] Modificar la materia prima con la que se hace un subproducto en producción #sistema #produccion
- [x] Pagos especiales para choferes especificos #sistema #pagos
- [x] Problema con categoria ciudad checar que no sobre escriba el pago por categoria de ruta #sistema #pagos

%% kanban:settings
```
{"kanban-plugin":"board","list-collapse":[false,false,false,false,false,true],"show-checkboxes":false,"archive-with-date":true,"show-relative-date":true,"tag-colors":[{"tagKey":"#sistema","color":"rgba(255, 255, 255, 1)","backgroundColor":"rgba(124, 77, 255, 0.85)"},{"tagKey":"#alpha","color":"rgba(255, 255, 255, 1)","backgroundColor":"rgba(230, 81, 0, 0.85)"},{"tagKey":"#infra","color":"rgba(255, 255, 255, 1)","backgroundColor":"rgba(0, 121, 107, 0.85)"},{"tagKey":"#soporte","color":"rgba(255, 255, 255, 1)","backgroundColor":"rgba(25, 118, 210, 0.85)"},{"tagKey":"#planeacion","color":"rgba(255, 255, 255, 1)","backgroundColor":"rgba(194, 24, 91, 0.85)"},{"tagKey":"#investigar","color":"rgba(255, 255, 255, 1)","backgroundColor":"rgba(96, 125, 139, 0.85)"},{"tagKey":"#nota","color":"rgba(255, 255, 255, 1)","backgroundColor":"rgba(120, 120, 120, 0.6)"}]}
```
%%