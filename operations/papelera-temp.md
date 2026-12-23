---
title: papelera_temp — proyectos de video pasados (sin_usar / usado)
created: 2026-12-23
updated: 2026-12-23
type: runbook
tags: [runbook, disco, video]
status: active
related: [archivo-video-vault, diagnostico-espacio-disco-vps]
---

# papelera_temp

Carpeta en el VPS: `/root/papelera_temp/`, con `sin_usar/` (proyectos pasados sin uso) y `usado/` (proyectos que se volvieron a usar).

**Regla de Arturo (2026-12-23):** cada vez que se use información de un proyecto de `sin_usar/`, se mueve a `usado/` antes de trabajar con él.

- Mover no libera espacio; borrar sí, y borrar requiere la confirmación de Arturo y una copia verificada en el NAS ([[archivo-video-vault]]).
- Si un proyecto de `usado/` deja de usarse, se devuelve a `sin_usar/`.
- Cada movimiento se registra en `log.md`.
- Estado al 2026-12-23: 15 proyectos en `sin_usar/`, `usado/` vacía.
