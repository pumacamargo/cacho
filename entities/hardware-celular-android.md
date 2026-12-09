---
title: Celular Android
created: 2026-10-10
updated: 2026-12-09
type: entity
tags: [infra]
status: active
confidence: high
related: [hardware-inventario, creator-search-insights-acceso, arturo]
---

# Hardware: Celular Android

Celular Android de Arturo, parte del inventario para proyectos.

## Datos confirmados (2026-12-02)

- **Modelo:** Samsung **SC-53F** (Galaxy japonés), Android.
- **Serial de adb:** `RFGL42NBSHB`.
- **Cómo se llega:** va **conectado por cable USB al Raspberry Pi 5** (`pi5puma01`), y al Pi se
  entra por **Tailscale** (`100.117.79.114`) desde el VPS. El Pi tiene `adb` y lo reconoce:
  `adb devices` → `RFGL42NBSHB  device`.
- **Requiere:** cable **de datos**, **Depuración por USB** activada y el teléfono **desbloqueado**
  (el PIN no se maneja desde el VPS).
- **Uso:** abrir TikTok y su herramienta *Creator Search Insights* para sacar listas de temas y
  capturas de pantalla. Procedimiento completo en [[creator-search-insights-acceso]].

## Red

- **Tailscale**: el teléfono **no es nodo** de la red; se llega a él **a través del Pi**.
- En la red local no conviene identificarlo por IP: usa **MAC aleatoria**, así que aparece como
  dispositivo "Unknown" en el barrido (el 2026-12-02 apareció en `192.168.0.9`).

## Uso

Dispositivo móvil para proyectos: consulta de TikTok (Creator Search Insights) y capturas.
Parte del inventario: [[hardware-inventario]]. Relacionado a [[arturo]].

**Cuentas de TikTok con sesión en el teléfono (2026-12-09):** `hamaca.azul` y `hamaca.shop`;
**Totocha no tiene sesión aquí**. Cómo verlas y cambiar de cuenta: [[creator-search-insights-acceso]]
§«Cambiar de cuenta (Switch account)».

## Pendiente

- Nada bloqueante. Opcional: fijarle IP por DHCP en el router. **Al Pi sí conviene fijársela**,
  porque cambia con cada reinicio (el 2026-12-02 amaneció en `192.168.0.11`, antes `.15`).
