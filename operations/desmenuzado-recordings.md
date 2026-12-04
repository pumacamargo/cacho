---
title: Grabaciones por toma
created: 2026-12-04
updated: 2026-12-04
type: runbook
tags: [runbook, cli, almacen]
status: active
related: [recording-cuts, acceso-nas-polaris]
---

# Grabaciones por toma: identificar, comparar y renombrar (`01A.mp4`)

Runbook para tomar las grabaciones crudas de un caso de `edits/` y dejarlas
nombradas con el **número de toma del desmenuzado** (`01A.mp4`, `02A.mp4`, …),
que es la convención de Arturo: el nombre dice a qué shot del desmenuzado
corresponde el archivo.

Probado en `27_creatine-coffee_mx` (7 tomas ↔ 7 grabaciones) el 2026-12-04.

## 0. Dónde vive cada cosa

| Qué | Dónde |
|---|---|
| Desmenuzado del caso (referencia) | `/root/desmenuzados-video/<caso>/breakdown_es.md` |
| Cuadros y gifs de la referencia | `/root/desmenuzados-video/<caso>/shots/` (`s01.gif`…, `shotlist.json`, `intervals.json`) |
| Transcripción del audio de la referencia | `/root/desmenuzados-video/<caso>/transcript.json` |
| **Grabaciones crudas** | NAS: `Tiktok/hamaca/edits/<caso>/input/recording/` |
| Herramientas del NAS | `/root/video-breakdown-235f/tools/nas/` (venv `/root/.venvs/nas-smb/bin/python`) |

## 1. Leer el plan de tomas

El `breakdown_es.md` trae la sección **`## Recordings por intervalo`**: una fila
por toma con rango de tiempo, encuadre, ángulo, movimiento y qué hay que grabar.
Ese es el **plan**; las grabaciones son su ejecución.

```bash
awk '/^## Recordings por intervalo/,/^## Video editing/' \
    /root/desmenuzados-video/<caso>/breakdown_es.md
```

`shots/shotlist.json` clasifica las tomas por tipo — útil para emparejar por
**acción** y no solo por orden:

- **A** Gancho con B-roll insertado — el presentador **señala** el recuadro
- **B** Presentador con el producto — de frente, producto en mano
- **C** Uso y detalle — manos usando o mostrando de cerca
- **D** Transiciones — cuadro corto de paso, sin diálogo

**Cuadre esperado**: el número de tomas del plan debe igualar el número de
archivos en `input/recording/`. Si no cuadra, falta grabar (caso
`26_gomitas_mx`: 9 tomas planificadas y carpeta `recording/` inexistente).

## 2. Traer las grabaciones (o no traerlas)

**Preferencia de Arturo: el video no debe salir del NAS.** La PC (`PumaDeskAsus`)
lee el NAS directo por `P:`, así que lo ideal es generar ahí los gifs y bajar solo
los gifs. Ver el aviso de la sección 6.

Vía VPS (funciona, pero mueve cientos de MB):

```bash
cd /root/video-breakdown-235f/tools/nas
/root/.venvs/nas-smb/bin/python get.py \
  "Tiktok/hamaca/edits/<caso>/input/recording/<archivo>.mp4" \
  /root/desmenuzados-video/<caso>/recordings/<archivo>.mp4
```

El `get.py` imprime `OK <ruta> <bytes> <sha256>`. **Cotejar el tamaño** contra el
listado del NAS antes de dar por buena la descarga: un archivo incompleto no
falla ruidosamente, simplemente rompe el gif después.

```bash
/root/.venvs/nas-smb/bin/python list_dir.py "Tiktok/hamaca/edits/<caso>/input/recording"
```

## 3. Emparejar toma ↔ grabación

**No asumir que el orden de grabación es el orden de las tomas.** En el `27` la
asignación por orden falló en una: la toma 4 (el vaso) era el archivo **más
tardío** y el que le seguía por hora iba en la 7. El orden es una **hipótesis**,
no un hecho.

Método que funciona:

1. Generar un **gif por grabación** (sección 4) y un **cuadro de la referencia**.
2. Poner los pares lado a lado en una página (sección 5) y **pedirle a Arturo que
   confirme**. Él conoce el material y corrige en segundos.
3. Aplicar las correcciones en el **mapa explícito** del generador, nunca
   reordenando archivos a mano.

## 4. Pitfall: grabaciones 4K verticales y la bandera de rotación

Las grabaciones del teléfono son **4K verticales** pero se guardan como
`3840×2160` con **bandera de rotación** en el contenedor. Consecuencia:

- `ffmpeg -vf scale=360:-1` calcula el ancho **antes** de rotar → devuelve un
  **recorte de pared** ✗ (parece que el presentador no está en cuadro).
- `ffmpeg -ss <t> -i v.mp4 -frames:v 1 ...` **sí** aplica la rotación bien.

**Solución que funciona**: extraer cuadros con ffmpeg y **ensamblar el gif con
PIL**, sin pedirle a ffmpeg que escale el video completo.

