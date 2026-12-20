# Catálogo de oficinas 3D para agentes (verificado por API de GitHub)

Datos leídos con `/repos/<owner>/<repo>` salvo donde se indique. Fecha de verificación: **2026-12-20**.
El ecosistema cambia rápido; re-verifica antes de reutilizar.

## A. Hechas para Hermes Agent (integración nativa)

| Repo | ★ | Licencia | pushed | Visual | Chat | Integración Hermes |
|---|---|---|---|---|---|---|
| `dandacompany/deskrpg` (DeskRPG) | 250 | Sustainable Use (NO OSI) | 2026-10-19 | 3D three.js real | Sí (rooms + meetings) | Se engancha al **gateway Hermes existente**; plugin + wizard descubre instalaciones locales/SSH |
| `JuniorXcoder/hermes-virtual-office` | 196 | MIT | 2026-10-09 | 3D three.js low-poly | Sí, con memoria | **CLI `hermes`** (`chat -q`, `--resume`, `profile create`, `sessions export`) + A2A |
| `dian003/virtual-office` | 2 | MIT | 2026-10-20 | 3D three.js | Sí | Fork/copia del anterior (mismo README) |
| `iamlukethedev/Hermes3D` | 856 | MIT | 2026-08-29 | 3D three.js | Sí | Predecesor de Claw3D (mismo autor) |
| `iamlukethedev/Claw3D` | 2534 | MIT | 2026-11-04 | 3D three.js retro office | Sí (fleet chat) | **Adaptador WebSocket propio** → API HTTP de Hermes (`HERMES_API_URL`, default 8642) |
| `eliautobot/my-virtual-office` | 502 | AGPL-3.0 | 2026-12-19 | 2D + **3D voxel/smooth** conmutables | Sí (hasta 4 ventanas) | **`hermes serve`** (backend del Desktop, 9119); también OpenClaw/Codex/Claude Code/Agent Zero/Letta/Antigravity |
| `Extalia-VO/extalia-virtual-agent` | 25 | MIT | 2026-12-18 | 3D | Sí | Hooks revisados + Obsidian; providers: Codex, Claude Code, Gemini CLI, Antigravity, **Hermes** |
| `PandoraReads/botoffice` | 13 | sin licencia | 2026-12-17 | 3D | Sí (group chats) | App de escritorio (mac/win); Hermes entre los providers (Grok Bot, Claude Code, Codex…) |
| `openmaru-io/ai-agent-studio` | 3 | Apache-2.0 | 2026-11-24 | 3D + kanban | Sí | Web console para Hermes Agent; Docker Compose |
| `luantran-working/hermes-office-3D` | 3 | MIT | 2026-12-17 | 3D (Tauri) | No (read-only) | Observatorio de telemetría/sesiones Hermes |
| `yugienugraha/ruang` (Ruang) | n/d | — | — | 3D | No (read-only) | "mission control" 3D vía **hermes CLI** (rooms, kanban, cron, sessions, memory, logs) |
| `OneByJorah/offivo` | n/d | — | — | Isométrico three.js | — | Oficina para subagentes de Hermes AgentOS |
| Menores (0–1★) | — | MIT/varias | 2026-10/12 | 3D/2D | Varía | `farizdotid/rerencangan-hermes`, `pyxl-dev/hermes-office-3d`, `alexgotardi93-lgtm/My3DLobby`, `Nexxoads/agent-office-3d-hermes`, `newversionofme/virtual-office-3d`, `Awrsha/hermes-office` (fork de Claw3D) |

> Ruang/offivo/The-Delegation: listados en `awesome-living-interfaces`; **no pude verificar sus métricas**
> (se agotó el rate limit de la API de GitHub). [no verificado]

## B. Genéricas (coding agents), con chat, open source

