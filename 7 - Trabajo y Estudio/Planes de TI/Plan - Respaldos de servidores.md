---
creado: 2026-12-10
tipo: trabajo
estado: borrador
temas:
  - "[[Trabajo]]"
---
# Plan: respaldos cíclicos de los servidores

> Parte de [[Seguridad e infraestructura de TI]]. Va **primero**: antes de mover servidores o cambiar reglas del firewall, todo lo importante debe poder recuperarse.

## 🎯 Objetivo
Que cualquier servidor importante se pueda recuperar si falla un disco, se borra algo por error o entra un ransomware, **perdiendo como máximo un día de trabajo**.

Terminado cuando:
- Cada servidor crítico tiene respaldos automáticos.
- Hay una copia fuera de la oficina o desconectada.
- Ya se hizo **una restauración de prueba** que funcionó.

## 1. Inventario: qué hay que respaldar
| Servidor / sistema | Qué contiene | ¿Qué tan grave si se pierde? | Cada cuánto cambia | Cómo se respalda |
| --- | --- | --- | --- | --- |
| Dominio (controlador de dominio) | Usuarios, equipos, políticas | Crítico | Poco | Estado del sistema / imagen completa |
| Base de datos de Alpha / Contpaq | Contabilidad, facturas, timbrado | Crítico | Diario | Respaldo de la base + imagen |
| Sistema de cartas porte (PostgreSQL + evidencias) | Cartas, remisiones, fotos | Crítico | Diario | `pg_dump` + carpeta de evidencias |
| Servidor remoto / virtual | Escritorios remotos | Alto | Semanal | Imagen |
| Reloj checador | Asistencias | Medio | Diario | Exportación o base |
| Carpetas compartidas | Documentos | Alto | Diario | Archivos incrementales |

- [ ] Completar la tabla con todos los servidores reales: nombre, IP, sistema operativo, tamaño de disco y dónde corre (físico o virtual).
- [ ] Marcar cuáles son críticos.

## 2. La regla 3-2-1 (y un 1 extra)
- **3** copias de los datos: el original y dos respaldos.
- **2** medios distintos, por ejemplo un NAS o disco de respaldo y la nube.
- **1** copia fuera de la oficina.
- **+1** copia **inmutable o desconectada**, que un ransomware no pueda borrar: disco que se desconecta, nube con bloqueo de objetos o NAS con instantáneas de solo lectura.

## 3. Calendario de respaldos (ciclo)
| Frecuencia | Qué | Cuántas se guardan |
| --- | --- | --- |
| Diario, de noche | Incremental de servidores críticos + respaldo de bases de datos | 14 días |
| Semanal, domingo | Completo (imagen) | 8 semanas |
| Mensual | Copia completa a medio externo o nube | 12 meses |
| Anual | Copia de cierre de año (contabilidad) | 5 años o lo que pida el SAT |

> [!warning] Horario
> Los respaldos corren de noche. Si se aplica la regla de "sin conexiones fuera de horario" en el [[Plan - FortiGate geolocalización y horario|FortiGate]], **hay que dejar una excepción** para el tráfico de respaldo hacia el NAS o la nube.

## 4. Herramientas posibles (elegir según lo que haya)
- **Servidores Windows:** Veeam Agent (gratis), o Veeam Backup & Replication Community Edition (gratis hasta 10 equipos). Otra opción es Windows Server Backup.
- **Si los servidores son VMs:** respaldar la VM completa desde el hipervisor (Proxmox Backup Server, Veeam o el respaldo de Hyper-V/VMware).
- **PostgreSQL (cartas porte):** `pg_dump` cada noche con un script programado, más la carpeta de evidencias.
- **SQL Server (Contpaq/Alpha):** plan de mantenimiento con respaldo completo diario y, si hace falta, respaldo de log.
- **Destino:** un NAS en la red + una nube (Backblaze B2, Wasabi o Azure) con cifrado.

## 5. Pasos
- [ ] Terminar el inventario (sección 1)
- [ ] Definir dónde se guardan los respaldos (NAS, disco, nube) y cotizar
- [ ] Instalar y configurar la herramienta de respaldo
- [ ] Programar el respaldo diario de bases de datos
- [ ] Programar imágenes semanales de los servidores críticos
- [ ] Configurar la copia fuera de la oficina e inmutable
- [ ] Activar alertas por correo si un respaldo falla
- [ ] **Hacer una restauración de prueba** (por ejemplo, restaurar la base de cartas porte en una VM de prueba)
- [ ] Documentar cómo restaurar cada servidor, paso a paso
- [ ] Poner un recordatorio mensual: revisar respaldos y probar una restauración

## ✅ Cómo sé que funciona
- Cada mañana llega (o no llega) un correo de error. Revisar el panel una vez por semana.
- Una restauración de prueba al mes, alternando servidores.
- Saber cuánto tarda en volver a funcionar cada servidor. Si es demasiado, ajustar.
