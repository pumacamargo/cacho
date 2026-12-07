---
title: Correcciones y preferencias de Arturo (leer antes de trabajar)
created: 2026-12-02
updated: 2026-12-07
type: reference
tags: [preferencias, correcciones, para-agentes]
status: active
confidence: high
related: [kalodata-acceso, keywords-tiktok-shop-jp-hamaca-shop, nicho-frases-hamaca-azul, creator-search-insights-acceso]
---

# Correcciones y preferencias de Arturo

Reglas que Arturo corrigió **en vivo**. No son sugerencias: son la forma en que quiere que se trabaje.

## Idioma y presentación

1. **Todo lo japonés lleva traducción al español, siempre.** Corrección literal: *«agrégale
   traducciones porque no entiendo japonés»*. Aplica a páginas, listas, títulos, etiquetas y
   capturas. Sin traducción, el entregable no sirve.
2. **Nada de jerga técnica sin explicar.** Corrección literal: *«Mi lengua materna es el español y no
   entiendo qué es eso»*. Si hace falta un término, se explica en la misma línea.

## Cuentas y datos

3. **El research va separado por cuenta, y con el nombre de la cuenta en el archivo.** Corrección
   literal: *«estos datos no son de hamaca.azul sino de la nueva cuenta de mi mamá, a esa cuenta
   guárdala como cuenta totocha»*, y después *«es importante definir que es para hamaca azul»*.
   Cuentas: **hamaca shop** (afiliado, tienda), **hamaca azul** (frases/reflexiones), **totocha**
   (de su mamá). Nunca mezclar. **Totocha: español de México, sin contenido religioso** por decisión de Arturo del 2026-12-04 (ver [[nicho-totocha]]). Registrar la cuenta de destino explícitamente; el idioma no basta.
4. **Leer la interfaz en vivo, no de memoria.** Cuando pidió los parámetros de Kalodata, se leyeron
   del DOM en el momento. Los números y etiquetas se leen, no se recuerdan.

## Publicación y entrega

5. **Él decide qué se publica.** Corrección literal: *«no vas a publicar tú nada, lo publico yo a
   mano, solo me lo mandas por aquí»*. Hoy pidió publicar la página de keywords, así que la regla
   real es: **no publicar por cuenta propia; publicar cuando lo pide**. **2026-12-06, aclarado para el
   celular:** *«sí puedes responder comentarios, sobre todo cuando te lo pida»* — responder
   comentarios sí lo hace el agente (los 6 de @hamaca.azul se respondieron así, con los textos
   aprobados antes y el teclado de Samsung devuelto al terminar). Lo que el agente no publica por su
   cuenta es el **contenido** (videos, carruseles, páginas).
6. **Lo que hay que guardar va al NAS en la carpeta correcta**, y lo que hay que revisar se manda
   por chat.
7. **Antes de borrar artefactos o versiones: mostrar primero la lista de candidatos.**

## Créditos y costos

8. **No gastar créditos sin un «sí» explícito.** Corrección literal: *«No te pedí la prueba, solo
   gastaste mis créditos»*. Aplica a kie.ai, ElevenLabs y cualquier API pagada, aunque sea una prueba
   de centavos.

## Automatización

9. **Quiere automatización de verdad, no pasos manuales.** Corrección literal: *«Por algo es
   automatización. Busca la forma de que puedas entrar… a ver cómo le haces»*. Si un flujo depende de
   que él teclee algo, hay que buscar la forma de automatizarlo.
10. **Pero sin manejar credenciales.** El agente **nunca** lee, pide ni teclea contraseñas. El patrón
    que sí cumple las dos cosas: un **script** que lee el archivo por **stdin** y teclea con
    `Input.insertText`, sin que el valor entre al contexto del agente. Nunca por argumentos de
    comando, nunca impreso, nunca en un log. Sus credenciales viven en almacenamiento protegido
    (`/home/pi/credenciales.txt` en el Pi, `/root/.config/ftp/` para el FTP, con permisos 600).

## Método de trabajo

11. **Revisar la documentación existente antes de improvisar.** Corrección literal: *«revisa bien la
    documentación porque ya hay varios códigos de cómo usarlo»*. En Cacho ya hay runbooks: se leen
    primero.
