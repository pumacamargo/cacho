---
title: Raspberry Pi 5
created: 2026-10-10
updated: 2026-10-10
type: entity
tags: [infra]
status: active
confidence: high
---

# Hardware: Raspberry Pi 5

Raspberry Pi 5 de Arturo, en la red Tailscale como nodo `pi5puma01`.

## Red

- **IP Tailscale**: `100.117.79.114`
- **Nodo**: `pi5puma01`
- **OS**: Linux (activo)

## Uso

Disponible como dispositivo para **proyectos** de Arturo. Detalles de modelo,
RAM y servicios por documentar. Parte del inventario: [[hardware-inventario]].
Uso típico en proyectos de [[arturo]].

## Pendiente

- Completar modelo/RAM/modelo 4GB/8GB y qué corre.

## 2026-12-07 — su Chromium dejó de cargar páginas (bug del build de Raspberry Pi)

Después de un reinicio, el Chromium del Pi (build `+rpt` de Raspberry Pi en Debian 13
trixie) dejó de cargar **cualquier** página: carga archivos locales ✓, hace sus propias
peticiones internas ✓, pero las páginas quedan **en blanco** ✗ — la petición nunca
completa (`--dump-dom` con timeout devuelve un body vacío). `curl` sí saca todo ✓.

**Probado y descartado** (todo esto NO es la causa): DNS del sistema, DoH, IP fija,
`--host-resolver-rules`, proxy (ninguno), firewall y Tailscale (`--accept-dns`,
`--netfilter-mode`), extensiones del sistema (ninguna), el lanzador `/usr/bin/chromium`
vs el binario directo, sandbox, GPU, `--single-process`, `--in-process-gpu`, sin QUIC,
`/dev/shm` (4 GB libres), políticas (ninguna) y reinstalar el paquete (subió 153→156).
**Reiniciar el Pi tampoco lo arregla.** Hay reportes del mismo síntoma en
`RPi-Distro/chromium` (ventana blanca sin navegación) y en `raspberrypi/trixie-feedback`.

**Consecuencia práctica:** TikTok **no** se puede leer desde el Pi mientras esto siga.
La lectura **pública** del perfil sí funciona desde el VPS (seguidores, likes, número de
posts, bio), pero la **lista de posts** la pide con login → para eso hoy solo queda la
app del celular o arreglar el navegador en persona.
