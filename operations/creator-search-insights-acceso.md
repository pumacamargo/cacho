---
title: Acceso a Creator Search Insights (TikTok en el celular)
created: 2026-12-02
updated: 2026-12-09
type: runbook
tags: [tiktok, celular, adb, research, runbook]
status: active
confidence: high
related: [hardware-celular-android, chromecast-gtv-debloat, nicho-cabello-tiktok, nicho-totocha]
---

# Acceso a Creator Search Insights (TikTok en el celular)

Runbook para **abrir Creator Search Insights en el teléfono de Arturo** y para cualquier
otra cosa que haya que hacer en TikTok desde aquí (capturas, listas de temas, navegar).
Arturo lo pide seguido: **seguir esta ruta, no improvisar**.

## Cadena de acceso (de este VPS al teléfono)

```
vps-tools  --SSH/Tailscale-->  Pi 5 (pi5puma01, 100.117.79.114)  --USB-->  celular Samsung SC-53F
```

- **Al Pi se entra por Tailscale**, no por su IP de la red local: **cambia con cada
  reinicio** (el 2026-12-02 amaneció en `192.168.0.11`, antes era `.15`). Usar siempre
  `ssh root@100.117.79.114`.
- El teléfono va **conectado por cable USB al Pi**. Serial de adb: **`RFGL42NBSHB`**
  (modelo `SC-53F`, un Galaxy japonés).
- Comprobar que está listo:
  ```bash
  ssh root@100.117.79.114 'lsusb | grep -i samsung; adb devices'
  # debe salir:  RFGL42NBSHB   device
  ```
- **Requisitos en el teléfono**: cable **de datos** (uno de solo carga no aparece ni en
  `lsusb`), **Depuración por USB** activada, y **desbloqueado** (el PIN no se maneja desde
  aquí; con el teléfono bloqueado solo se captura la pantalla de bloqueo).

## Ruta dentro de TikTok (la oficial, verificada en la ayuda de TikTok)

1. En el feed, tocar la **lupa de búsqueda** (arriba a la derecha).
2. Escribir **`Creator Search Insights`** y **enviar** la búsqueda.
3. En los resultados sale una **tarjeta con un botón rosa «View»** → **ese botón la abre**.
   - Alternativa: **☰ (menú del perfil) → TikTok Studio → Creation inspirations →
     Recommended → Searched for**.
   - Japón está en la lista de países donde la herramienta funciona.

## Comandos (pantalla de 720×1600)

```bash
D=RFGL42NBSHB
# capturar la pantalla EN EL PI y traerla al VPS (el adb vive en el Pi)
adb -s $D exec-out screencap -p > /tmp/pantalla.png
ssh root@100.117.79.114 'cat /tmp/pantalla.png' > pantalla.png

# texto no-ASCII (japonés, emoji): ver §Escribir japonés. Si ADB_INPUT_TEXT no inserta
# (pasa en el cuadro de respuesta de comentarios), usar ADB_INPUT_B64 — ver §Responder comentarios.
# Scripts listos para responder comentarios: tools/celular-tiktok/

# LEER la interfaz y sacar las coordenadas de un botón por su texto (siempre preferible a adivinar)
adb -s $D shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
adb -s $D shell cat /sdcard/ui.xml | tr '>' '\n' | grep -i "not now" | \
  grep -oE 'bounds="\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]"'
#   con esos bounds: tocar el centro
adb -s $D shell input tap <cx> <cy>

# escribir en un campo (los espacios van como %s) y enviar
adb -s $D shell input text "Creator%sSearch%sInsights"
adb -s $D shell input keyevent 66          # ENTER

# abrir la app
adb -s $D shell monkey -p com.zhiliaoapp.musically -c android.intent.category.LAUNCHER 1
```

Coordenadas usadas el 2026-12-02 (sirven de referencia; **verificar con captura**, la
interfaz se mueve): lupa de búsqueda `(650,120)` · botón **View** de la tarjeta `(630,370)`
· chip **Content gap** `(320,670)` · pestaña **Profile** `(650,1490)` · pestaña **Home**
`(75,1490)`.

## Pitfalls (costaron tiempo)

- **La herramienta NO se expone a `uiautomator`.** Creator Search Insights se sirve en una
  **vista híbrida** (`com.bytedance.hybrid.spark.page.SparkActivity`): al hacer `dump` salen
  **cero nodos de texto**. Para esa pantalla: **captura + visión + toque por coordenadas**.
  (Es la razón de que los datos de esta herramienta se sacaran antes grabando video en vez de
  automatizándolo.)