```python
# por cada cuadro del tramo
subprocess.run(["ffmpeg","-v","error","-ss",str(t),"-i",video,"-frames:v","1",
                "-vf","scale=300:-1","-q:v","3", out_jpg, "-y"])
# luego
ims[0].save(out_gif, save_all=True, append_images=ims[1:],
            duration=int(1000/fps), loop=0, optimize=True)
```

Elegir el tramo **donde se ve la acción** de la toma (p. ej. 1.0–4.0 s para un
gancho donde el presentador señala), no los primeros segundos, que suelen ser de
acomodo.

## 5. Página de comparación para revisar en el FTP

Arturo pidió revisar esto en el navegador, no por chat: «ponmelos en un html en
el ftp para que sea mas facil revisarlos».

Generador: `/root/desmenuzados-video/<caso>/build_comparaciones.py`
- `MAPA = {toma: archivo.mp4}` — el mapa **explícito** (aquí van las correcciones).
- `TOMAS` — nombre, descripción, rango de tiempo y encuadre de cada toma.
- Copia los `shots/s0N.gif` de la referencia y genera `shotN_mia.gif` por toma.
- CSS con `img{max-height:460px}` — las verticales ocupan toda la columna si no.

Publicación (endpoint y credenciales en `/root/.config/ftp/config.json`):

```bash
cd /root/desmenuzados-video/_tools
python3 publish_ftp.py put <archivo> /public_html/uploads/vps2/comparaciones-shots/<caso>/
```

URL resultante:
`https://lemonsushi.com/uploads/vps2/comparaciones-shots/<caso>/comparaciones.html`

**Verificar siempre** con `curl -o /dev/null -w "%{http_code} %{size_download}"`.
Ojo: el CDN **cachea**; para comprobar el contenido nuevo hay que forzar
`?v=N`. Al pedirle a Arturo que revise, recordarle **Ctrl+Shift+R**.

## 6. Aviso: la PC no tiene ffmpeg (pendiente)

`pumassh` permite leer el NAS desde la PC (`P:\Tiktok\hamaca\edits\...`) sin
bajar nada, pero la PC **no tiene ffmpeg** ✗ — se buscó en las rutas típicas, en
WinGet y en DaVinci Resolve. Sin ffmpeg no puede convertir tramos en gifs, así
que hoy la generación de gifs se hace en el VPS (lo que obliga a bajar los
videos, contra la preferencia de Arturo). Opciones evaluadas, todas requieren su
autorización: `winget install ffmpeg`, ffmpeg portátil, `pip install
imageio-ffmpeg`.

## 7. Renombrar a la convención de Arturo

Convención: **`NN` = número de toma + letra de variante** (`01A.mp4` = toma 1,
primera grabación; `01B.mp4` sería una segunda toma de lo mismo).

```bash
cd /root/video-breakdown-235f/tools/nas
/root/.venvs/nas-smb/bin/python rename.py \
  "Tiktok/hamaca/edits/<caso>/input/recording/<original>.mp4" \
  "Tiktok/hamaca/edits/<caso>/input/recording/01A.mp4"
```

`rename.py` verifica que el origen exista y que el destino **no** exista antes de
tocar nada, y confirma después. Es **reversible** (otro rename de vuelta).

**Verificación obligatoria por tamaño**: listar antes y después y cotejar los
bytes. Así se demuestra que el mapa quedó bien y que no se perdió ni se duplicó
nada — en el `27`, `04A` con 96,758,663 bytes es la prueba de que el del vaso
quedó en la toma 4.

```bash
/root/.venvs/nas-smb/bin/python list_dir.py "Tiktok/hamaca/edits/<caso>/input/recording"
```

## 8. Pendientes de este flujo

- Las grabaciones del `26_gomitas_mx` (9 tomas planificadas, sin carpeta).
- Decidir cómo generar gifs en la PC (sección 6).
- Cerrar `28_gel-ducha_mx` (5 tomas) con el mismo procedimiento.

## Archivos de referencia

- `build_comparaciones.py` — generador de la página (en la carpeta de cada caso).
- `/root/video-breakdown-235f/tools/nas/{get,put,list_dir,rename,_rm_nas}.py`
- `/root/desmenuzados-video/_tools/publish_ftp.py` — publicación al hosting.

## 9. Actualización 2026-12-04: herramienta de corte por toma

Añadido [[recording-cuts]]: código en `/root/recording-cuts/`, symlink `tools/nas/cut_recordings.py` del toolkit y respaldo en Cacho `tools/recording-cuts/`. Incluye comandos exactos del HANDOFF, preflight sin sobrescritura, 12 tests y aceptación técnica. `exact` autorrota a 2160x3840 sin scale/crop; `copy` aproxima por keyframes (3.4 s pedidos → 4.416 s reales). Los cortes actuales empiezan en el segundo 1 y NO son selecciones editoriales aprobadas; 28 está planeado, pero sin cortar.

## 10. Actualización 2026-12-04: ffmpeg portátil en la PC

