---
creado: 2026-12-10
tipo: trabajo
estado: borrador
temas:
  - "[[Trabajo]]"
---
# Plan: FortiGate, solo México y solo en horario laboral

> Parte de [[Seguridad e infraestructura de TI]]. Conviene hacerlo **después** de [[Plan - Apps móviles con Cloudflare|pasar las apps a Cloudflare]], porque eso cambia de dónde llegan las conexiones.

## 🎯 Objetivo
1. **Entradas:** solo aceptar conexiones desde México.
2. **Horario:** fuera del horario laboral no entra ni sale tráfico de los usuarios.

Todo esto sin bloquear lo que sí debe funcionar de noche (respaldos, actualizaciones, tu acceso de emergencia).

## ⚠️ Antes de empezar: decisiones importantes
> [!warning] Geolocalización solo para las **entradas**
> Bloquear las **salidas** hacia fuera de México rompería casi todo: Microsoft 365, Google, WhatsApp, actualizaciones de Windows, servicios en la nube y la mayoría de los PAC de timbrado usan servidores en Estados Unidos. La regla "solo México" se aplica **a lo que entra**. Lo que sale se controla con el horario y con los perfiles de seguridad.

> [!warning] Choferes y apps móviles
> Los choferes usan la app en ruta y a veces fuera de horario. Si la app se publica directamente por el FortiGate, el bloqueo por horario y por país los afectaría. Con [[Plan - Apps móviles con Cloudflare|Cloudflare Tunnel]] las apps ya no pasan por estas reglas de entrada, y el filtro de país se pone en Cloudflare.

> [!danger] No quedarte fuera
> - Respaldar la configuración del FortiGate antes de cada cambio: **System → Configuration → Backup**.
> - Hacer los cambios desde la red interna, no desde fuera.
> - Mantener una regla de administración que **no** dependa del horario.

## Decidir
- [ ] Horario laboral exacto. Por ejemplo, lunes a viernes de 7:30 a 19:00 y sábado de 8:00 a 14:00.
- [ ] Qué equipos necesitan salir **siempre**: servidores (actualizaciones, respaldos a la nube, NTP), reloj checador, cámaras y el servidor de Alpha si alguien timbra tarde.
- [ ] Quién necesita entrar desde fuera (VPN) y si alguno viaja fuera de México.

## Configuración (FortiOS)
### 1. Objeto de país
```
config firewall address
    edit "Geo-Mexico"
        set type geography
        set country "MX"
    next
end
```

### 2. Horario laboral
```
config firewall schedule recurring
    edit "Horario-LV"
        set day monday tuesday wednesday thursday friday
        set start 07:30
        set end 19:00
    next
    edit "Horario-Sab"
        set day saturday
        set start 08:00
        set end 14:00
    next
end
config firewall schedule group
    edit "Horario-laboral"
        set member "Horario-LV" "Horario-Sab"
    next
end
```

### 3. Entradas solo desde México
- En cada regla WAN → interna que publique un servicio (VIP), poner **origen = `Geo-Mexico`** en lugar de `all`.
- **VPN:** limitar el origen de la VPN a `Geo-Mexico`. En SSL-VPN se hace en `config vpn ssl settings` → `set source-address "Geo-Mexico"`. En IPsec se hace con una *local-in policy*.
- **Administración del FortiGate:** no exponerla a internet. Si es necesario, limitarla con *trusted hosts* a IPs conocidas.

### 4. Salidas solo en horario laboral
- En las reglas LAN → WAN de los **usuarios**, cambiar `schedule always` por `schedule "Horario-laboral"`.
- Activar `set schedule-timeout enable` en esas reglas, para que las conexiones abiertas se corten cuando termina el horario.
- Crear **encima** una regla de excepción con `schedule always`, solo para los servidores y equipos de la lista de "salen siempre", y solo hacia lo que necesitan.

### 5. Probar
- [ ] Desde un celular con datos móviles (México): la VPN y los servicios publicados funcionan.
- [ ] Con una VPN de otro país en el celular: la conexión es rechazada.
- [ ] Después del horario: una PC de usuario ya no navega, y el respaldo nocturno sí corre.
- [ ] Revisar los registros (**Log & Report → Forward Traffic**) durante la primera semana.

## Pasos
- [ ] Respaldar la configuración actual del FortiGate
- [ ] Decidir horario y lista de equipos que salen siempre
- [ ] Crear el objeto Geo-Mexico y los horarios
- [ ] Aplicar Geo-Mexico a la VPN y a los servicios publicados
- [ ] Aplicar el horario a las reglas de usuarios, con excepciones
- [ ] Pruebas (sección 5)
- [ ] Avisar a los usuarios del nuevo horario
- [ ] Documentar las reglas y el porqué de cada excepción

> [!note] La geolocalización por IP no es perfecta
> Algunas IPs de celular o de servicios en la nube aparecen en otro país. Si alguien legítimo queda bloqueado, revisar el registro y agregar una excepción puntual.