- **El diálogo «Save login for next time?» reaparece** cada vez que se reabre el perfil o la
  app. Hay que cerrarlo con **«Not now»** (bounds por `uiautomator`) **antes** de navegar:
  mientras está abierto, el dump solo muestra sus 4 nodos y la pantalla de abajo queda
  invisible. **No tocar «Save login»**: guardar la sesión es decisión de Arturo.
- **Un cable de solo carga no aparece ni en `lsusb`.** Si el Pi no ve el teléfono, es el cable
  o el modo USB, no el software. Poner el teléfono en **«Transferencia de archivos»**.
- **El teléfono tiene que estar desbloqueado** para navegar; el PIN no se maneja desde aquí.
- **Si aparece un captcha** (en la app o en una captura), **avisarle a Arturo y no seguir**: el agente no lo
  resuelve ni reintenta (regla 18 de [[correcciones-arturo]]) — seguir navegando con el captcha puesto es lo que
  puede acabar en bloqueo.
- Las herramientas viejas (`tap_text.py`, `tap_install.py`) **vivían en la caché del gateway y
  se autolimpiaron a las 24 h**. Si se vuelven a necesitar, **guardarlas en el repo**, no en la
  caché.

## Escribir japonés (teclado helper ADB Keyboard)

El teléfono **no tiene teclado japonés** y `input text` **solo acepta ASCII** (con no-ASCII truena en
`InputManagerService`). Tampoco existe `cmd clipboard` en este Android. La solución que quedó
instalada y funcionando: **ADB Keyboard** (`com.android.adbkeyboard`, open source de senzhk), un IME
mínimo que recibe el texto por broadcast.

```bash
D=RFGL42NBSHB
# 1. activar el helper (y al terminar SIEMPRE regresar el de Samsung)
adb -s $D shell ime set com.android.adbkeyboard/.AdbIME
# 2. enfocar el campo y escribir (acepta japonés, emoji, cualquier Unicode)
adb -s $D shell input tap <x> <y>
adb -s $D shell am broadcast -a ADB_INPUT_TEXT --es msg "名言"
#    Si ADB_INPUT_TEXT NO inserta nada (verificado en el cuadro de respuesta de comentarios),
#    usar base64: entra perfecto, emoji incluido.
B64=$(printf '%s' "名言" | base64 -w0)
adb -s $D shell am broadcast -a ADB_INPUT_B64 --es msg "$B64"
adb -s $D shell am broadcast -a ADB_CLEAR_TEXT          # limpiar el campo
# 3. REGRESAR el teclado de Arturo (si no, se queda sin teclado usable)
adb -s $D shell ime set com.samsung.android.honeyboard/.service.HoneyBoardService
```

**Instalación (costó, queda documentada):** el APK original tiene `targetSdk` viejo, así que
Android 16 lo rechaza. Se instala con el flag oficial:

```bash
adb -s $D install -r --bypass-low-target-sdk-block ADBKeyboard.apk
```

…pero **Play Protect lo bloquea igual** («Unsafe app blocked»). Hay que desactivar temporalmente la
verificación y **volver a activarla al terminar**:

```bash
adb -s $D shell settings put global verifier_verify_adb_installs 0
adb -s $D shell settings put global package_verifier_enable 0
#   ... instalar ...
adb -s $D shell settings put global verifier_verify_adb_installs 1
adb -s $D shell settings put global package_verifier_enable 1
```

**Regla**: el helper se activa **solo mientras se escribe** y se devuelve el teclado de Samsung
al terminar; igual con la verificación de instalaciones. Son cambios en el dispositivo de Arturo:
se restauran siempre, y no se instala nada más sin su OK.

## Inbox, Activity y Comments (verificado 2026-12-06)

Con el teléfono conectado, la **app de TikTok sí expone nodos de texto a `uiautomator`** —a
diferencia de Creator Search Insights—, así que aquí se navega leyendo los nodos y tocando por
`bounds`, sin OCR. Referencia: pantalla **720×1600**.

1. **Inbox** — barra inferior, pestaña **Inbox** `(516,1476)`. (La de **Profile** está en
   `(650,1476)` y ahí se lee el `@handle` de la cuenta abierta.) La lista trae la fila de stories,
   «Chat with contacts», **Activity & new followers** `[158,769][479,805]`,
   **Message requests** `[157,905][398,942]`, **System notifications** y los chats.
2. **Activity** — toque en la **fila** `Activity & new followers`. **Ojo**: hay un nodo con
   `content-desc="Activity"` arriba (`[385,97][431,127]`) que **no** es la fila — abre
   «Choose who can see when you're active». Buscar el texto `new followers`, no `Activity` a secas.
   Dentro: pestañas **Activity** `[168,88][281,129]` y **New followers** `[341,88][551,129]`.
