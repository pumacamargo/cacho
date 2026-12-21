# CodeGraph: menos tokens y menos llamadas al leer código (2026-12-21)

Arturo preguntó si `colbymchenry/codegraph` serviría para **gastar menos tokens**. **Sí**, y está verificado.

## Qué es

Indexa un repositorio como **grafo de conocimiento** (símbolos, aristas de llamada, dependencias) y lo expone al
agente para que pregunte **una vez** en vez de recorrer archivos con grep/glob/Read. Su lema: *«surgical context, not a
file-by-file search»*.

- **Metadatos (API, 2026-12-21)**: **80 561★**, 5 378 forks, TypeScript (kernel en **Rust**), **MIT**, creado 2026-01-18,
  **pushed 2026-12-13**, 376 issues abiertos, 80 MB.
- **Soporte de Hermes: explícito.** Aparece en su lista de agentes (README línea 9 y 1004) con su propio badge, y el
  instalador `codegraph install` **auto-detecta Hermes Agent** y le **cablea el servidor MCP** (línea 118 y 406). Es un
  **servidor MCP**, así que se conecta sin tocar código — el criterio que fijamos el mismo día.
- **Instalación**: `curl -fsSL …/install.sh | sh` (trae su propio runtime, sin compilar) → nuevo terminal →
  `codegraph install` (cablea los agentes) → `codegraph init` **por proyecto** (construye el índice).
  Deshacer: `codegraph uninstall` (revierte las configs de los agentes; `--keep-cli` deja el CLI).
  Los índices viven en `.codegraph/` por proyecto y se quitan con `codegraph uninit`.

## El ahorro, con sus cifras

En siete repos de referencia: **62% menos tokens · 44% menos coste · 88% menos llamadas de herramienta · 0 lecturas de
archivo**. El agente responde con 1-4 llamadas a `codegraph_explore` donde antes necesitaba hasta 43 llamadas y 19
lecturas. Varía según cuánta *descubrición* exija la pregunta (57-78% en las que el agente sin grafo necesitaba 28-43
llamadas; casi nulo donde llegaba en 7).

## La pega (la dicen ellos, y es importante)

Lo medido es **throughput**: tokens *procesados* y dinero *gastado* para llegar a una respuesta. En **contexto
residual** CodeGraph sale **peor**: deja ~**80% más contexto residente** al final de una sesión multiturno (67k tokens
frente a 18k en VS Code), porque devuelve un payload denso que se queda en la ventana, mientras grep-and-read genera
muchos resultados pequeños que se van evictando. *«Fewer tokens processed and a larger persistent footprint are both
real at once»*. En sesiones largas con ventana pequeña hay que presupuestarlo.

## RETIRADO el mismo día (2026-12-21)

Tras la prueba, Arturo decidió **quitarlo del VPS**: no hay repos donde rinda. En este VPS solo estaba el de Hermes
(22 243 archivos, no indexable aquí) y `cacho` (que es un wiki de markdown, sin símbolos que aprovechar). El ahorro
era **teórico**, así que fuera.

`codegraph uninstall -y` revirtió las configs y borró el CLI; a mano se quitaron `~/.codegraph`, `cacho/.codegraph`
(el `uninit` pide confirmación interactiva) y la línea del `.git/info/exclude` de Hermes. **Verificado**: el comando ya
no existe, el `config.yaml` no menciona codegraph y `hermes mcp list` no lo lista.

**Lección para no repetirlo**: antes de instalar una herramienta de indexado, comprobar **cuántos archivos** tendría que
indexar y **si el agente toca esos archivos en local**. Aquí ninguna de las dos cosas se cumple para los repos reales
(viven en `vps-projects`, a los que se entra por SSH).

## Probado (2026-12-21): funciona, pero ojo con el tamaño del repo

