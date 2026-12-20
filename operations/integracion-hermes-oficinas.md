# Integración con Hermes Agent: superficies reales y qué falta por app

## Superficies del runtime Hermes (Nous Research) — verificadas

| Superficie | Endpoint / comando | Puerto | Notas |
|---|---|---|---|
| Backend (`serve`) | JSON-RPC + WebSocket `/api/ws`, REST `/api/*` | **9119** | El mismo servidor que corre `hermes dashboard`, pero headless. Lo consume Hermes Desktop. |
| API server (OpenAI-compatible) | HTTP + `Authorization: Bearer` | **8642** | `interfaces.api.port`. Pensado para clientes OpenAI-compatibles / Open WebUI. |
| ACP | `hermes acp` (stdio) | — | Agent Client Protocol para editores (VS Code, Zed, JetBrains). |
| CLI | `hermes chat -q`, `--resume`, `profile create`, `sessions export`, `config get X --json`, cron | — | Todo el estado gestionable sin API propia. |
| Estado | `~/.hermes/state.db` (SQLite), `profiles/<name>/`, `SKILL.md` | — | Lectura directa para observadores. |
| Gateway de mensajería | plataformas (Telegram, etc.) + Webapp del gateway | 9120 | La Webapp integrada del gateway (sustituye al backend standalone legado). |

> El puerto 9119 coincide con el que ya usa este VPS (gateway + dashboard). La API OpenAI-compatible
> vive aparte, en 8642.

## Qué hace cada candidato (leído en su código/README)

### Claw3D — `iamlukethedev/Claw3D` (MIT)
- **Hecho:** `npm run hermes-adapter` arranca `server/hermes-gateway-adapter.js`, que traduce el
  protocolo de gateway de Claw3D a llamadas HTTP contra Hermes y las re-emite como eventos.
- **Variables (confirmadas en el código):** `HERMES_API_URL` (default `http://localhost:8642`),
  `HERMES_API_KEY` (Bearer), `HERMES_ADAPTER_PORT` (18789), `HERMES_MODEL` (default `hermes`).
  Usa endpoints estilo OpenAI (`/models`, errores estilo OpenAI) → apunta al **API server** de Hermes.
- **Historial:** `~/.hermes/clawd3d-history.json`.
- **Tools de orquestación expuestas:** `spawn_agent`, `delegate_task`, `list_team`, `configure_agent`,
  `dismiss_agent`, `read_agent_context` — los sub-agentes aparecen como personajes aparte.
- **Qué falta:** no usa todavía ACP (el propio doc lo llama la dirección preferida a futuro); es un
  adaptador, no un provider nativo de Studio. Arquitectura: browser → Studio (WS `/api/gateway/ws`) →
  adaptador → API Hermes.

### My Virtual Office — `eliautobot/my-virtual-office` (AGPL-3.0)
- **Hecho:** dos modos documentados en `docs/HERMES_PROVIDER_ADAPTER.md`: **"Hermes full connection"**
  contra **`hermes serve`** (el backend del Desktop/dashboard, 9119, con session token) — el recomendado
  — y un modo "API-server" legado.
- El wizard lista un agente por **profile** de Hermes; desde la oficina se editan profiles, modelos,
  toolsets, skills, cron, MCP y sesiones (submenú propio espejo del de Hermes).
- **Nivel de acceso**: *Full* (lee y cambia ajustes) vs *Chat only* (403 `chat_only` en escrituras).
- **Modelo de negocio:** demo gratis (≤3 agentes); licencia completa con clave (Lemon Squeezy) para
  agentes ilimitados, editor de oficina, cron y Agent Browser. AGPL-3.0 pero **freemium con key**.

### Hermes Virtual Office — `JuniorXcoder/hermes-virtual-office` (MIT)
- **Hecho:** conduce la instalación **por el CLI oficial** (`hermes chat -q` devuelve session id;
  `--resume` continúa; `hermes profile create <name> --no-skills`; `hermes config get custom_providers
  --json`; `hermes sessions export` para verificar actas).
- **A2A:** usa `platforms.a2a` de Hermes (servidor en 127.0.0.1, loopback) con *agent cards*; las
  reuniones en modo `a2a` las hablan agentes reales; el modo `simulasi` lo habla el LLM del gateway.
- **Doctor/selfrepair:** `GET /api/hermes/doctor`, `GET|POST /api/hermes/selfrepair` (sin UI).
- **Qué falta:** ningún binding externo nuevo — depende de que exista el binario `hermes` y del
  gateway reiniciado tras servir un agente (la lista de "served" se lee al arrancar el gateway).

### DeskRPG — `dandacompany/deskrpg` (Sustainable Use, NO OSI)
- **Hecho:** *no* incluye runtime de agentes; **se engancha a tu gateway Hermes existente** (registro por
  dirección, o wizard que descubre instalación local/SSH), requiere un **plugin** de Hermes (`plugin-pin`
  en el compose) y registra tus profiles como NPCs.
- Per-NPC: `SOUL.md` editable, modelo/provider/toolsets/effort, kanban de Hermes, cron de Hermes,
  chat mencionando al empleado (`@`), reuniones, multi-jugador con roles.
- **Ojo:** el plugin tiene versión mínima por release; actualizar no re-lee el compose.

### Extalia Virtual Agent — `Extalia-VO/extalia-virtual-agent` (MIT)
- Desktop + web; orquesta Codex, Claude Code, Gemini CLI, Antigravity y **Hermes** mediante **hooks**
  "revisados" + Obsidian como base de conocimiento. Vía de integración: hooks, no API.

### Genéricas (AgentSystemLabs, agent-floor, AgentOfficeHQ, etc.)
- **No traen integración Hermes.** Lo que ofrecen:
  - *Claude Code* → hooks (`PreToolUse`/`PostToolUse`) + status line → servidor WebSocket local.
  - *Codex / Cursor / OpenCode / Gemini / Antigravity* → hooks o CLI propio.
  - *agent-floor* → **HTTP genérico**: cualquier cosa que sepa hacer un POST puede aparecer como agente.
- **Qué faltaría para Hermes:** un adaptador que traduzca (a) eventos de Hermes → HTTP del visualizador
  (rellenable leyendo `~/.hermes/state.db`/`/api/ws` y posteando), y (b) mensajes del chat del
  visualizador → `hermes chat -q`/API (8642). Es decir: el trabajo que **ya está hecho** en Claw3D,
  My Virtual Office y Hermes Virtual Office.

## Regla práctica

Si el requisito es "Hermes de verdad", no reelabores un frontend genérico: **usa uno de los tres que ya
hablan el protocolo de Hermes** (Claw3D → 8642, My Virtual Office → `hermes serve` 9119,
Hermes Virtual Office / DeskRPG → CLI + gateway). Construir de cero el pegamento Hermes es el coste real
que esos proyectos ya pagaron.