El aviso de la sección 6 queda como antecedente histórico, no como estado vigente: ya existe ffmpeg 9.1 portátil en `C:\Users\puma_\AppData\Local\Arturo\ffmpeg-portable\bin\`, sin instalación global, PATH, admin ni registro. Por pumassh, el corte se ejecuta en Windows leyendo y escribiendo el NAS: el video NO sale del NAS. Comandos, límites y evidencia en [[recording-cuts]]; acceso en [[acceso-remoto-pumadeskasus]] y [[acceso-nas-polaris]]. No se implementó ni probó un generador de GIF nuevo en PC; la entrega probada son cortes + cuadros.

## Transiciones del plan: se absorben, no se graban

Una toma del desmenuzado que dura **menos de 1 s** y está marcada como *transición*
o *cuadro corto de paso* **no se graba**: es un efecto de edición. Su tiempo se
**absorbe en la toma anterior** (la transición sale del final de esa toma), y la
toma siguiente conserva su inicio.

Regla de por qué **la anterior y no la siguiente**: la transición se genera desde
el final de la toma que sale, y así la toma que sigue queda limpia — importa sobre
todo cuando la siguiente es el **cierre o el CTA**, que no conviene contaminar.

Ejemplo real (`28_gel-ducha_mx`):

| Toma | Antes | Después |
|---|---|---|
| 3 | 10.33–19.50 s | **10.33–19.77 s** (absorbe los 0.27 s) |
| 4 | 19.50–19.77 s (transición) | absorbida en la 3, no se graba |
| 5 | 19.77–26.80 s | 19.77–26.80 s (intacta) |

La suma de las tomas debe seguir dando la **duración de la referencia**
(26.80 s en este caso): si no da, hay hueco o traslape y la edición va a fallar.
Por eso el número de **archivos de grabación** puede ser **menor** que el número
de tomas del plan, y por eso la numeración de los archivos puede tener huecos
(el `28` tiene `01A`, `02A`, `03A` y `05A`: no hay `04A` porque esa toma es la
transición). **El nombre dice el shot, no el orden de los archivos.**

Al corregir esto, actualizar también el `comparaciones.json` del caso (los rangos
de las tomas y el aviso de la página) para que el desmenuzado y la página cuenten
lo mismo.

### Glosario: "punto de corte" (antes llamado offset editorial)

**Punto de corte** = el segundo **dentro de tu grabación** donde empieza la toma.
El desmenuzado dice **cuánto dura** cada toma; el punto de corte dice **dónde
arranca** ese pedazo bueno. Es criterio humano (de ahí "editorial"): cuál momento
se ve mejor, dónde no estás acomodándote. Ninguna herramienta lo adivina; Arturo
lo aprueba y la herramienta lo aplica.

Ejemplo (`27`, toma 1): la grabación `01A.mp4` dura 8.25 s y la toma debe durar
3.4 s. Si el gesto bueno arranca en el segundo 2, el corte es **2.0 → 5.4**; si
arrancara en 0, el clip empezaría con el acomodo ✗.

### Los puntos de corte NO son un paso obligatorio

Arturo lo aclaró (2026-12-04): **el punto de corte se decide al editar**, en el
timeline, viendo el material. No es un requisito previo para empezar a editar y
no bloquea nada.

Lo que **sí** hace falta antes de editar —y ya se hace en este flujo— es saber
**qué grabación corresponde a cada toma** (`01A.mp4` = toma 1). Eso no lo resuelve
el editor, porque el editor no conoce el desmenuzado.

La herramienta `cut_recordings.py` queda como **opcional**, para cuando convenga
cortar en lote: montajes automáticos, no cargar los 4K completos al editor, o
producir clips ligeros. Si Arturo edita a mano desde los archivos completos, no
se necesita.

### Regla de Arturo: no adelantar los puntos de corte

Literal (2026-12-04): *"eso ya me ayudabas a hacerlo tú, pero hasta que te pida que
hagas el video no lo tienes que definir por adelantado"*.

Es decir: los puntos de corte **no se proponen ni se definen por adelantado** al
cerrar el emparejamiento. Se definen **cuando Arturo pida el video**. Al terminar
de identificar las grabaciones, el entregable es el **emparejamiento** (qué archivo
es cada toma) y nada mas.

Regla general que se desprende: **no adelantar pasos que Arturo hara cuando pida el
trabajo**. Preparar de mas tambien es ruido.

### Cuidado con los trabajos de fondo que fallan

Un trabajo de fondo que falla **no desaparece**: puede terminar **horas después** y
**sobrescribir** lo que se hizo mientras. Pasó con la primera generación de la página del
`28_gel-ducha_mx`: falló al leer el mapa, se quedó colgado, y al terminar subió una versión
con el **mapa del 27** encima de la versión correcta (todas las tomas aparecían "sin
grabación").

**Regla:** antes de dar por bueno un resultado publicado, **comprobar la fecha del archivo** y
**leer el contenido en vivo** — no basta con que el archivo exista o responda 200. Y al
relanzar algo que ya falló, **terminar el intento anterior** en vez de dejarlo vivo.
