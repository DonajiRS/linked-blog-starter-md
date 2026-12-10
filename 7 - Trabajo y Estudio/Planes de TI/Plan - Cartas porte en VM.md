---
creado: 2026-12-10
tipo: trabajo
estado: borrador
temas:
  - "[[Trabajo]]"
---
# Plan: migrar el sistema de cartas porte a una VM

> Parte de [[Seguridad e infraestructura de TI]]. Relacionado con [[Mejoras del sistema de cartas porte]] y [[Plan de cambios]].

## 🎯 Objetivo
Que el sistema de cartas porte (Next.js + Prisma + PostgreSQL) corra en una **máquina virtual propia, encendida siempre, respaldada y documentada**, y no en tu computadora.

Hoy, si tu computadora se apaga, se actualiza o se descompone, los choferes se quedan sin sistema.

## Cómo queda
- **VM:** Ubuntu Server 24.04 LTS (o la versión LTS vigente).
- **Recursos iniciales:** 2–4 vCPU, 8 GB de RAM y 80–100 GB de disco. Hay que medir cuánto ocupan hoy la base y las evidencias.
- **Dentro de la VM, con Docker Compose:**
  - `app`: Next.js en modo producción (`next build` + `next start`)
  - `db`: PostgreSQL con un volumen persistente
  - `cloudflared`: el túnel del [[Plan - Apps móviles con Cloudflare|plan de Cloudflare]]
- **Evidencias (fotos):** en una carpeta o volumen fuera del contenedor, incluida en los respaldos.
- **Variables y secretos** en un archivo `.env` en la VM, fuera de git.

## Decidir
- [ ] ¿En qué hipervisor corre la VM? (Proxmox, Hyper-V, VMware…) ¿Hay espacio suficiente?
- [ ] ¿Docker Compose, o Node + PM2 + PostgreSQL instalados directamente? Docker es más fácil de mover y de reconstruir
- [ ] ¿Cómo se publican actualizaciones? Por ejemplo, `git pull` + `docker compose up -d --build` en la VM, o un script de despliegue

## Pasos
### 1. Preparar
- [ ] Inventario de lo que usa hoy el sistema: versión de Node, versión de PostgreSQL, variables de entorno, puertos, carpeta de evidencias, tareas programadas
- [ ] Medir el tamaño de la base y de las evidencias

### 2. Crear la VM
- [ ] Crear la VM con IP fija interna y un nombre claro, por ejemplo `cartas-porte-01`
- [ ] Instalar actualizaciones, Docker y Docker Compose
- [ ] Usuario sin privilegios para la app, acceso SSH solo con llave y solo desde la red interna
- [ ] Activar las actualizaciones de seguridad automáticas (`unattended-upgrades`)

### 3. Montar el sistema
- [ ] Clonar el repositorio y crear el `docker-compose.yml` y el `Dockerfile`
- [ ] Copiar el `.env` (fuera de git) y ajustar `DATABASE_URL`
- [ ] Levantar PostgreSQL y aplicar las migraciones de Prisma (`prisma migrate deploy`)
- [ ] Probar la app en la red interna con datos de prueba

### 4. Migrar los datos (ventana de cambio)
- [ ] Avisar a los usuarios de una ventana corta, de noche o fin de semana
- [ ] Detener la app en tu computadora
- [ ] `pg_dump` de la base actual y `pg_restore` en la VM
- [ ] Copiar la carpeta de evidencias
- [ ] Revisar conteos: cartas, remisiones, evidencias y pagos coinciden

### 5. Publicar y cerrar
- [ ] Conectar el túnel de Cloudflare a la VM
- [ ] Probar con un chofer real desde su celular
- [ ] Dejar tu computadora apagada para el sistema unos días. Si todo va bien, quitar la instalación vieja
- [ ] Agregar la VM a los [[Plan - Respaldos de servidores|respaldos]]: `pg_dump` cada noche + evidencias + imagen semanal de la VM
- [ ] Monitoreo básico: aviso si la app deja de responder (Uptime Kuma, por ejemplo)
- [ ] Documentar: cómo entrar, cómo actualizar, cómo restaurar

## Plan de regreso (si algo falla)
Mientras no se borre la instalación de tu computadora, se puede volver a encenderla y apuntar el túnel o el puerto otra vez a ella. Por eso la instalación vieja se borra hasta que la VM lleva varios días funcionando bien.

## ✅ Terminado cuando
- El sistema corre solo en la VM y se puede reiniciar sin intervención.
- Tu computadora puede apagarse sin afectar a nadie.
- La VM está en los respaldos y ya se probó restaurar la base.