- **Indexar el repo de Hermes NO es viable en este VPS**: tiene **22 243 archivos de código** (3,3 GB con
  `node_modules` de 467 MB) y su runtime de Node **abortó por `JavaScript heap out of memory`** a los ~950 MB, tras
  7,5 minutos y 1,8 GB de índice a medias. No es un límite configurable desde fuera del CLI (no trae opciones de
  memoria ni de exclusiones); es el tamaño del repo contra los 3,9 GB del VPS. El índice a medias y dos procesos
  huérfanos se limpiaron a mano.
- **Prueba válida con un repo pequeño**: `cacho` (144 archivos) → **6 281 nodos y 13 593 aristas en 5,1 s**, 15 MB.
- **La herramienta MCP, probada de verdad**: `codegraph_explore` con una consulta devolvió en **una sola llamada**
  24 símbolos, el *blast radius* y el **código verbatim** de 4 archivos (con líneas) — lo que antes costaba un grep
  y varias lecturas. Es el ahorro que promete, comprobado.
- **Detalle de git**: para que el índice no ensucie el repo, `.codegraph/` se añadió a `.git/info/exclude` (local, no
  versionado) en lugar del `.gitignore`, para no interferir con `hermes update`. El propio CLI tiene `--local-only`.

## Dónde SÍ conviene usarlo

El ahorro automático aplica donde **el agente toca archivos locales en la misma máquina**:

1. **Repos pequeños/medianos en este VPS** (como `cacho`) — funciona y es rápido.
2. **La PC de Arturo**: ahí indexar repos grandes sí cabe (RAM de sobra) y es donde usa Claude Code/Codex.
3. **Repos grandes aquí**: no, salvo que se suba la RAM del VPS. `vps-projects` tiene 7,9 GB y 50 GB libres, pero
   **su índice no le sirve a este agente** (los repos no son locales a `vps-tools`); solo valdría para usar
   `codegraph explore` a mano allí o si algún día corre un agente dentro de ese servidor.

## Instalado y conectado (2026-12-21)

Arturo dio el OK. Hecho en `vps-tools`:

- **CLI**: `sh install.sh` (antes revisado: `set -eu`, descarga un release a `~/.codegraph`, symlink en `~/.local/bin`,
  **sin sudo ni tocar `/usr`**) → **v1.6.7**, **301 MB** (trae su runtime; kernel en Rust).
- **Conexión con Hermes**: `codegraph install --target hermes -y`. Antes, `codegraph install --print-config hermes`
  permitió ver el bloque **sin escribir nada**. El MCP apunta a `~/.hermes/config.yaml`:
  `mcp_servers.codegraph: {command: codegraph, args: [serve, --mcp], timeout: 120, connect_timeout: 60, enabled: true}`
  — el mecanismo **oficial** de Hermes, sin parchear nada. Tiene un target propio (`installer/targets/hermes.js`).
- **Verificado**: `hermes mcp list` → `codegraph | codegraph serve --mcp | all | ✓ enabled`.
- **Telemetría desactivada** (`codegraph telemetry off`): el instalador la activa por defecto (estadísticas anónimas,
  dicen sin código ni rutas); el buffer pendiente se borró.
- **Pendiente 1**: el MCP se carga **al arrancar el gateway** («Restart your agent») — no se reinició para no cortar la
  sesión; las herramientas aparecerán en el siguiente arranque.
- **Pendiente 2**: `codegraph init` **por proyecto**. En este VPS no hay repos de código (corre agentes); el sitio donde
  indexar es **`vps-projects`**, con los repos de ttchop.
- **Deshacer**: `codegraph uninstall` (revierte las configs de todos los agentes y borra el CLI).

## Veredicto

- **Sirve** para lo que lo quiere: trabajo de código sobre repos grandes (los suyos: `ttchop-server`, `webapp`) —
  menos tokens y menos llamadas por pregunta.
- **Cuidado** con las sesiones muy largas: el ahorro de proceso se paga en ocupación de ventana.
- **No osbtante**: hay un producto de pago anunciado (*The CodeGraph platform*, para PRs) — el CLI/MCP es MIT y gratis.
- **No instalado**: pendiente del OK de Arturo. Reversible en un comando.
