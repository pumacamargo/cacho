---
title: Cumplimiento del seller de TikTok Shop JP (playeras impresas)
created: 2026-12-16
updated: 2026-12-16
type: runbook
tags: [runbook, negocio, monetizacion]
status: active
confidence: high
related: [proyecto-lemon-sushi, categoria-tts, cuentas-tiktok-shop-affiliate, correcciones-arturo]
---

# Cumplimiento del seller de TikTok Shop JP (playeras impresas)

Todo lo que hay que respetar para vender **playeras que Arturo imprime y plancha él mismo** como
**seller** de TikTok Shop Japón, según los términos y políticas vigentes al **2026-12-16** y la ley
japonesa. Aplica al lado **seller** de [[proyecto-lemon-sushi]]; el lado affiliate (scout→producer,
comisiones) es [[ttchop]] y no se rige por esto.

**Distingue dos fuentes de obligación, porque no se sustituyen:**

- **La ley japonesa** obliga aunque TikTok no lo mencione (etiqueta de la prenda, información al
  consumidor, responsabilidad por producto). TikTok no la cubre por ti.
- **Los términos de TikTok** son un contrato privado: si los rompes pierdes la cuenta, no vas a juicio.
  Pero su §6.2 te obliga justamente a cumplir «todas las leyes aplicables», así que incumplir la ley
  también es incumplir el contrato.

## Fuentes (capturadas el 2026-12-16)

Los textos completos están en `raw/tiktok-shop-terminos-2026-12-16/` (capa raw, no se edita). Cada
archivo y su versión:

- `seller-terms.txt` — TIKTOK SHOP販売者利用規約 (ToS del seller), **2026.05.07**. Es el contrato principal:
  requisitos, productos, devoluciones, envíos, contenido, licencia, comisiones.
- `use-sale.txt` — TikTok Shop利用及び販売規約 (términos de uso y venta).
- `ship-policy.txt` — Order Shipping Policy, **06/10/2026**. Plazos y etiqueta de envío.
- `return-policy.txt` — キャンセル・返品・返金 (JP L2L). Ventanas y quién paga el retorno.
- `content-policy.txt` — Content Policy, **06/16/2026**.
- `aigc-1.txt` (AIGC コンテンツガイドライン, 2026/07/09) y `aigc-2.txt` (AI生成コンテンツ, 2026/03/31) —
  las reglas de contenido con IA, que **matizan** la prohibición general.
- `ip-policy.txt` — 知的財産ポリシー. `restricted.txt` — Restricted Products (11/18/2026).
- `fees.txt` — 販売手数料 (tarifas), **2026/12/07**.
- `caa-shirt.txt` y `caa-faq-fiber.txt` — 消費者庁, guía de la 家庭用品品質表示法 para シャツ y el FAQ de
  繊維製品 (el caso del estampado, preguntas 7, 8, 12, 13, 14).

**Cómo se volvieron a bajar** (por si hay que refrescar): las páginas del seller se abren sin login con
`curl` y un User-Agent de navegador en `https://seller-jp.tiktok.com/university/essay?knowledge_id=<id>&role=1&course_type=1`
— los ids están en el HTML de `seller-terms.html` (los enlaces internos). **Dos páginas no se dejan bajar
por `curl` porque son app de React: `出品ポリシー` y `禁止商品と対象外商品`** (devolvieron una página de
anti-bot de 12 caracteres); esas hay que abrirlas en un navegador real y **no están en esta captura**.

> Las páginas se reescriben sin avisar en la misma URL. Antes de citar algo que decide dinero, mira la
> fecha del encabezado y vuelve a bajar el archivo.

## La ley japonesa (obliga sin importar TikTok)

### 家庭用品品質表示法 — la etiqueta de la prenda (el trámite más caro de ignorar)

Un T-shirt con **estampado** es «シャツ» para la ley: la definición cubre «Tシャツ (組成繊維中における繊維の
種類が2つ以上のもの **又は なせん加工をしたもの**)», o sea que **imprimir activa la obligación** aunque la
tela sea de una sola fibra. La etiqueta necesita tres cosas:

1. **Composición**: nombre designado de **todas** las fibras con su % de mezcla (los sinónimos caseros no
   valen; hay lista oficial de términos).