| Repo | ★ | Licencia | pushed | Visual | Chat | Motores |
|---|---|---|---|---|---|---|
| `AgentSystemLabs/agent-office` | 1007 | MIT | 2026-10-09 | 3D cartoon, terminales en las laptops | Sí (voz + terminal) | Claude Code, Codex, OpenCode, Grok, Muse, DeepSeek Harness, Pi, Cursor; MCP `agent-office` |
| `ajsahni/agents-office` | 931 | PolyForm Noncommercial | 2026-10-08 | 3D isométrico | Sí | Claude Code (login propio) |
| `arturitu/the-delegation` | 747 | código abierto / modelos CC BY-NC 4.0 | 2026-04-16 | **Three.js WebGPU** + NavMesh | Sí (Agent Inspector) | Gemini API (BYOK), no-code node editor |
| `Agentshire/Agentshire` | 1325 | MIT | 2026-04-15 | 3D low-poly town | Sí (IM-style, `/new /stop`) | Plugin OpenClaw/QClaw |
| `W17ant/Claude-Office` | 470 | MIT | 2026-12-06 | Pixel art **isométrico** (2D) | Sí (Slack-style) | Claude Code hooks + WebSocket |
| `vitormenoli/agent-office-3d` | 127 | MIT | 2026-12-15 | 3D isométrico | Sí (copia read-only de la sesión) | Claude Code hooks |
| `develop212/agent-floor` | 50 | MIT | 2026-10-12 | 3D three.js | La tarjeta/detalle; HTTP genérico | Claude Code, Codex, Cursor, *cualquiera que hable HTTP* |
| `enciyo/AgentOfficeHQ` | 32 | MIT | 2026-12-01 | 3D | Sí (transcripts + aprobaciones) | Claude Code, Codex CLI, Cursor CLI; MCP |
| `atlassian-labs/roving-office` | 21 | Apache-2.0 | 2026-12-17 | **Soft-3D isométrico** | Sí | Adapters: Rovo CLI, Claude Code, Cursor, Codex, OpenClaw |
| `ignitrondev/agent-office` | 15 | Apache-2.0 | 2026-11-06 | 3D (office/robots/factory) | No (read-only) | Claude Code, Gemini CLI… (lee logs) |
| `zinkxx/agent-office` | 12 | MIT | 2026-12-11 | 3D React-three-fiber | No (read-only) | Claude Code logs |
| `linhvvn/ai-office` | 11 | MIT | 2026-10-22 | 3D | Sí (asignar trabajo/aprobar/costos) | Claude Code, Codex, chat API |
| `Bogdusik/AI-Office` | 8 | NOASSERTION | 2026-11-19 | 3D R3F | Sí (review queue) | Ollama local |
| `kauakdev/kauak` | 6 | Apache-2.0 | 2026-11-18 | Isométrico | Sí (espeja la terminal) | Herdr (multiplexer), Claude Code/Codex |
| `geovane-gc/agent-hq` | 4 | MIT | 2026-12-17 | 3D R3F + campus | Sí (terminales) | Claude Code en git worktrees |
| `richkeyricks/agentic-world-3d` | 4 | MIT | 2026-12-11 | 3D R3F | Sí (ledger) | demo/ledger propio |
| `cspgabriel/agent-office-3d` | 3 | MIT | 2026-10-23 | 3D three.js | Sí (tareas/meetings) | Multica workspace |
| `iNATS/tiny-office` | 13 | sin licencia | 2026-11-10 | 3D three.js | Sí | Ollama, OpenAI, Claude, Gemini, DeepSeek, Qwen |
| `ebinesh999/3d-ai-agent-office` | 1 | MIT | 2026-11-13 | 3D | Agent-to-agent (bubbles) | Ollama/Llama |
| `Imangali7/ai-agent-office` | 1 | MIT | 2026-09-06 | Isométrico three.js | Sí | multi-provider |
| `WahyzMaster/office-sim` | 0 | MIT | 2026-12-15 | 3D | No (read-only) | Claude Code, Codex, Grok, Antigravity |
| `Refedev/ai-agent-office` | 3 | sin licencia | 2026-12-16 | Isométrico 2D canvas | Sí | Antigravity (27 agentes) |
| `TharathDev/agent3doffice` | 0 | MIT | 2026-12-01 | 3D isométrico | Sí (Meeting Room) | Claude Code, Codex, Gemini/Antigravity |

## C. Ecosistema OpenClaw (mismo patrón, otro gateway)

`prantikmedhi/ClawNexus`, `clawprowl/clawprowl`, `wickedapp/openclaw-office`,
`openclaw-office/openclaw-office` (Electron, 3D con temas), `ali-musafir/openclaw-office` (Phaser),
`ccperdst-lab/openclaw-monitor` (mundo 3D), `piraminet/pixel-office`, `Two-Weeks-Team/openClawOffice`
(archivado). Todos open source; se conectan por **WebSocket al gateway de OpenClaw**.

## D. Simulación social (Smallville-like, no atada a tu IDE)

`joonspk-research/generative_agents` (original, Apache-2.0/MIT), `a16z-infra/ai-town` (MIT,
TypeScript+Convex), `jeffliulab/alice-project-x-generative-agents`, `hjl2004-10/Agent-Worlds`.

## E. NO cumple la parte visual (TUI/terminal/desktop sin 3D) — aparte

- `agent-of-empires/agent-of-empires` — 5508★ MIT. Gestiona Claude Code/OpenCode/etc. desde **TUI o
  Web (móvil)**; sin escena 3D.
- `IvanWng97/pixtuoid` — app Rust de terminal, pixel art en half-blocks.
- `nesquena/hermes-webui` — 19 873★ MIT. La WebUI "oficial" de Hermes Agent: web/móvil, pero
  dashboard clásico, no 3D.
- `outsourc-e/hermes-workspace` — 6896★ MIT. Workspace web nativo de Hermes (chat/terminal/memoria),
  sin 3D.
- `T4ruxx/piu-piu` (`piu-piu-cli` en npm, MIT) — **sí** es oficina 3D isométrica con chat, pero el
  repo de GitHub devolvió **404** al verificarlo (¿privado/renombrado?). [no verificado]
