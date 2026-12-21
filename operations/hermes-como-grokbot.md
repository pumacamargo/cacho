# Hacer Hermes «más como Grok Bot» (2026-12-21)

Arturo pidió buscar algo que haga **Hermes más como Grok Bot**. Antes de nada, qué es:

**Grok Bot** es el producto de **xAI/Cursor** (1.0 en noviembre de 2026): *AI teammates* a los que escribes como a
compañeros de trabajo —cada uno con **su propio computador** (navegador, archivos, terminal) en la nube de xAI, con
**memoria persistente**, traspasos bot-a-bot, y una **app con forma de mensajería** (iMessage/correo). Corre en la nube
de xAI **con tus logins dentro** y **mide el consumo por encima** del plan. De ahí la avalancha de clones open-source.

## Los dos candidatos que valen (verificados por API el 2026-12-21)

| Repo | ★ | Licencia | Actualizado | Qué es |
|---|---|---|---|---|
| **`milind-soni/OpenMausBot`** | 32 969 | Apache-2.0 | **2026-12-20** | App de **escritorio** (Electron: macOS, Windows, Ubuntu 24.04): un roster de bots en una app de mensajería, cada uno con su computador (nube, VM local o *tu propia máquina*), 500+ apps vía Composio, tarjetas de aprobación (Allow/Deny en el chat) |
| **`CopilotKit/OpenBot`** | 16 605 | MIT | **2026-12-21** | Alternativa **self-hostable web** + desktop: «any agent, any model, any tool» (AG-UI, 14 frameworks) |

Otros del género, descartados: `Z4YT0N/OpenGrokBot` (38★, MIT — el interesante como lectura: ~5k líneas de TS),
`ishandutta2007/open-grokbot` (18★ pero 83 KB: esqueleto, parado), `Franzferdinan51/GrokBot` (4★),
`kylin-feng/grokbot` (0★, el «computador» es simulado), `vnavani/Grokbot` (beta).

## El puente con Hermes: **ACP** (no hay que traducir código)

- **`OpenMausBot`** lo dice en su README (líneas 118-120 y 339): los bots corren sobre los CLIs de `claude`/`codex` y
  **«Point any engine at a custom CLI binary»** en *Settings → Engines*; en su tabla de drivers lista, además de Claude
  y Codex por CLI, **«the ACP engines»**.
- **Hermes ya es un servidor ACP**: `hermes acp` («Run Hermes Agent as an ACP (Agent Client Protocol) server»), y
  además tiene `hermes serve` (backend) y `hermes mcp`.
- Conclusión: el enganche es **configuración** (apuntar el motor al CLI de Hermes) o, como mucho, **un envoltorio
  pequeño** — la clase de adaptador que esos proyectos ya usan para Claude/Codex. **No** es parchear su código.

## Lo que NO está resuelto (honestidad)

1. **Ninguno de los dos se ha probado contra Hermes**: que hablen ACP no garantiza que un perfil de Hermes se comporte
   como un bot de OpenMausBot (sesiones, aprobaciones, «computador»). Hay que montarlo y verlo.
2. **OpenMausBot es de escritorio y pide Ubuntu 24.04**; el VPS es 22.04 y va de RAM justa → su sitio es la **PC de
   Arturo** (Windows), donde además ya tiene los CLIs. **OpenBot** sí es self-hostable web y podría ir en el VPS.
3. **No se ha instalado nada.** Decisión pendiente de Arturo.