12. **Verificar las rutas antes de pedirle un trabajo.** Corrección literal: *«revisa bien las rutas
    antes de que le pidas el trabajo»*.
13. **No preguntar de más.** Corrección literal: *«no entiendo por qué me preguntas tanto»*. Cuando
    tenga una recomendación, la aplica y avanza; pregunta solo si la decisión cambia el resultado.
14. **Probar en vivo antes de prometer.** Cada afirmación técnica se respalda con salida real de
    herramienta. Si algo no funciona, se dice claro y no se disfraza.
15. **Documentar para otros agentes.** Corrección literal: *«documéntalo bien por si hay otro agente
    necio»*. Los runbooks llevan: qué funciona, **qué NO funciona y por qué** (para no repetirlo),
    reglas explícitas y tabla de *síntoma → causa → arreglo*.

## Sobre recomendaciones

16. **La recomendación depende de dónde está él, no solo de la máquina.** Corrigió: *«tú me dijiste
    que el Pi era mejor»* cuando luego propuse su PC. El Pi es mejor para trabajo remoto (siempre
    encendido, dedicado, con root); la PC es mejor cuando él está sentado frente a ella. Antes de
    recomendar, preguntarse **dónde está Arturo**.
17. **Los límites de plataforma se dicen de frente.** Telegram no deja bajar archivos de más de
    20 MB (API de bots): él tuvo que partir un video en dos. Avisar antes, no después.

## No adelantar los puntos de corte (2026-12-04)

Literal: *"eso ya me ayudabas a hacerlo tú, pero hasta que te pida que hagas el video
no lo tienes que definir por adelantado"*.

Los puntos de corte de cada toma **no se proponen al cerrar el emparejamiento**; se
definen **cuando Arturo pida el video**. El entregable al identificar las grabaciones
es solo el emparejamiento (qué archivo es cada toma).

**Regla general:** no adelantar pasos que Arturo hará cuando pida el trabajo.

## Bloqueos y captchas (2026-12-06)

18. **Avisarle SIEMPRE que aparezca un captcha.** Corrección literal: *«cuando se detecte el captcha o se saque
    un screenshot y se vea el captcha, siempre me tienen que avisar para que no nos bloqueen»*. Vale para
    cualquier captcha (TikTok y demás): **el agente no lo resuelve y no reintenta** — se detiene, se lo dice con
    la captura, y espera a que Arturo lo pase (por VNC en el Pi). Seguir navegando con el captcha puesto es lo
    que puede terminar en bloqueo. Síntoma y flujo completos: [[desmenuzado-carrusel]] §Elegir la referencia.

## Diseño del carrusel (2026-12-07)

19. **Las láminas no se firman.** Corrección literal: *«los firmaste Hamaca Azul y nadie pidió firmarlos»*.
    Ni la marca del molde ni una propia: al pie quedan solo la etiqueta de categoría y el número de orden.
    El error vino de copiar el pie «Hamaca Azul» de las entregas viejas del C03/C05, no de una instrucción.
    Quedó escrito también en las condiciones del canal (`concept` de Hamaca Azul en ttchop3) y en
    [[desmenuzado-carrusel]].
20. **Todo se registra en ttchop3 al mismo tiempo que se va haciendo.** Corrección literal: *«todo tiene que
    estar registrado en ttchop3 al mismo tiempo que lo vamos ahciendo»*. La app es el registro **vivo** del
    trabajo: cada módulo se llena **cuando se produce su artefacto** (molde bajado, desglose, guion, láminas,
    post), no al final ni en un lote. Si algo se hizo y no está en su módulo, para él el trabajo está
    incompleto. Flujo y trampas: [[ttchop3-llenar-publicacion]].
21. **Las tomas donde aparezca su esposa no se usan.** Corrección literal: *«the third last shot, es de mi
    esposa … solo la de mi esposa»* (2026-12-07, variación 2 de `17_carpet`). En ese caso es la toma `24A` y se
    sustituyó por el extra del perro. El resto de las tomas con gente **sí** se pueden usar — él lo confirmó.