3. **Menú desplegable de Activity ▾** — el triangulito junto al título, toque en `(300,108)`.
   Opciones: **Activity** (por defecto), **Likes and saves**, **Comments**, **Mentions**; la que
   tiene actividad sin ver lleva punto rojo. Ya abierto, los renglones quedan en
   `Activity [83,196][186,232]` · `Likes and saves [83,286][292,322]` · `Comments [83,376][228,412]` ·
   `Mentions [83,466][207,502]`. `BACK` (`input keyevent 4`) cierra el menú.
4. **Comments** — menú ▾ → **Comments**: autor, texto o sticker, tiempo y botones Like/Reply, con la
   miniatura del post a la derecha. **No tocar Like/Reply** salvo que Arturo lo pida.
5. **Message requests** — la fila del Inbox: mensajes de cuentas que no sigues.

Pitfalls: las coordenadas se mueven, confirmar con un `uiautomator dump` fresco antes de tocar; leer
los nodos (`tr '<' '\n' | grep -oE 'text="[^"]*"'`) es más fiable que el OCR; «Save login» sigue sin
tocarse (si aparece, cerrar con «Not now»).

## Responder comentarios (verificado 2026-12-06)

Ruta: **Inbox → Activity & new followers → menú ▾ → Comments**. Cada comentario trae **Like** y
**Reply**; el botón clickeable de Reply es un `Button` con `content-desc="@<id>"` a la derecha del
comentario (no el `text="Reply"` visible, que no es el que responde).

1. Tocar ese botón → se abre el cuadro con el chip **«Replying to \<usuario\>»**.
2. Tocar **dentro del campo** (≈`(403,760)`) y escribir con el **teclado helper**, activado **antes**:
   ```bash
   adb -s $D shell ime set com.android.adbkeyboard/.AdbIME
   B64=$(printf '%s' "ありがとうございます😊" | base64 -w0)
   adb -s $D shell am broadcast -a ADB_INPUT_B64 --es msg "$B64"
   ```
   **`ADB_INPUT_TEXT` no inserta nada en este campo** (probado: el campo se queda con el placeholder);
   con **`ADB_INPUT_B64`** entra perfecto, emoji incluido. Leer el `EditText` para confirmar el texto
   **antes** de enviar.
3. Enviar: botón `Button` con `content-desc="@2131823538"`, `[599,852][697,912]` → toque en `(648,882)`.
4. Regresar el teclado de Samsung (`com.samsung.android.honeyboard/.service.HoneyBoardService`).

Pitfalls: cambiar el IME **después** de abrir el cuadro lo cierra y se pierde lo escrito (el helper se
activa antes, con el campo aún sin abrir); al responder en lote con un `while read`, el script interior
se come el stdin del bucle — pasarle `< /dev/null`; las coordenadas del campo y del botón solo valen con
el teclado abierto, confirmar con un dump fresco.

**Ojo con la verificación (corregido 2026-12-08): la lista `Activity > Comments` NO marca las
respuestas.** El 2026-12-06 se respondieron 6 comentarios y dos días después esa lista los seguía
mostrando como si nada; el indicador «View reply» que se vio aquel día no persiste. La respuesta de la
cuenta solo se ve **en el hilo del post**: se abre el post (tocando el texto del comentario en la lista)
y el panel muestra la respuesta indentada bajo el comentario. Antes de proponer respuestas, ábrelas ahí:
decir «no tiene respuesta» por lo que muestra la lista es un error ya cometido.

El 2026-12-06 se respondieron así los **6 comentarios pendientes** de @hamaca.azul, con textos amables
aprobados por Arturo (japonés, con su traducción al español).

**Dónde queda el registro.** El *cómo* vive en esta página; el *estado* (qué comentarios se revisaron y con
qué texto se respondió cada uno) se anota en la **bitácora** (`log.md`) el día que se revisan. La revisión de
comentarios de **@hamaca.azul** es tarea diaria en ttchop3:
`channels/myBVTyPzu5Z5Rg0OKyOg/tasks/review-comments`, momento **mañana**. El 2026-12-08 quedaron respondidos
los 4 pendientes de esa cuenta (Shoroz jutt, maachin, Asam Alrshed y カズ), todos verificados en el hilo del post.

## Cambiar de cuenta (Switch account) — verificado 2026-12-09

