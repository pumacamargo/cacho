---
title: Google Flow — generar imágenes (Nano Banana 3, 4 a la vez, 4:3) y sacarlas
created: 2026-12-25
updated: 2026-12-25
type: runbook
tags: [google-flow, nano-banana, imagenes, chromium, raspberry-pi, para-agentes]
status: active
confidence: high
related: [google-flow-acceso]
---

# Google Flow — generar imágenes

Prerrequisito: la sesión de Google de Arturo está guardada en el perfil de Flow (ver [[google-flow-acceso]]). La ventana corre en el Pi con depuración solo en localhost: `127.0.0.1:9223`. Desde el VPS se alcanza con `ssh -f -N -L 9223:127.0.0.1:9223 root@100.117.79.114`. Usa el Python de la venv de trabajo (el Pi no tiene `websockets`).

> Regla: el agente nunca escribe ni lee la contraseña. Generar consume créditos: solo con OK explícito de Arturo para esa tanda.

## Pasos verificados (2026-12-25)

1. **Abrir el proyecto** en la ventana (`https://flow.google.com/project/<id>`). Si no hay proyecto, botón "New project" (`button` con texto `New project`) y clic real con `Input.dispatchMouseEvent`.
2. **Ajustes** (botón de la barra inferior con texto `🍌 Nano Banana 3 · crop_16_9 · x2`, se localiza por texto):
   - Abrirlo, luego `x4` (la opción de cantidad; el texto del botón pasa a `x4`).
   - Relación de aspecto: el desplegable `16:9` (dentro del popover) → opción `4:3 | TV`. En el listado del 2026-12-25 solo aparecieron 16:9 y 4:3 (no se encontró 1:1, pero no se revisó exhaustivamente: si se necesita cuadrado, revisar el desplegable con captura antes de dar por hecho).
   - Modo `Image` (no `Video`). Modelo `Nano Banana 3`.
   - Cerrar el popover con Escape.
3. **Escribir el prompt**: clic en el editor `.ProseMirror` (placeholder "What do you want to create?") y luego `Input.insertText` con el texto completo. **No** usar `type` por tecla ni `fill`: un primer intento sin texto quedó vacío y Flow respondió "Prompt must be provided". Verificar con `document.querySelector('.ProseMirror').innerText` antes de enviar.
4. **Enviar**: el botón flecha (`arrow_forward`) a la derecha de la barra. Esperar ~100 s (4 imágenes).
5. **Descargar**: desde la página, `img` con `naturalWidth > 300` y `src` http; `fetch` dentro de la página y pasar el blob a base64 (así se usa la sesión del navegador). Las imágenes salen en **WebP**. (No se probó bajarlas directamente con `curl` desde fuera; el método de la página es el que funcionó.)
6. **Convertir a JPG** (Arturo prefiere JPG comprimido) y verificar medidas. Entregar en el chat con `MEDIA:/ruta/absoluta.jpg`.

## Coste

- El menú dice "Generating will use 0 credits" para esta configuración, pero **eso no es fiable**. El 2026-12-25, tras varias tandas del mismo día, una generación falló con «You've reached your usage limit. Please try again later… You have not been charged for this generation». Es un límite de uso diario de Flow (no un coste por imagen). Antes de volver a generar hay que esperar al reinicio del límite o revisar el plan. No reintentar en bucle.

## Scripts (en `tools/google-flow/`)

| Script | Qué hace |
|---|---|
| `captura.py <salida.png>` | captura de pantalla de la pestaña de Flow (para verificar con vista) |
| `inspeccionar.py` | lee URL, título, diálogos y primeras líneas de texto |
| `ajustar_4x_4-3_y_prompt.py` | abre ajustes, elige 4:3, cierra con Escape y escribe el prompt (**editar `PROMPT` antes**) |
| `enviar.py` | clic en la flecha de envío |
| `descargar.py <carpeta>` | baja las 4 imágenes en WebP desde la página |

Los scripts asumen puerto 9223 y el "punto" del botón de envío (1257,796) y del editor (667–760,786–796): si cambia el layout de Flow, relocalizar con `captura.py` + vision antes de hacer clic.

## Trampas

- **No cerrar la ventana con kill -9**: se pierde la sesión. Cierre con SIGTERM al proceso principal (sin `--type=`).
- Relanzar con el mismo `--user-data-dir` y el entorno de Wayland (ver [[google-flow-acceso]]).
- Los popups promocionales de Flow (Nano Banana 3, editor de imagen, Layers and SVGs) se cierran con su botón `close`, clic real.
- Las descargas en la carpeta de scratch se borran a las 24 h: mover a un sitio permanente si hay que conservarlas.