2. **Cuidado del hogar**: los símbolos de JIS L0001:2024 (lavado, blanqueo, secado, plancha, limpieza
   comercial). **Por número de símbolo, no con palabras** — «洗濯できません» no es válido, va el símbolo 100.
3. **表示者**: nombre o razón social **y** domicilio **o** teléfono de quien responde por esa etiqueta.

Reglas prácticas que decide el FAQ:

- **La etiqueta del blanco no se reusa.** Pregunta 8, textual para este caso (comprar lisas, imprimir y
  vender): el procesado cambia el cuidado y la calidad, así que hay que **hacer una etiqueta nueva** y el
  **表示者 pasa a ser quien imprime** — o sea Arturo.
- **Composición** puede ir en tarjeta colgante (下げ札) si es visible desde fuera. **Cuidado** tiene que ir
  cosido o sellado al calor, o impreso en la prenda: pegado no permanente no sirve, y debe aguantar el
  lavado y durar la vida del producto. Si se separan composición y cuidado, **cada una lleva su propio
  表示者**.
- **Blancos importados**: la etiqueta extranjera no se vende tal cual; se corrige con sello térmico encima
  o con una etiqueta aparte (pregunta 7).

### 有害物質を含有する家庭用品の規制に関する法律 — lo que llevas dentro

- **Aminas aromáticas (compuestos azo)**: prohibidas en textiles que las generen, y la lista incluye
  **外衣** (prenda exterior) — tus playeras, no solo ropa interior.
- **Formaldehído 75 ppm**: aplica a productos para **menores de 24 meses**. Si algún día hace tallas de
  bebé, cambia de categoría de riesgo.
- Acción: pídele al proveedor de tinta/transfer el **安全データシート** y una declaración de que no
  contiene las 24 aminas restringidas, y guárdala. Es el papel que te defiende, no la promesa verbal.

### 特定商取引法 y PL法 — la relación con el cliente

- Como vendedor tienes que **publicar los datos del negocio** (quién vende, cómo se le contacta, política de
  devolución). El domicilio del anuncio se puede omitir con la excepción de «請求があった場合に遅滞なく
  開示する», pero **eso no te libra de la dirección en la etiqueta de envío de TikTok** (ver abajo).
- **製造物責任法 (PL法)**: quien imprime es el **fabricante**, con responsabilidad **sin culpa** por defecto
  del producto que cause daño. Ojo también con la figura del **表示製造業者**: poner tu nombre en la
  etiqueta te identifica como fabricante (que ya lo eres). El caso de ropa que se cita en Japón es una
  **chamarra acolchada con capucha** (el tope del cordón lastimó un ojo) — mecanismos, no estampados.
  Un estampado en una playera de adulto tiene riesgo bajo pero no nulo (reacción cutánea a la tinta).

## Lo que exige TikTok (contrato)

### Plazos y envío (`ship-policy.txt`)

- **Día hábil = lunes a viernes**, sin sábados, domingos ni feriados japoneses.
- Marcar **«Awaiting Collection» antes de las 23:59 de 2 días hábiles** desde el pedido, y **«Shipped»
  antes de las 23:59 de 3 días hábiles**. A los **7 días hábiles se cancela solo**.
- **Los 5 días hábiles de entrega NO aplican a made-to-order / preventa / backorder** (el texto lo dice
  explícito), pero el reloj de despacho corre igual para todo. Es el reconocimiento de que se puede
  imprimir sobre pedido; el colchón real sigue siendo 2 días hábiles.
- **Solo transportistas integrados aprobados** (Approved Integrated Carriers), con tracking cargado en el
  Seller Center. El vendedor persigue la entrega y reclama a la paquetería.
- **La etiqueta de envío** debe llevar: nombre del cliente, dirección completa con código postal, número de
  pedido y **nombre y dirección completos del vendedor**. No puede traer QR, hipervínculos, contactos de
  otras plataformas ni información ajena al pedido.
- **El paquete no lleva publicidad**, ni tarjetas que pidan reseñas, ni productos que el cliente no pidió.
- Métricas que te califican: **LDR** (despacho tarde), **SFCR** (cancelaciones por culpa del vendedor),
  **VTR** (tracking válido), **OTDR** (entrega a tiempo).

### Devoluciones (`return-policy.txt`)

- El comprador puede pedir devolución **dentro de 30 días calendario** desde «entregado»; hasta **90 días**
  por dañado/defectuoso/no coincide (programa de garantía al comprador).
