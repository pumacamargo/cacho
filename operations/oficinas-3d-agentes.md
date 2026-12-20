# Oficinas 3D para agentes (lo que pidió Arturo el 2026-12-20)

Arturo vio TikToks de *vibe coding* con una **webapp donde se ve a los agentes trabajando en un entorno 3D con vista
superior** (tipo Sims / plano de oficina) **y se puede chatear con ellos desde esa misma interfaz**, y preguntó si ya
existía algo así, **de preferencia conectable con Hermes**.

**Respuesta corta: sí existe, y hay varios hechos específicamente para Hermes Agent.** No hay que construir el
visualizador. Los datos están verificados contra la API de GitHub el **2026-12-20** (el catálogo completo, de ~50
repos, está en [[catalogo-oficinas-3d-agentes]] y las vías de conexión en [[integracion-hermes-oficinas]]).

## Los que YA hablan el protocolo de Hermes (empezar aquí)

| App | Repo | ★ | Licencia | Cómo se conecta a Hermes |
|---|---|---|---|---|
| **Claw3D** | `iamlukethedev/Claw3D` | 2 534 | **MIT** | **Adaptador WebSocket propio** (`npm run hermes-adapter`) contra la API HTTP de Hermes (8642); expone `spawn_agent`, `delegate_task`, `list_team`… |
| **My Virtual Office** | `eliautobot/my-virtual-office` | 502 | AGPL-3.0 | **`hermes serve`** (backend del Desktop, puerto 9119): lista un agente por **perfil** y desde la oficina se editan perfiles, modelos, toolsets, skills, cron, MCP y sesiones |
| **Hermes Virtual Office** | `JuniorXcoder/hermes-virtual-office` | 196 | **MIT** | **CLI oficial** de Hermes (`chat -q`, `--resume`, `profile create`, `sessions export`) + **reuniones A2A** entre agentes reales |
| **DeskRPG** | `dandacompany/deskrpg` | 250 | Sustainable Use (**no OSI**) | Se engancha a tu **gateway de Hermes** y registra los **perfiles como NPCs** (con su `SOUL.md`, kanban, cron, reuniones, multijugador) |

- **Si tuviera que elegir una**: **Claw3D** — **MIT** (sin las ataduras de AGPL/freemium), la más usada
  (2 534★), instalación simple con Node (`npm install && npm run dev`, sin necesidad de OpenClaw) y trae más de lo
  pedido: chat por agente, **aprobaciones**, standups, revisión de PRs, monitor de logs y edición de la config de los
  agentes contra el backend de Hermes. Su conexión no va por ACP sino por **adaptador propio del autor** (una pieza
  más, de un solo desarrollador) — es lo único que le pondría como pega, y **aún no probado**.
- **Cuándo preferir My Virtual Office**: si lo que quieres es **administrarlo todo desde la oficina** (perfiles,
  modelos, toolsets, skills, cron, MCP, sesiones — espejo del propio Hermes), es la más completa y la más activa
  (actualizada el 2026-12-19) y soporta varios providers a la vez. A cambio: **AGPL-3.0 + freemium con clave**.
- **No confundir con `Hermes3D`** (`iamlukethedev/Hermes3D`, 856★, MIT): **no es** Hermes Virtual Office. Es del
  **mismo autor que Claw3D** (LukeTheDev) y resulta ser **la versión anterior del mismo producto**: su README es el de
  Claw3D **palabra por palabra** (mismo «AN OFFICE FOR YOUR AI TEAM», mismo gym, mismo janitor), con dos diferencias:
  solo lista **Hermes** como runtime (por el adaptador incluido) y ofrece un modo **2D pixel**. Pero su última
  actualización es del **2026-08-29** (creado el 17 de agosto) y no ha vuelto a moverse: es el proyecto que
  **evolucionó a Claw3D** (noviembre, 2 534★). Para lo visual, **Claw3D, no Hermes3D**.
- **La más barata de entender**: **Hermes Virtual Office** (MIT) — no inventa protocolo, conduce el **CLI** y sus
  reuniones son entre agentes de verdad.
- **Verificado por mí** (no solo por el agente): estrellas, licencia y fecha de esos cuatro, contra GitHub. El único
  repo del catálogo que **no existe** es `T4ruxx/piu-piu` (404), y el propio research ya lo había marcado como no
  verificado.

