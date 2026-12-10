---
creado: 2026-12-10
tipo: trabajo
estado: borrador
temas:
  - "[[Trabajo]]"
---
# Plan: más seguridad para la empresa

> Parte de [[Seguridad e infraestructura de TI]]. A diferencia de los otros planes, este **no termina**: es una lista de mejoras que se van cerrando por prioridad.

## 🎯 Objetivo
Reducir las formas más comunes en que una empresa pequeña es atacada: robo de contraseñas, correos de phishing, ransomware, equipos sin actualizar y accesos de más.

## Prioridad 1: lo que más protege por menos esfuerzo
- [ ] **Doble factor (MFA)** en el correo, la VPN, el FortiGate, Cloudflare y GitHub
- [ ] **Respaldos con copia desconectada:** ver [[Plan - Respaldos de servidores]]
- [ ] **Actualizar el firmware del FortiGate** a una versión recomendada por Fortinet, y revisar avisos de seguridad cada mes
- [ ] **Actualizaciones automáticas de Windows** en servidores y PCs, con una ventana de reinicio definida
- [ ] **Quitar la administración del FortiGate y de los servidores desde internet:** solo desde la red interna o la VPN
- [ ] **Antivirus o EDR** en todos los equipos y servidores, con la consola revisada cada semana

## Prioridad 2: ordenar accesos
- [ ] Inventario de usuarios: dar de baja cuentas de gente que ya no está
- [ ] Nadie trabaja a diario con cuenta de administrador. Las cuentas de admin son aparte
- [ ] Contraseñas largas y un gestor de contraseñas para TI (Bitwarden, por ejemplo)
- [ ] Cambiar las contraseñas por defecto de cámaras, reloj checador, impresoras y switches
- [ ] Revisar quién tiene acceso a carpetas compartidas, Alpha, Contpaq y cartas porte

## Prioridad 3: red
- [ ] **Separar la red en VLANs:** servidores, usuarios, invitados/Wi-Fi, cámaras y reloj checador. Así lo que se infecta en una no salta a las otras
- [ ] Wi-Fi de invitados aislado de la red interna
- [ ] Activar en el FortiGate los perfiles de seguridad (IPS, antivirus y filtro web) en las reglas de salida
- [ ] Reglas de [[Plan - FortiGate geolocalización y horario|país y horario]]
- [ ] Apps publicadas por [[Plan - Apps móviles con Cloudflare|Cloudflare Tunnel]]: ningún puerto abierto hacia dentro

## Prioridad 4: correo
- [ ] Configurar **SPF, DKIM y DMARC** del dominio para que nadie mande correos haciéndose pasar por la empresa
- [ ] Filtro de correo con aviso de "remitente externo"

## Prioridad 5: personas y procesos
- [ ] Plática corta con el equipo sobre phishing: cómo reconocer correos falsos y a quién avisar
- [ ] Regla: ningún cambio de cuenta bancaria o pago urgente se aprueba solo por correo; siempre se confirma por teléfono
- [ ] Hoja de **qué hacer si hay un incidente**: a quién llamar, desconectar el equipo, no apagarlo, avisar a TI
- [ ] Guardar los registros del FortiGate y de los servidores al menos 90 días

## Revisión mensual (15 minutos)
- [ ] ¿Los respaldos corrieron y se probó una restauración?
- [ ] ¿Hay actualizaciones pendientes en el FortiGate, los servidores o los equipos?
- [ ] ¿Algún usuario nuevo o que se fue?
- [ ] ¿Algo raro en los registros del FortiGate o en el antivirus?
