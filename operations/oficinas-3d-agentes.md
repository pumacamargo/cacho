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
| **My Virtual Office** | `eliautobot/my-virtual-office` | 502 | AGPL-3.0 | **`hermes serve`** (backend del Desktop, puerto 9119): lista un agente por **perfil** y desde la oficina se editan perfiles, modelos, toolsets, skills, cron, MCP y sesiones |
| **Claw3D** | `iamlukethedev/Claw3D` | 2 534 | **MIT** | **Adaptador WebSocket propio** (`npm run hermes-adapter`) contra la API HTTP de Hermes (8642); expone `spawn_agent`, `delegate_task`, `list_team`… |
| **Hermes Virtual Office** | `JuniorXcoder/hermes-virtual-office` | 196 | **MIT** | **CLI oficial** de Hermes (`chat -q`, `--resume`, `profile create`, `sessions export`) + **reuniones A2A** entre agentes reales |
| **DeskRPG** | `dandacompany/deskrpg` | 250 | Sustainable Use (**no OSI**) | Se engancha a tu **gateway de Hermes** y registra los **perfiles como NPCs** (con su `SOUL.md`, kanban, cron, reuniones, multijugador) |

- **Si tuviera que elegir una**: **My Virtual Office** — es la que hace **más cosas** (editar perfiles y skills desde
  la oficina, varios providers a la vez) y la más activa (actualizada el 2026-12-19). **Pero** es **AGPL-3.0 y
  freemium**: demo gratis hasta 3 agentes, licencia con clave para ilimitado. Si la licencia molesta, **Claw3D**
  (MIT, 2.5k★) hace lo esencial y es la más vistosa.
- **La más barata de entender**: **Hermes Virtual Office** (MIT) — no inventa protocolo, conduce el **CLI** y sus
  reuniones son entre agentes de verdad.
- **Verificado por mí** (no solo por el agente): estrellas, licencia y fecha de esos cuatro, contra GitHub. El único
  repo del catálogo que **no existe** es `T4ruxx/piu-piu` (404), y el propio research ya lo había marcado como no
  verificado.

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
