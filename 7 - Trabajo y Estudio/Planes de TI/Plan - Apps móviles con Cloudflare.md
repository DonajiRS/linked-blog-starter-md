---
creado: 2026-12-10
tipo: trabajo
estado: borrador
temas:
  - "[[Trabajo]]"
---
# Plan: publicar las apps móviles con un dominio en Cloudflare

> Parte de [[Seguridad e infraestructura de TI]]. Se hace **junto con** [[Plan - Cartas porte en VM|la migración a la VM]]: el túnel de Cloudflare se instala en la VM.

## 🎯 Objetivo
Que las apps (cartas porte, app de choferes, etc.) se usen desde internet con un dominio propio y HTTPS, **sin abrir puertos en el FortiGate**. Cloudflare filtra el tráfico antes de que llegue a la empresa.

## Cómo queda
```
Celular del chofer ──HTTPS──▶ Cloudflare (país, WAF, límite de intentos)
                                  │
                       Cloudflare Tunnel (sale desde la VM)
                                  ▼
                        VM de cartas porte (red interna)
```
- El **túnel sale** desde la VM hacia Cloudflare. No hace falta reenviar puertos ni tener IP fija.
- Los puertos abiertos hoy en el FortiGate para las apps **se cierran** al final.

## Decidir
- [ ] Dominio a usar, por ejemplo `cartas.empresa.com.mx` o `app.empresa.com.mx`. ¿Ya existe el dominio? ¿Quién lo administra?
- [ ] Lista de apps o servicios que hoy están expuestos y en qué puerto
- [ ] Qué partes son solo internas o de administración (panel de gestión, por ejemplo): esas se protegen además con Cloudflare Access

## Pasos
### 1. Dominio en Cloudflare
- [ ] Crear cuenta de Cloudflare de la empresa (con MFA y un correo de TI, no personal)
- [ ] Agregar el dominio y cambiar los servidores DNS en el registrador
- [ ] Copiar los registros DNS actuales (correo: MX, SPF, etc.) y revisar que no falte ninguno

### 2. Túnel
- [ ] Instalar `cloudflared` en la VM de cartas porte
- [ ] Crear el túnel en **Zero Trust → Networks → Tunnels**
- [ ] Publicar `cartas.empresa.com.mx` hacia `http://localhost:<puerto de la app>`
- [ ] Probar desde datos móviles

### 3. Seguridad en Cloudflare
- [ ] SSL en modo **Full (strict)** y "Siempre usar HTTPS"
- [ ] **Regla WAF por país:** bloquear todo lo que no venga de México. Reemplaza la regla del FortiGate para estas apps. Si un chofer viaja fuera, se agrega una excepción
- [ ] **Límite de intentos** en la ruta de inicio de sesión, contra ataques de contraseñas
- [ ] Activar Bot Fight Mode
- [ ] **Cloudflare Access** (gratis hasta 50 usuarios) para pantallas de administración: piden correo + código antes de llegar a la app

### 4. Apps
- [ ] Cambiar la URL de la API en la app móvil y en el front al dominio nuevo
- [ ] Revisar que la subida de fotos de evidencia funcione. En el plan gratis el límite es de 100 MB por petición, de sobra para fotos comprimidas
- [ ] Revisar que los mapas y las notificaciones funcionen

### 5. Cambio y cierre
- [ ] Mantener la forma antigua unos días en paralelo
- [ ] Cuando todos los choferes usen la versión nueva, **cerrar los puertos y VIPs** del FortiGate que exponían las apps
- [ ] Documentar dominio, túnel, reglas y quién tiene acceso a la cuenta de Cloudflare

## ✅ Terminado cuando
- Las apps funcionan con `https://…dominio…` desde datos móviles.
- El FortiGate ya no tiene puertos abiertos hacia esas apps.
- Las conexiones desde fuera de México se bloquean en Cloudflare.
