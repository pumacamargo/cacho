---
title: Variaciones multiproducto en ttchop3 — qué está hecho y qué falta
created: 2026-12-17
updated: 2026-12-21
type: runbook
tags: [ttchop3, video, variaciones, estado]
status: active
confidence: high
related: [ttchop3-variar-producto, ttchop3-pasos-sin-llm]
---

# Variaciones multiproducto en ttchop3 — estado

Cuatro casos de **Hamaca Shop** son **multiproducto** (módulo 3 con `multiproduct: true`): **33, 36, 40 y 42**.
Cada uno trae en el **módulo 5** las grabaciones de **tres productos Enchenal Lab distintos** en series **A/B/C**
(no son variantes de la misma toma) → cada caso da **hasta tres videos**. El procedimiento es
[[ttchop3-variar-producto]].

⚠️ **Regla (Arturo, 2026-12-17, literal): «No comiences con variaciones que no te pida».** Las variaciones **no se
arrancan por iniciativa propia**, aunque el material ya esté subido y salgan baratas: se **proponen** y se espera su
OK. Por eso esta página existe — para que el pendiente quede escrito y no se pierda, sin producir nada.

## Hecho (verificado en ttchop3 el 2026-12-17)

| Caso | Variantes que existen | Estado |
| --- | --- | --- |
| **33** Mini rasuradora | A (`…862626`), B (`…-B`), C (`…-C`) | **completo** (B y C con copy propio, aprobado 2026-12-17) |
| **36** Rasuradora 2en1 cuerpo | A (`…473159`), B (`…-B`), C (`…-C`) | **completo** |
| **40** Rasuradora doble cabezal | A (`…458695`), C (`…-C`) | **falta B** |
| **42** Rasuradora 2en1 (original/falsa) | B (`…268178`), A (`…-A`), y **`42B`** (`…-copy`) | **falta C**; la `-copy` se renombró **`42B` · … ORIGINAL** y se devolvió a **Terminada** el 2026-12-21 (Arturo) |

Los tres productos del catálogo que se repiten en los cuatro casos (el `tag` de cada grabación):

- **A** = `Enchenal Lab メンズシェーバー 往復式 1枚刃 … 0.05mm極薄メッシュ …`
- **B** = `Enchenal Lab ボディシェーバー メンズ … 3in1 … VIO対応 …` (`1736656134341756704`)
- **C** = `Enchenal Lab 電動シェーバー 男女兼用 多機能トリマー … アタッチメント付き …` (`1735290027543529248`)

## Pendiente de hacer (2) — material ya subido, **no arrancar sin que Arturo lo pida**

### 40 B — producto B (ボディシェーバー メンズ / VIO)
- **Material listo:** **8 grabaciones** de la serie B en el `m5` del 40 A, todas con URL
  (`20261208_221808, _221826, _221839, _221850, _221904, _221918, _221931, _221945`). Copias en el NAS
  (`/mnt/polaris`, solo lectura): `Tiktok/hamaca/edits/40_dobleCabezal/input/recordings/B/`.
- **Trabajo:** mismas **8 tomas y mismos cortes** que el 40 A/C (**39·61·91·168·90·180·75·67 = 771 cuadros ·
  25.7 s**). El guion del 40 **no depende del producto** (malla / sin rastrillos / recargable son del vídeo) →
  **sin regrabar voz ni rehacer rótulos**; cambian el **producto (6)**, el **montaje (13/14)**, la **portada (12)**
  y el **copy (15)**. Es la variación «barata».
- **Ojo con la toma 8:** la portada es el **último cuadro del montaje**, así que esa toma tiene que **terminar** con
  el producto en cuadro (en el 40 C se resolvió arrancándola a 2.5 s).

### 42 C — producto C (多機能トリマー 男女兼用)
- **Material listo:** **7 grabaciones** de la serie C en el `m5` (el 42 A y el 42 B las traen con URL).
- **Trabajo:** igual que el 40 B **pero con una diferencia importante**: el guion del 42 **sí lleva números del
  producto** («3,200 vendidas / 4.4★ / 150 reseñas») → al cambiar al producto C hay que **reescribir esas líneas**
  y **regenerar la voz**, no solo el montaje (el patrón está en [[ttchop3-variar-producto]] §33 C / §36 B).

## Lo que NO hay que volver a confundir

- **El nombre de la publicación** (`name`, en español, p. ej. `33 · Mini rasuradora … B`) es la etiqueta interna de
  la app: nunca está «mal». Lo que se revisa es el **título del post** (`m15.title`, en japonés) y sus hashtags.
- **«Propuesta» de copy** = el agente deja el título y los hashtags listos y Arturo los aprueba. No es una
  variación pendiente de producir.