## Si el criterio es «completamente gratuito y exprimir Hermes» (2026-12-20)

Arturo lo pidió así de claro: **nada de claves ni límites de pago**, y que la app deje usar **Hermes al máximo**.

- **`JuniorXcoder/hermes-virtual-office`** (196★, **MIT**) es la que mejor encaja: **no inventa protocolo**, conduce
  el **CLI oficial** de Hermes (`chat -q`, `--resume`, `profile create`, `config get`, `sessions export`), así que
  todo lo que Hermes sabe hacer desde la terminal queda a mano desde su interfaz, y además trae **reuniones A2A**
  (agentes reales hablando entre ellos, vía `platforms.a2a`). Gratis, sin cuenta y sin límite de agentes.
  - **Verificado en su README (2026-12-20)**: se declara «powered by Hermes Agent» y dice literalmente que lee y
    conduce la instalación **por el CLI oficial** «**without a bespoke API layer**» — es decir, **sin adaptador
    propio**, que es justo el punto donde Claw3D se queda corto. Trae oficina 3D low-poly de **tres pisos** con un
    escritorio por división, **kanban 100 % sincronizado con las tareas de Hermes**, aprobaciones, evidencia y
    verificación independiente; y una regla anti-despilfarro que conviene valorar: **los avatares ociosos nunca
    llaman a un modelo** (no quema tokens por decoración). El autor lo usa para las operaciones diarias de sus
    propios negocios. Su README enlaza un demo en video: `https://youtu.be/ezEthYDU_bw` (no abierto/verificado).
- **`iamlukethedev/Claw3D`** (2 534★, **MIT**) también es gratis y es la más vistosa y usada, pero su conexión con
  Hermes es un **adaptador WebSocket propio del autor contra la API HTTP (8642)**: cubre chat, flota y
  `spawn_agent`/`delegate_task`, no toda la superficie de Hermes, y **no va por ACP** (su propio doc lo llama el
  camino futuro). Sigue siendo la mejor si lo que manda es cómo se ve.
- **`eliautobot/my-virtual-office`** es la que **más superficie de Hermes toca** de todas —habla con **`hermes serve`
  (9119)**, el backend del Desktop, y edita perfiles, modelos, toolsets, skills, cron, MCP y sesiones— **pero es
  AGPL y freemium**: demo gratis **hasta 3 agentes**, ilimitado con clave de pago. **Queda fuera** de «completamente
  gratuito».
- **`dandacompany/deskrpg`** es gratis en la práctica y registra los perfiles como NPCs con kanban y cron, pero su
  licencia es **«Sustainable Use» (no OSI)**: hay que leerla antes de fiarse, no es una licencia libre estándar.

**Regla que queda**: para *gratis + máximo Hermes* → **Hermes Virtual Office**; para *gratis + lo más bonito* →
**Claw3D**; lo más completo de todo es My Virtual Office, y su pega es el precio, no la calidad.

## Si se prefiere un visualizador genérico (más vistoso, sin Hermes)

`AgentSystemLabs/agent-office` (1 007★, MIT — oficina 3D con terminales en las laptops, soporta Claude Code, Codex,
OpenCode…) o `Agentshire/Agentshire` (1 325★, MIT, pueblo low-poly). **No hablan Hermes**: habría que escribir el
pegamento (traducir eventos de Hermes → HTTP del visualizador, y el chat del visualizador → API/CLI de Hermes). Es
exactamente el trabajo que los tres primeros ya tienen hecho.

## Dos cautelas que conviene saber antes de instalar

1. **Buena parte de este género es decorativo**: visualiza la sesión pero **no deja controlar nada**. Las cuatro de
   la tabla sí conversan y actúan; en el catálogo está marcado por repo cuáles son **read-only** (leen los logs y
   pintan, sin chat real) y cuáles responden con una **copia** de la sesión en vez del agente real.
2. **Casi todas son «self-hosted» con Docker/Node**: se instalan en este VPS, que va justo de RAM (~3,9 GB con swap
   apretado). Antes de probar una, mirar su consumo — y probablemente quepa **una a la vez**.