- El vendedor **responde en 2 días hábiles** o se **aprueba sola**; al recibir el paquete tiene **4 días
  hábiles** para revisarlo o también se aprueba solo. Si el comprador sube el tracking y tú no recibes en
  14 días, la plataforma reembolsa y tú reclamas.
- **Quién paga el retorno**: «ya no lo quiero» → el cliente; clientes 返品無料 → la plataforma; **culpa del
  vendedor** (equivocado, defectuoso, mal empacado, **no coincide con la descripción**) → tú. En ropa, «no
  coincide» cubre talla y color: la ficha tiene que decir la verdad.

### Dinero y licencias

- **Comisión de ropa en JP: 12%** (レディース / メンズ / キッズ; zapatos 10%). Fórmula:
  **12% × (lo que paga el cliente + descuento de plataforma − reembolsos)**. Un reembolso devuelve la
  comisión.
- **La factura al cliente es del vendedor** (ToS 11.4), no de TikTok.
- **Licencia a TikTok** (ToS 15.2): todo material que publiques (imágenes, textos, videos, live) queda con
  licencia **perpetua, mundial, irrevocable, sin regalías, transferible y sublicenciable**, con renuncia a
  derechos morales, dentro y fuera de la plataforma. La **propiedad del producto/marca sigue siendo tuya**
  (15.3).
- Las **condiciones propias del vendedor** (política de devoluciones propia, etc.) no pueden ser peores para
  el cliente que las de TikTok.

### Requisitos de quién vende

- Hay que actuar como **事業者 (empresario), no como consumidor**, ser mayor de edad y pasar la verificación.
- El contrato de venta es **entre el vendedor y el cliente**; TikTok no es el vendedor ni responde por la
  seguridad del producto. El vendedor es quien atiende reclamos, y quien notifica y retira en un recall.
- **Para el alta** suelen pedirse 本人確認, prueba de la actividad (開業届の控え para 個人事業主) y comprobante
  de domicilio, con revisión de varios días y datos que no se corrigen después. El listado exacto se confirma
  en el Seller Center; **no lo verifiqué contra la página oficial** (viene de guías de terceros).

### Contenido y AIGC

- Prohibido: contenido **no original** o traído de otra plataforma, tomas que no sean **en vivo**, contenido
  **no interactivo** (puro still), **redirigir tráfico fuera** (enlaces, QR, teléfonos, handles),
  **sorteos e incentivos por compra** fuera de las herramientas oficiales, **comparar productos**, transmitir
  en vivo en varias plataformas a la vez, y engañar con precios.
- **Todo el contenido de ecommerce debe estar localizado y ser relevante para el mercado japonés.**
- **AIGC**: la Content Policy la declara prohibida, y las guías dedicadas la **permiten** con dos
  condiciones — **etiqueta AIGC activada en cada publicación** y que la imagen generada **coincida con el
  producto real** (color, talla, material, función). Las tres reglas: no falsear el producto, no falsear
  efectos/resultados, no inventar historias. Traducción para el proyecto: el arte con IA no es el problema;
  **una imagen generada que no es la playera real sí**, y sin etiqueta se puede borrar.

## El análisis: ¿es mucho riesgo vender como individuo?

**Conclusión: no, y lo que te puede pasar no lo arregla una 法人.** Ordenado por probabilidad real:

1. **Devoluciones y quejas** — costo operativo, no legal.
2. **Métricas y penalizaciones de TikTok** — es lo que de verdad tumba cuentas.
3. **Reclamo de IP** — con diseños propios el vector es la **licencia de la tipografía** o una semejanza
   accidental, no el papel fiscal.
4. **Datos personales expuestos** — nombre y dirección del vendedor van en **cada** etiqueta de envío, y el
   表示者 de la prenda es suyo. Es el riesgo más probable en la vida real (y se resuelve con dirección de
   negocio: 私書箱 o バーチャルオフィス; **en la etiqueta de la prenda basta nombre + teléfono**).
5. **Daño físico** — improbable en una playera de adulto (sin mecanismos ni piezas).

**La 法人 y el PL保険, con números (2026-12):**

