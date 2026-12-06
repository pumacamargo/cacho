# Agente de Hermes conectado a ttchop3 — idea para después (2026-12-06)

Pregunta de Arturo: *«¿en un futuro podríamos conectar algún agente de Hermes a ttchop3? Me
gustaría que desde el browser se le pudiera pedir que haga algo en específico y lo haga y lo guarde,
o consultarle y que revise la información.»*

**Respuesta corta: sí, se puede.** No es teoría — Hermes ya trae las piezas, y el trabajo de
leer/escribir publicaciones con el código de la app ya está probado a mano.

## Las piezas que ya existen en Hermes

| Pieza | Para qué sirve aquí | Doc |
|---|---|---|
| **API Server** | Expone un perfil de Hermes como API compatible con OpenAI: cualquier frontend le manda un mensaje y recibe la respuesta del agente. | `/user-guide/features/api-server` |
| **Webhooks** | Recibir eventos y disparar una corrida del agente (ej. «se guardó un producto»). | `/user-guide/messaging/webhooks` |
| **Bot Mode** | Convertir un perfil en un bot con nombre, rol, modelo, memoria y skills propias. | `/user-guide/bot-mode` |
| **Hooks / Plugins** | Correr código en puntos del ciclo de vida y extender con herramientas propias. | `/user-guide/features/hooks`, `/user-guide/features/plugins` |

Índice completo de la documentación: https://hermes-agent.nousresearch.com/docs/llms.txt

## Las tres formas de hacerlo (de la más simple a la más completa)

**a) Panel de chat dentro de ttchop3.**
El usuario escribe «hazme el guion de este producto»; el agente corre, escribe el resultado en los
módulos de esa publicación y contesta ahí mismo. Es la forma que él describió.

**b) Botones de acción, sin chat.**
«Generar guion», «desmenuzar este video», «medir cercanía»: un webhook dispara al agente y él
escribe en Firestore. Menos flexible, más simple de usar.

**c) Un bot por canal.**
Como `ttchop_robot`: cada canal con su agente, sus skills y su memoria.

## Lo que haría falta

- Un **perfil de Hermes** con las skills de ttchop3 (los runbooks ya viven en Cacho; habría que
  empaquetarlos como skill del perfil).
- Un **host** donde corra el agente: `vps-tools` (100.116.242.53) o `vps-projects`
  (100.68.238.117), donde ya viven los agentes.
- El **puente de autenticación**: ttchop3 ya tiene usuarios con correo y contraseña. El usuario se
  autentica **en ttchop3**; el agente actúa **solo sobre el canal de quien se lo pidió**. La app le
  pasa el permiso, nunca la contraseña del usuario.
- **Permisos por canal** en las reglas de Firestore, para que un agente no pueda escribir en el
  canal de otro usuario.

## Frenos que hay que dejar puestos desde el diseño

- **Nada de publicar en TikTok**: el usuario publica a mano (regla vigente).
- **Gastar créditos** (kie.ai, ElevenLabs) solo con un «sí» explícito del usuario. Un agente con
  botón de «generar» puede quemar saldo sin que nadie lo mire.
- **Escribir solo en el canal del solicitante**, nunca en otro (la separación de canales es regla
  dura del proyecto).
- **Nada de credenciales en el agente**: usa la sesión del CLI de Firebase del host, no contraseñas
  de usuario.

## Estado

**Idea, para después.** No hay nada construido ni comprometido. Cuando Arturo lo pida: se planea con
Developer (fases: puente de auth → API server del perfil → panel en la app → botones de acción) y lo
ejecuta Jr en subtareas pequeñas y verificables, como el resto del pipeline.
