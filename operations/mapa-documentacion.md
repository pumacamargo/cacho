---
title: Mapa de la documentación — dónde LEER y dónde ESCRIBIR
created: 2026-12-10
updated: 2026-12-10
type: runbook
tags: [runbook, hermes, proceso, automatizacion, infraestructura]
status: active
confidence: high
related: [arturo, hermes-agentes, costo-tokens-ia]
---

# Mapa de la documentación — dónde LEER y dónde ESCRIBIR

**Página de entrada para cualquier agente.** Si vas a hacer algo, empieza aquí: dice dónde está la
información y dónde va lo que produzcas. Arturo lo pidió explícito: **los agentes deben saber dónde
está la información y revisarla ANTES de preguntarle.**

## Regla de oro

> **Antes de preguntarle algo a Arturo: búscalo.** Casi siempre ya está documentado y bien explicado.
> Si después de buscar de verdad no está, **entonces sí pregunta** — y **documenta la respuesta**, para
> que el siguiente no tenga que preguntar.

Preguntar algo que ya está escrito es el error que más le molesta: le hace repetir trabajo.

## Dónde LEER (en este orden)

| # | Fuente | Para qué | Cómo |
| --- | --- | --- | --- |
| 0 | **Tu propio SOUL.md + MEMORY.md** | Quién eres, tu misión, tus reglas permanentes | Ya están cargados, no hace falta leerlos |
| 1 | **El skill de la tarea** | El **procedimiento** probado: pasos, pitfalls, comandos | `skills_list` → `skill_view(name)`; los detalles en `skill_view(name, file_path)` |
| 2 | **Cacho — `index.md`** | **Qué hay** documentado (una línea por página) | `read_file /root/cacho/index.md` |
| 3 | **Cacho — la página** | El detalle del tema | `read_file /root/cacho/operations/<pagina>.md` (con `offset` si es larga) |
| 4 | **Cacho — `log.md`** | **Qué pasó** y cuándo (bitácora) | Solo el final (`tail`), no completo — pesa 240KB |
| 5 | **El repo del proyecto** | Cómo está hecho el código, cómo correrlo | `AGENTS.md` / `README.md` / `CLAUDE.md` del repo |
| 6 | **La doc de Hermes** | Cómo funciona Hermes mismo (features, config) | https://hermes-agent.nousresearch.com/docs — **se enlaza, no se copia** |

**Atajos para buscar antes de preguntar** (no leas archivos completos: busca):

```bash
rg -i "lo que buscas" /root/cacho            # en el wiki
rg -i "lo que buscas" ~/.hermes/skills       # en los skills
rg -i "lo que buscas" /root/scripts /root/tiktok-tools   # en los scripts
```

## Dónde ESCRIBIR (y qué NO va dónde)

**La regla de reparto:** *procedimiento → skill · conocimiento → cacho · código → repo · producto → se enlaza.*

| Lo que produjiste | Va en | Notas |
| --- | --- | --- |
| **Un procedimiento** que se va a repetir («cómo se saca un código de video») | **Skill** (`~/.hermes/skills/<cat>/<nombre>/SKILL.md`) | Corto: trigger + pasos + pitfalls. Si crece de ~20KB, **partirlo** en `references/<tema>.md` (se cargan solo al pedirse) |
| **Un dato, una decisión, un runbook, el estado de algo** | **Cacho** (`entities/`, `concepts/`, `operations/`) | Con frontmatter, `[[wikilinks]]`, entrada en `index.md` y en `log.md` (reglas en `SCHEMA.md`) |
| **Código, tests, scripts** | **El repo** correspondiente (vps-projects / ttchop3 / …) | Commit y push (regla TTC-41). Un script de tarea también se respalda en `tools/` de cacho |
| **El resultado de una tarea** («se mandaron 6 códigos a Enchenal Lab») | **Cacho** — la página del tema + `log.md` | El **hecho**, no el procedimiento |
| **Una lección / pitfall** de un trabajo | **El skill de esa tarea** (o `references/`) | Imperativo + el porqué, sin narrar el incidente |
| **Una preferencia de Arturo** | **Skill de la tarea**; solo lo que aplica a TODO va a la memoria del agente | En memoria, en forma declarativa («Arturo prefiere X»), no como orden |
| **Un secreto** (token, clave, contraseña) | **NUNCA en el wiki ni en el chat** | Solo el **nombre** de la variable; el valor vive en `.env` / vault |

**No dupliques.** Si el procedimiento está en el skill, la página de cacho **enlaza**, no lo repite: lo
duplicado se desincroniza y se paga dos veces (se lee en los dos lados).

**Ojo con las copias de skills:** cada perfil tiene su **copia** del skill (no hay enlace). Un skill se edita
en **UNA copia canónica** y **se copia a los demás perfiles** — nunca dos veces a mano, o las copias divergen
sin que nadie se entere (pasó el 2026-12-10). El vigilante del lunes avisa de las divergencias nuevas.

## Disco y archivo de video (2026-12-23)

- **Archivado de un caso de video al NAS** → [[archivo-video-vault]] (fuente única del procedimiento; las skills de los agentes apuntan aquí, no tienen copia propia).
- **Proyectos pasados fuera de uso** (`/root/papelera_temp/sin_usar/` y `usado/`) → [[papelera-temp]].
- **Organización de `/root`** → `/root/proyectos/README.md` (tiktok/shaver, tiktok/otros, gerardo, otros); la guía vive en el VPS, no en el wiki.

## Qué se le exige a la documentación (estándar de Arturo)

1. **Que exista y sea encontrable**: toda página nueva entra a `index.md` con un resumen de **una línea**
   que diga qué contiene. Una página que no está indexada, no existe.
2. **Que esté explicada, no solo listada**: el **porqué** además del qué («se apaga porque el tmux mata la
   sesión cuando su comando termina»), para que el siguiente no lo vuelva a romper.
3. **Que diga dónde vive el resto**: los paths exactos, el nombre de la variable, el repo, el host.
4. **Que esté fechada**: frontmatter con `updated`; y `confidence` si el dato es débil.
5. **Que quede en el `log.md`**: qué se hizo y cuándo, en una entrada.
6. **Corta**: si pasa de ~200 líneas, se parte (regla de `SCHEMA.md`). **Lo que se escribe largo se lee
   caro** — el costo de la IA es (llamadas × contexto), así que una página gigante se paga en cada lectura.

## Errores que ya se cometieron (no repetir)

- **Leer archivos completos**: el peor ofensor fue `recrear-video-creadores-edits.md` (125KB) leído
  **88 veces** = 11 MB. Usa resúmenes + `offset`.
- **Skills gigantes**: `ttchop-content-ops/SKILL.md` llegó a **101KB** y se cargó **78 veces**. Se parte.
- **Preguntar lo que ya estaba escrito** — es el que Arturo nota de inmediato.
- **Documentar en el chat**: lo que se explica en el chat se pierde. Va al wiki o al skill.
- **Dejar la tarea sin `log.md`**: el siguiente agente no sabe qué pasó y vuelve a preguntar.