| | 個人事業主 | 合同会社 (GK) |
|---|---|---|
| Alta | 開業届, gratis | desde **¥60,000** (登録免許税 mínimo, sin 定款認証) |
| Costo anual mínimo | 0 si no hay ganancia | **¥70,000/año de 均等割, aunque haya pérdidas** + contabilidad |
| Protección del patrimonio | ninguna: responde el patrimonio personal | limita a los bienes de la sociedad |

- El **PL保険 (生産物賠償責任保険)** para personas físicas arranca en **~¥500/mes** y un paquete con
  **¥100 millones por accidente y sin deducible** ronda **¥25,000/año**. Es el mismo escudo que compra una
  法人, sin abrir la sociedad: **es el sustituto real, no la forma jurídica**.
- Pauta de los asesores para abrir la 法人: ingreso estable de **~¥5 millones/año** o beneficio arriba de
  **~¥8 millones** (ahorro fiscal), o cuando se necesite crédito, trato con empresas grandes o contratar
  gente. Para un taller arrancando, es trámite adelantado.

**Lo que sí hay que verificar aunque ya estés dado de alta en Hacienda:** el alta en el 税務署 **no da
permiso migratorio**. Ser 事業主 por cuenta propia exige un 在留資格 que lo permita (配偶者・永住者・定住者 y
equivalentes); si el estatus fuera 技人国 o 経営・管理, hay que revisarlo. Arturo está casado y vive en Osaka,
así que lo probable es que esté cubierto — pero **no lo verifiqué** y el riesgo de equivocarse es grave.

## Decisiones tomadas (2026-12-16, dichas por Arturo)

- **Mercado y diseño: Japón, en japonés, para japoneses.** Esto resuelve la exigencia de contenido
  localizado y define el idioma del arte.
- **Los diseños son suyos** — no hay concurso ni diseños de la comunidad, así que no hay cesión de derechos
  de terceros que cuidar. («Estilo Threadless» describía el modelo, no la fuente del arte.)
- **Vende como 個人事業主, ya dado de alta.** Cubre el requisito de 事業者 del ToS.
- **Recomendación aceptada como pendiente**: PL保険, etiqueta con composición y símbolos, y resolver la
  dirección que se publica.

## Checklist antes de la primera venta

1. **Etiqueta de la prenda**: composición + símbolos JIS L0001:2024 + 表示者 (nombre/teléfono), cosida o
   sellada al calor. Definirla para la tela concreta que compre.
2. **Papel de la tinta y del blanco**: 安全データシート y declaración de aminas azo restringidas.
3. **PL保険** contratado.
4. **Dirección publicada** decidida (dirección de negocio o asumir la personal).
5. **Licencia de la tipografía**: que permita **imprimir el texto como producto principal**. Varias fuentes
   gratuitas dan «uso comercial» pero lo prohíben justo ahí (o prohíben registrar como marca lo hecho con
   ellas); las de licencia OFL (Noto, Zen) lo permiten. Guardar la captura de la licencia.
6. **Alta de la tienda** con los documentos y la cuenta bancaria con 屋号.
7. **Ficha con datos reales**: categoría, atributos (talla, color, material), **peso y medidas del paquete**.
   Sin comparar con otros productos y sin prometer plazos que no se cumplen.
8. **Fotos y video de producto real** (la prenda impresa y planchada) y del proceso — es el contenido en vivo
   que la plataforma quiere, y es lo que la regla AIGC exige.
9. **Fuera del catálogo cualquier diseño con forma reconocible de una franquicia** o símbolo nacional.

## Trampas (síntoma → causa → qué hacer)

- *«El FAQ de la ley no me aplica, mi tela es 100% algodón»* → la obligación la activa el **estampado**, no
  la mezcla de fibras. Hacer la etiqueta.
- *«Uso la etiqueta que trae el blanco»* → prohibido: el procesado cambia el cuidado y el 表示者 es quien
  imprime. Etiqueta nueva.
- *«Puse el cuidado con la palabra "no lavar"»* → inválido: va el símbolo de JIS L0001:2024.
- *«Voy a imprimir en 3-4 días hábiles»* → el reloj de «Awaiting Collection» son **2 días hábiles**.
- *«Puse un QR en la etiqueta/paquete»* → prohibido en la etiqueta de envío y en el contenido.
- *«El video lo hice con IA y no lo marqué»* → violación de AIGC: se elimina el contenido y cuenta como
  reincidencia.
