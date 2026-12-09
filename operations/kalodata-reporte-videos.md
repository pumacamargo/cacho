---
title: Reporte diario — videos con más productos vendidos (Kalodata)
created: 2026-12-02
updated: 2026-12-09
type: runbook
tags: [kalodata, tiktok-shop, runbook, diario, reporte]
status: active
confidence: high
related: [kalodata-acceso, kalodata-paneles]
---

# Reporte diario — videos con más productos vendidos

**Lo que pide Arturo seguido:** *los videos con más productos vendidos* (normalmente de **ayer**),
como imagen. Este runbook lo deja en un solo paso.

**Antes de empezar:** la cadena tiene que estar viva — ver [[kalodata-acceso]] (Chromium en el Pi +
túnel `-L 9222:localhost:9222`). Sin eso no hay nada que hacer.

## La secuencia (5 pasos, todos por código)

1. `Page.navigate` a `https://www.kalodata.com/video`
2. **Filtro de fechas** → botón de fecha + opción + Submit (abajo el código exacto)
3. **Ordenar** por **Item Sold** descendente (clic en la cabecera; alterna en cada clic)
4. `Page.captureScreenshot` (JPEG calidad 88–90)
5. Mandar la imagen + **traducir los títulos al español** y leer los números clave

## La clave del filtro de fechas (esto costó horas — no lo redescubras)

El calendario **no** se puede manejar buscando por texto ni con `element.click()`.
**Hay que buscar por la clase CSS** `hover:bg-filterOptionBgHover`, que marca todo lo clickeable,
y usar un **clic real** (`Input.dispatchMouseEvent`).

```python
# 1) abrir el botón de fecha
[...document.querySelectorAll('div')].filter(e => /hover:bg-filterOptionBgHover/.test(e.className||''))
#    -> el que contiene "Last 30 Days ..." ; clic real en su centro

# 2) leer las opciones (ya desplegadas), mismas clase
#    -> "Yesterday (12/01)", "Last 7 Days", "Last 30 Days", "Customize"
#       cada una con su getBoundingClientRect() -> clic real en el centro de "Yesterday"

# 3) Submit (div/button cuyo texto sea exactamente "Submit") -> clic real
# 4) verificar: el panel debe mostrar "Yesterday (12/01)"
```

Clic real (obligatorio):

```python
async def click(x, y):
    for t in ("mousePressed", "mouseReleased"):
        await cmd("Input.dispatchMouseEvent",
                  {"type": t, "x": int(x), "y": int(y), "button": "left", "clickCount": 1})
```

## Ordenar por unidades vendidas

La cabecera **Item Sold** alterna ascendente/descendente en cada clic. **Verificar**: leer los
primeros valores de la columna y comprobar que van de mayor a menor. Si arriba aparece **0**, está
ascendente: dar **otro clic**.

## Entregable (formato que Arturo espera)

1. **La imagen** de la tabla (los 6 primeros bastan)
2. **Los títulos traducidos al español** — obligatorio, Arturo no lee japonés
3. **Los números clave por video**: unidades vendidas · ingresos · vistas · **GPM** (rentabilidad por
   mil vistas) · y si aplica, Ad CPA / Ad View Ratio
4. **Una lectura corta**: qué patrón se ve (p. ej. creadores con pocos seguidores y muchas ventas)
5. **Los videos descargados** (los mismos N, sin marca de agua) — **SIN PREGUNTAR.** Regla de Arturo
   (2026-12-09): *«cuando te pida los videos no me preguntes si quiero los videos, solo mándalos»*. Si
   pide el reporte o «los videos», el entregable **incluye** los MP4 bajados y mandados en orden, no una
   pregunta de si los quiero bajar. (Bajada: bucle de `references/cdp-y-filtros.md`; nombrar
   `videoN_<vendidos>.mp4`.)


## Pitfalls

- El filtro de fechas **se resetea** al recargar la página: hay que reaplicarlo en cada reporte.
- La portada muestra «Log in» aunque haya sesión; el indicador real es `/product`.
- **No cerrar la ventana de Chromium del Pi** (ahí vive la sesión).
- El popup de anuncios de Kalodata puede tapar la tabla: cerrarlo (a veces basta `Escape`).
- La cabecera **Item Sold** aparece duplicada en el DOM: usar la última coincidencia.
- **La tabla sale por defecto en vista de TARJETAS y ahí NO se ve Item Sold.** Hay que cambiar a **vista de
  lista**: el conmutador es `span[class*="view-mode-segmented"]` y sus dos opciones son
  `div[data-slot="tabs-trigger"]` — se clica la que tiene **`data-active="false"`** (medido 2026-12-09). Sin
  ese cambio no hay columna de unidades y el entregable queda sin vendidos.
- **El orden por Item Sold se pone con el DESPLEGABLE, no con la cabecera.** En tarjetas no hay cabecera: se
  clica el botón de orden (el que dice p. ej. `Revenue · High to Low`, arriba a la derecha) y ahí aparece la
  opción `Item Sold`; luego el botón muestra `Item Sold · High to Low`. (La cabecera solo existe en la vista de
  lista.)

## Ejemplo de salida (2026-12-02, datos de ayer 12/01)

| # | Video (traducido) | Creador | Vendidos | Ingresos | Vistas | GPM |
|---|---|---|---|---|---|---|
| 1 | «¡Ahora mucha gente puede comprarlo a 1 yen!» | @damarenai_chiho (302.5K) | 4207 | 2M円 | 6.15M | 343円 |
| 2 | «¡Los farmacéuticos están usando esto!» | @kazuma_select | 3399 | 506k円 | 4.58M | 110円 |
| 3 | «El tiempo de ver videos y de jugar…» | @digi.tama (8.5K) | 2996 | 3M円 | 5.69M | 606円 |
| 4 | «¡Para quien quiere mejorar su cabello!» | @maeda.official.011 (33.5K) | 2862 | 389k円 | 1.9M | 204円 |
| 5 | «Para los de 40, el tema del momento…» | @room_asmi (124.9K) | 2215 | 1M円 | 4.54M | 298円 |

*(esos son del rango de 30 días; con el filtro de ayer cambian los números)*
