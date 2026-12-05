---
title: Acceso de agentes a ttchop3 (cuenta de Arturo)
created: 2026-12-05
updated: 2026-12-05
type: runbook
tags: [runbook, cli, api, sistema]
status: active
related: [ttchop3, ttchop3-llenar-publicacion, ttchop3-plan]
---

# Acceso de agentes a ttchop3 (cuenta de Arturo)

**Para cualquier agente que necesite operar ttchop3 en los datos de Arturo.** Responde a la
pregunta que hizo el perfil `ttchop_robot` el 2026-12-05: *"¿qué método de acceso autorizado usas
para entrar a ttchop3 en la cuenta de Arturo, y cómo puedo habilitarlo en mi perfil?"*.

## ⛔ Lo que NO es (no lo busques por ahí)

- **No hay contraseña de Arturo en ningún lado**, ni en el vault del navegador. **No se entra a
  `ttchop3.web.app` con su cuenta.** Si algo pide "iniciar sesión", es el camino equivocado.
- **No hay token, cookie ni clave guardada en el vault.** Buscar ahí no da nada, porque el acceso
  **no es una credencial de la web**.
- **No se piden ni se mandan contraseñas, tokens ni cookies por chat**, ni se imprimen. Nunca.

## ✅ El método que SÍ funciona

**La sesión del CLI de Firebase en vps-projects.** El CLI está autenticado como
`puma.camargo@gmail.com` y su token de OAuth vive en:

```
vps-projects (100.68.238.117):  /root/.config/configstore/firebase-tools.json
```

Con ese token se llama **directo a las APIs REST** de Google, sin pasar por la web:

- **Firestore**: `https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents/...`
- **Storage**: `https://firebasestorage.googleapis.com/v0/b/ttchop3.firebasestorage.app/o/...`

Encabezado en las dos: `Authorization: Bearer <token>`.

**El token caduca.** Se refresca corriendo **cualquier** comando del CLI en vps-projects, por
ejemplo `firebase projects:list`. Hacerlo **antes** de la tanda, y si una llamada devuelve
credenciales inválidas, refrescar y reintentar (no es que el permiso no exista).

**Para ver la interfaz** (comprobar que algo se ve bien) se usa una **cuenta desechable**
(`hermes-dummy@ttchop3.test`), **nunca** la de Arturo.

## Cómo habilitarlo en otro perfil (`ttchop_robot` u otro)

El perfil necesita **poder ejecutar comandos en vps-projects** (SSH por Tailscale): ahí vive la
sesión del CLI. Con eso: refresca el token y usa las APIs.

⚠️ **Esto es una decisión de Arturo, no del agente.** Habilitarlo significa que ese perfil puede
**leer y escribir sus datos de producción** (canales, publicaciones, imágenes, guiones). **No se
abre por iniciativa propia**: se le pide a él y él decide.

## El procedimiento para trabajar

Está aparte, en [[ttchop3-llenar-publicacion]]: bajar la media, subirla a Storage y llenar los
módulos **con el código de la app** (para que la forma del documento cuadre).

Resumen para el caso de **videos de referencia** (3 videos de un creador, sin grabaciones propias):

| Módulo | Qué se hace |
|---|---|
| **2** | bajar los videos y registrarlos, con el campo `files` (cada archivo con su `kind`) |
| **4** | el desmenuzado, con la forma de **video**: tomas, guion por línea, transcripción, plan de edición |
| **5** | **solo si hay grabaciones propias.** Con un video de referencia y sin grabaciones tuyas, **NO se usa** |
| **7** | tampoco: necesita tomas **y** grabaciones |

La app dice qué falta en cada módulo (función `missingInputs`); **no hay que adivinarlo**.

## Canales que existen (y lo que NO se puede deducir)

En la cuenta de Arturo hay **tres canales**: **Hamaca Shop**, **Hamaca Azul** y **Totocha** —
los tres en TikTok.

**A qué canal va un contenido lo decide Arturo.** No se puede deducir del nombre del creador de
la referencia (ninguno de los canales lleva el nombre de un creador), así que **si no te consta,
pregúntale** en vez de elegir.

## Si algo falla

| Síntoma | Causa | Arreglo |
|---|---|---|
| "Invalid authentication credentials" | el token caducó | `firebase projects:list` en vps-projects y reintentar |
| La web pide iniciar sesión | es el camino equivocado | no se entra con la cuenta de Arturo; usa la API o una cuenta desechable |
| El vault no tiene nada | el acceso no es una credencial web | es la sesión del CLI en vps-projects |
| Firestore responde 403 | el token es de otra cuenta o está vencido | refrescar; el CLI debe estar como `puma.camargo@gmail.com` |
| Puedo leer pero no escribir | el token es válido, pero la operación es de otro dueño | comprobar que el `uid` es el de Arturo (`o5FEYE85OOfn6KRYBdGO6TIKPmy1`) |
