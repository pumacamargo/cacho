---
title: Hermes — Agentes persistentes (research, developer, developer_ds, jr_developer, ttchop_robot, ttchop_robot2)
created: 2026-10-14
updated: 2026-12-07
type: entity
tags: [sistema, papel-agente, rol-agente, personal]
status: active
confidence: high
related: hermes-agent, ttchop
---

# Agentes persistentes de Hermes

Bot Mode de [[hermes-agent]]: cada Bot es un **perfil** de Hermes con su propio
`SOUL.md` (instrucciones), memoria (`memories/`), skills, config y credenciales
bajo `~/.hermes/profiles/<nombre>/`. Son agentes persistentes (no subagentes
descartables): hablarlos por CLI (`hermes -p <nombre> chat` / alias) o bot-a-bot
(`@<nombre>` / `message_agent`).

## Roster de agentes Hermes

| Agente | Alias | Misión (única) | Modelo | Telegram |
|---|---|---|---|---|
| **Research** | `research` | Investigar y resumir con fuentes verificables | gpt-6.1-sol (`openai-codex`) | — |
| **Developer** | `developer` | Desarrollar proyectos con código (escribir, arreglar, probar, entregar) | gpt-6.1-sol (`openai-codex`) | — |
| **developer_ds** | `developer_ds` | Igual que Developer, pero por OpenRouter cuando el token de ChatGPT está limitado | deepseek-v4.1-flash (`openrouter`) | — |
| **jr_developer** | `jr_developer` | Ejecutar tareas pequeñas y bien delimitadas de desarrollo | gpt-6-luna (`openai-codex`) | — |
| **ttchop_robot** | `ttchop_robot` | Asistir el proyecto ttchop (pipeline, bot, webapps, servidores) | deepseek-v4.1-flash (`openrouter`) | conectado como @Puma_gym_bot |
| **ttchop_robot2** | `ttchop_robot2` | **Segundo** asistente del proyecto ttchop, independiente (existe porque uno solo se ocupaba siempre) | deepseek-v4.1-flash (`openrouter`) | conectado como @ttchop_analizerBot |

## Notas comunes

- **Modelos**: `research`, `developer` y `jr_developer` van por la **suscripción de ChatGPT** de Arturo
  (proveedor `openai-codex`, OAuth nativa en cada `credential_pool`) y **comparten la misma familia de
  token** de esa cuenta: cuando esa suscripción se agota, fallan los tres a la vez. Por eso los tres
  llevan cadena de respaldo a `deepseek-v4.1-flash` (`openrouter`), que los mantiene andando.
  `developer_ds`, `ttchop_robot` y `ttchop_robot2` van **directo por OpenRouter** con
  `deepseek-v4.1-flash`: son los carriles que siguen vivos cuando el cupo de ChatGPT se agota — y por
  eso un segundo robot de ttchop **sí da capacidad extra** (no compite por el mismo cupo).
- **Probado el 2026-12-11**: se pasaron los 2 robots a `gpt-6-luna` (ChatGPT) y **se revirtió el mismo
  día** a pedido de Arturo. Al pasarlos, los cinco profiles quedaban compartiendo cupo (el segundo
  robot dejaba de dar capacidad extra). El estado bueno —y el que está en la tabla— es **los 2 robots
  en OpenRouter**.
- **Skills**: el roster hereda las skills del perfil base; `ttchop_robot` y
  `ttchop_robot2` traen además el juego de ttchop (bot-ops, pipeline-status,
  producer-ops, server-ops) y el contexto de infra.
- **Independencia**: los dos robots de ttchop **no se coordinan entre sí** — cada uno
  atiende lo que Arturo le pide. El reparto del trabajo de código lo hacen los perfiles
  de desarrollo, que tienen su propia cola.
- **Telegram**: cada uno tiene su propio bot token (nunca compartido). `ttchop_robot` está
  como @Puma_gym_bot y `ttchop_robot2` como @ttchop_analizerBot; en los dos la allowlist se
  restringe al user id de Arturo. El gateway es un multiplexor: al escribir el token en el
  `.env` del perfil lo conecta en caliente, sin reiniciar (log: `✓ telegram connected
  (profile: <nombre>)`), y enmascara el token en sus logs.

## Relaciones

- Mecanismo: [[hermes-agent]] (Bot Mode = perfiles).
- Código portal: ChatGPT OAuth (`openai-codex`) para research/developer/jr_developer;
  OpenRouter para los tres de DeepSeek.
- `ttchop_robot` y `ttchop_robot2` asisten el pipeline documentado en [[ttchop]] y
  [[ttchop-webapps]].
