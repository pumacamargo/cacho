---
title: Conectar la suscripción de Claude (Pro/Max) a Hermes — plugin y CLI
created: 2026-12-21
updated: 2026-12-21
type: runbook
tags: [sistema, hermes, claude, suscripcion, proveedor, modelos, openrouter]
status: active
confidence: high
related: [hermes-agentes, costo-tokens-ia]
---

# Conectar la suscripción de Claude a Hermes

**Para que Hermes (y todos sus agentes) usen la suscripción Claude Pro/Max de Arturo — y NO OpenRouter.**

## La causa del error que costó créditos

Apuntar los perfiles a **`anthropic/claude-haiku-5.5` con `model.provider: openrouter`** NO usa Claude:
usa el **modelo de Claude facturado por OpenRouter**. Es lo que agotó el saldo de OpenRouter.

El proveedor correcto para la suscripción es el **plugin**, no el `anthropic` integrado:

| | Proveedor | Credencial |
| --- | --- | --- |
| ❌ Mal | `openrouter` + `anthropic/claude-haiku-5.5` | factura a OpenRouter |
| ⚠️ A medias | `anthropic` (integrado) | pide `hermes auth add anthropic` / `ANTHROPIC_API_KEY` |
| ✅ Bien | `claude-subscription-directsdk-experimental` + alias `haiku` | la **suscripción Pro/Max** vía el CLI `claude` |

## Los dos requisitos (los dos importan)

1. **El plugin instalado**: `claude-subscription-directsdk-experimental` (se muestra como *Claude Code
   (subscription)*), `kind: model-provider`. Se instala por perfil en
   `~/.hermes/profiles/<perfil>/plugins/` o global en `~/.hermes/plugins/`. **No necesita entrada en
   `plugins.enabled`** (el descubrimiento de proveedores lo importa directo).
2. **El CLI oficial de Claude Code, instalado**: `curl -fsSL https://claude.ai/install.sh | bash`.
   **Sin el binario `claude`, el plugin se niega a prestar el login** y el error que ves es
   *«Claude Code (subscription): Claude Code is not installed where Hermes runs»* — o, en el camino
   del `anthropic` integrado, *«No Anthropic credentials found»*. Tener solo el archivo
   `~/.claude/.credentials.json` **no alcanza**: eso es el login, no el ejecutable.

   El plugin busca `claude` en `PATH` y luego en `~/.local/bin`, `~/.claude/local`, `~/bin`,
   `~/.npm-global/bin`, `~/.bun/bin`, `~/.volta/bin`, `/opt/homebrew/bin`, `/usr/local/bin` (y shims de
   mise/asdf/Nix). Si vive en otro lado: `CLAUDE_SUBSCRIPTION_DIRECTSDK_COMMAND` con la ruta completa.

## Cómo se configura

```bash
# por perfil (o sin -p para el default)
hermes -p <perfil> config set model.provider claude-subscription-directsdk-experimental
hermes -p <perfil> config set model.default  haiku      # alias; ver tabla
hermes -p <perfil> config unset model.base_url          # que no quede un base_url viejo
```

**Alias → modelo nativo** (de `model_catalog.py` del plugin):

| Alias | Modelo | Mínimo del CLI |
| --- | --- | --- |
| `haiku` | `claude-haiku-5-5` (**Haiku 5.5**) | Claude Code **2.1.293** |
| `sonnet` | `claude-sonnet-5-5` | 2.1.284 |
| `opus` | `claude-opus-5-5` | 2.1.280 |
| `fable` | `claude-fable-5-2` | 2.1.321 |

Un CLI viejo contesta `400 Claude Code … does not support this model` → correr `claude update`.

## Trampas

- **El plugin y el `anthropic` integrado se estorban a propósito.** El plugin declara
  `serves_cli_logins = ("claude_code",)`: mientras está cargado, el `anthropic` de Hermes **deja de
  prestarse** el login de Claude Code («no requests billed to its extra usage»). Por eso, en el **perfil
  default** (sin el plugin) `--provider anthropic` funcionaba con el login prestado, y en un perfil con el
  plugin **fallaba**: no había CLI y el préstamo estaba desactivado. No son dos caminos alternativos: con
  el plugin cargado, **el camino es el plugin**.
- **El login es el de Claude Code** (`~/.claude/.credentials.json`, con `claudeAiOauth`: `accessToken`,
  `refreshToken`, `subscriptionType`). Se revisa con `claude --version` y se rehace con `claude auth login`.
- **Tokens de refresco de un solo uso**: si se usan Claude Code y Hermes sobre el mismo login, el que
  refresque primero puede desloguear al otro (`auth.adopt_external_logins`, default `true`).
- **El préstamo depende del HOME**: el camino integrado busca `~/.claude/.credentials.json`; con
  `HERMES_HOME` de perfil cambia la resolución. Con el plugin, ese detalle desaparece.
- **Nunca al revés**: no revertir a `openrouter` para «probar». Su saldo está agotado y el error es un 403.

## Qué hacer cuando un agente no responde

1. `hermes -p <perfil> config get model.provider` y `model.default` → deben ser
   `claude-subscription-directsdk-experimental` y `haiku`.
2. `claude --version` → existe y es ≥ 2.1.293.
3. ¿El plugin está en `~/.hermes/profiles/<perfil>/plugins/`? Si no, copiarlo (o instalarlo).
4. Prueba real: `hermes -p <perfil> -z "Responde exactamente: OK"`.
