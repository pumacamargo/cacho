# Registro: qué grabación es cada toma (y cómo quedó renombrada)

Tabla de consulta. Cada caso de `Tiktok/hamaca/edits/<caso>/input/recording/` con
el mapa **toma del desmenuzado → archivo**, y el nombre final en el NAS.

Verificación obligatoria: **cotejar los bytes** antes y después del renombrado. El
tamaño es la prueba de que cada nombre cayó en el archivo correcto y de que no se
perdió ni se duplicó nada. Herramientas: `tools/nas/{list_dir,rename}.py`.

Convención de nombre (Arturo): **`NN` = número de toma + letra de variante**
(`01A.mp4` = toma 1, primera grabación). **El nombre dice el shot, no el orden de
los archivos** — por eso puede haber huecos.

---

## 27_creatine-coffee_mx — Café con creatina (referencia MX, 32.51 s, 7 tomas)

| Toma | Qué es | Archivo original | Nombre final | Bytes |
|---|---|---|---|---|
| 1 | Gancho con B-roll insertado | `20261202_221252.mp4` | `01A.mp4` | 50,106,387 |
| 2 | Problema / segunda vuelta | `20261202_221306.mp4` | `02A.mp4` | 42,185,695 |
| 3 | Presentador con el producto | `20261202_221337.mp4` | `03A.mp4` | 84,972,231 |
| 4 | Uso del producto (el vaso) | `20261202_221610.mp4` | `04A.mp4` | 96,758,663 |
| 5 | Detalle / reverso de la bolsa | `20261202_221444.mp4` | `05A.mp4` | 58,525,379 |
| 6 | Transición corta | `20261202_221501.mp4` | `06A.mp4` | 42,128,554 |
| 7 | Cierre / CTA | `20261202_221403.mp4` | `07A.mp4` | 79,865,953 |

**Corrección de Arturo (2026-12-04):** yo había asignado por **orden de grabación**
y falló en una — la **toma 4 (el vaso)** es el archivo **más tardío**
(`221610`) y el que yo puse en la 4 (`221403`) va en la **7**. Aplicado el
intercambio y verificado por tamaño (`04A` = 96,758,663 ✓).

Página de comparación:
`https://lemonsushi.com/uploads/vps2/comparaciones-shots/27_creatine-coffee_mx/comparaciones.html`

---

## 28_gel-ducha_mx — Gel perfumado para la ducha (referencia MX, 26.80 s, 5 tomas)

| Toma | Qué es | Archivo original | Nombre final | Bytes |
|---|---|---|---|---|
| 1 | Frasco azul con etiqueta de CUIDADO | `20261202_220551.mp4` | `01A.mp4` | 79,368,139 |
| 2 | Manos abiertas mostrando el problema | `20261202_220816.mp4` | `02A.mp4` | 115,695,722 |
| 3 | Frasco en primer plano | `20261202_220749.mp4` | `03A.mp4` | 66,356,274 |
| 4 | Transición (0.27 s) — **absorbida en la toma 3** | — no se graba — | — | — |
| 5 | Se toca mostrando el problema + CTA | `20261202_220733.mp4` | `05A.mp4` | 40,743,878 |
| — | **Sin toma asignada** | `20261202_220710.mp4` | (sin cambio) | 63,636,400 |

**Corrección de Arturo (2026-12-04):** mi propuesta inicial tenía la 2 y la 5
cambiadas y la 3 mal. Su reparto final: **2 ← `220816`**, **3 ← `220749`**,
**5 ← `220733`**. Verificado por tamaño.

**La toma 4 no existe como archivo:** es una transición que se hace en edición. Su
tiempo (0.27 s) se absorbió en la **toma 3**, que quedó en **10.33–19.77 s**; la
toma 5 conserva su inicio en 19.77 s. La suma sigue dando 26.80 s, sin hueco ni
traslape. Ver la sección de transiciones en [[desmenuzado-recordings]].

Página de comparación:
`https://lemonsushi.com/uploads/vps2/comparaciones-shots/28_gel-ducha_mx/comparaciones.html`

---

## 26_gomitas_mx — Gomitas de melatonina (referencia MX, 9 tomas)

**Sin grabaciones.** El plan pide 9 tomas y la carpeta `input/recording/` no
existe. Es el caso que falta grabar.

---

## Cómo se llena este registro para un caso nuevo

1. Leer el plan de tomas del `breakdown_es.md` (sección `Recordings por intervalo`).
2. Emparejar contra la referencia **comparando gifs** — nunca por orden de grabación.
3. Pedirle a Arturo que confirme; aplicar sus correcciones en el mapa.
4. Renombrar en el NAS con `rename.py` y **verificar por bytes** (antes y después).
5. Agregar aquí la tabla del caso con los bytes.
