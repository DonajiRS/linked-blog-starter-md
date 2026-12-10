---
creado: 2026-12-10
tipo: proyecto
etiqueta: infra-ti
estado: activo
area: trabajo
portada: 
siguiente_paso: "Hacer el inventario de servidores y qué respaldar"
revisar: 2026-12-17
temas:
  - "[[Trabajo]]"
---
# Seguridad e infraestructura de TI

## 🎯 Para qué (y cómo sé que terminé)
- Resultado: los servidores respaldados, el sistema de cartas porte fuera de mi computadora, las apps publicadas de forma segura y la red protegida
- Terminado cuando: los planes 1 a 4 están completos y el plan de seguridad tiene cerrada su prioridad 1

## 🗺️ Los planes, en el orden recomendado
1. [[Plan - Respaldos de servidores]]: primero, para poder recuperar todo si algo sale mal en los demás cambios
2. [[Plan - Cartas porte en VM]]: sacar el sistema de mi computadora
3. [[Plan - Apps móviles con Cloudflare]]: se hace junto con la VM; el túnel vive ahí
4. [[Plan - FortiGate geolocalización y horario]]: al final, cuando las apps ya no dependan de puertos abiertos
5. [[Plan - Seguridad de la empresa]]: lista continua; la prioridad 1 se puede ir haciendo en paralelo

> [!tip] Por qué este orden
> Respaldar antes de mover cosas. La VM y Cloudflare cambian por dónde entran las apps, así que las reglas del FortiGate se escriben después, sobre la forma final.

## ✅ Pasos
> Las tareas viven en el [[Tablero de proyectos]] con la etiqueta de este proyecto. Muévelas allá; aquí se ven solas. El detalle técnico de cada una está en su plan.

```tasks
path includes 0 - Proyectos/Tablero de proyectos
filter by function task.tags.includes('#' + query.file.property('etiqueta'))
not done
group by heading
short mode
hide task count
```

## 🔗 Notas relacionadas
- [[Tablero de proyectos]] · [[Tablero de trabajo]] · [[Mejoras del sistema de cartas porte]] · [[Servidor DOMINIO 2026-10-07]]

## 📝 Bitácora
- 2026-12-10: Proyecto creado con los cinco planes de TI

## 🏁 Cierre (llenar al terminar o descartar)
- Qué salió bien: 
- Qué aprendí: 
- Qué haría distinto: 
