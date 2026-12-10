# Cacho — Wiki central de IA de Arturo

> **Fuente de verdad compartida** para todos los sistemas de IA de Arturo:
> Claude, todos los agentes de Hermes, y LLMs vía OpenRouter.
> Si una IA necesita contexto, lo busca aquí primero.

## Qué es esto

Un repositorio de documentación en markdown plano, interconectado, que
centraliza el contexto que antes estaba disperso en chats y docs sueltos.
Toda IA con acceso a este repo (o que le inyecten su contenido) ve la
**misma información actualizada**.

## Cómo leerlo (para cualquier IA)

> **Paso 0 — LEE [[mapa-documentacion]] (`operations/mapa-documentacion.md`): dice DÓNDE LEER y DÓNDE
> ESCRIBIR, y la regla de oro: búscalo antes de preguntarle a Arturo (casi siempre ya está escrito).**

1. Lee **`operations/mapa-documentacion.md`** — el mapa: dónde leer, dónde escribir, y qué se le exige a
   la documentación. **Empieza aquí.**
2. Lee **`SCHEMA.md`** — las reglas del wiki. Obligatorio, no lo saltes.
3. Lee **`index.md`** — catálogo de todas las páginas por sección.
4. Revisa el final de **`log.md`** — actividad reciente (solo el final: completo pesa ~240KB).
5. Para tu consulta, abre la página relevante de `entities/`, `concepts/`,
   `comparisons/`, `queries/` o `operations/`.
6. Y el **skill** de la tarea (procedimiento) antes del wiki: `skills_list` → `skill_view(name)`.

## Estructura

- `raw/` — fuentes inmutables (logs, capturas, exportaciones)
- `entities/` — empresas, sistemas, agentes, personas
- `concepts/` — flujos, procesos, decisiones
- `comparisons/` — comparativas
- `queries/` — respuestas valiosas reutilizables
- `operations/` — runbooks operativos

## Reglas básicas (detalle en SCHEMA.md)

- Markdown plano, nombres lowercase-con-guiones.
- Toda página lleva frontmatter YAML y enlaza a ≥2 otras páginas.
- NUNCA se commitean secretos — solo referencias por nombre.
- No se crean ramas de trabajo ni PRs: todos los cambios finales van directamente a `main`.
- Antes de editar, comprobar que `main` está limpia y sincronizada; si está ocupada o sucia, parar y preservar el estado, sin crear ramas laterales. Cuando Arturo pide documentación, aplicarla directamente: el historial de Git conserva los cambios y no hace falta una revisión/confirmación separada. Cuando Arturo pide cambios de código, implementarlos dentro del alcance pedido sin pedir confirmación redundante. Validar y commitear/pushear directamente a `main`; pedir autorización aparte solo para escrituras/migraciones de producción, despliegues/reinicios, gastos/créditos o cambios de credenciales, seguridad o red.
- Actualiza `index.md` y `log.md` en cada cambio.

## Estado

Iniciado: 2026-10-10. Repositorio reutilizado de "cacho"
(asistente personal N8N de notas — contenido obsoleto eliminado).