El teléfono trae **dos cuentas de TikTok con sesión abierta**: **`hamaca.azul`** y **`hamaca.shop`**
(**Totocha NO tiene sesión aquí**). Se cambia sin salir de la app:

1. Ir a la pestaña **Profile** (barra inferior, `(650,1476)`).
2. Tocar el **nombre de la cuenta** en la barra superior (centro, ≈`(360,124)` — el nombre que
   aparece arriba del perfil; p. ej. `人生の知恵` cuando la activa es `hamaca.azul`). **Eso** abre el
   bottom sheet **«Switch account»**. **No está en el menú ☰**: ese trae Wallet, Creator Search
   Insights, Settings… pero **ningún** selector de cuenta.
3. El sheet lista cada cuenta por su **@handle**; la **activa lleva una palomita** (`Checkmark`) y un
   renglón puede traer un número = notificaciones sin ver. Cerrar con la **X** (`Close`) para no
   cambiar nada. Renglones medidos el 2026-12-09: `hamaca.azul [0,1090][720,1225]` ·
   `hamaca.shop [0,1225][720,1360]` · **Add account** abajo.
4. **Cambiar** = tocar el renglón de la cuenta destino (centro ≈ `(360,1292)` para el segundo
   renglón). La app **recarga sola** (pasa por `SplashActivity`) y aterriza en el feed/perfil de esa
   cuenta; confirmar con `uiautomator`/captura cuál quedó activa (el `@handle` se lee en **Profile**).

Notas:

- El sheet es un `Bottom sheet` y **sí expone nodos a `uiautomator`** (`text="Switch account"`,
  `content-desc="hamaca.azul"`, `content-desc="hamaca.shop"`, `Checkmark`, `Close`, `Add account`),
  así que la lista de cuentas se lee sin OCR.
- Las **coordenadas de los renglones dependen del número de cuentas**: medirlas con un `dump` fresco
  antes de tocar (no reutilizar las de aquí a ciegas).
- **Dejar constancia de en qué cuenta queda la sesión** al terminar: el 2026-12-09 quedó en
  `hamaca.shop`. Arturo la quiere donde la necesite; no cambiarla sin motivo.

## Enlaces de la documentación oficial

- `https://support.tiktok.com/en/using-tiktok/creator-tools/creator-search-insights`
- `https://www.tiktok.com/creator-academy/article/finding-creator-search-insights`
  (incluye la ruta por TikTok Studio y la lista de países)

## Pitfalls al responder en lote (medidos 2026-12-09, @hamaca.azul)

- **El nombre del autor debe ser EXACTO.** El emparejado es por el texto de la fila: si el nombre real difiere
  del que crees, el comentario se salta. Casos reales: `🌸くるリコシェ🍒` NO es «ぷるるコシェ»; `ちえぴ` NO
  es «ちえび»; `user699872929371` aparece sin «博美». Antes de responder, **dump y copia el nombre tal cual**
  (emoji incluidos); no lo escribas de memoria.
- **Fila al borde inferior ⇒ `NOBTN`.** El botón Reply está DEBAJO de la fila; si la fila queda pegada al borde
  inferior, el botón está fuera de pantalla y `reply_one.sh` devuelve `NOBTN`. Antes de responder, asegura que
  la fila esté bien dentro de la pantalla (si su `y` > ~1150, subirla un poco).
- **La lista cambia entre pasadas.** Un comentario puede aparecer y desaparecer (p. ej. `つぶあん`): no
  concluyas «no está» con una sola lectura; **relee la lista completa** (recorrido de arriba abajo) antes de
  cerrar el lote.
- **Recorrido robusto:** subir al inicio y bajar en pasos pequeños, verificando por `dump`. Un `NO ENCONTRADO`
  casi siempre es nombre mal escrito o fila fuera de sitio, no «TikTok no deja».
- **No todo lo que sale en Comments es un comentario:** hay avisos de actividad («X commented on your post.
  You now have N comments.») que no se responden.
- **Al terminar, verifica leyendo el botón de cada fila** («View reply» = respondido), no el log del script.
  La asociación fila↔botón falla en los bordes de pantalla: confirma con captura cuando dudes.
- **Ritmo humano:** pausas aleatorias entre respuestas (≈30-110 s, y una larga cada ~8) y el IME helper se
  cambia una sola vez por lote; al final se devuelve el teclado de Samsung. Evita ráfagas que parezcan bot.

## Relacionado

- [[hardware-celular-android]] — la ficha del teléfono (modelo y cómo se alcanza).
- [[nicho-cabello-tiktok]] y [[nicho-totocha]] — los research ya extraídos con esta herramienta.
