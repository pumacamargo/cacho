---
title: Limpiar la Chromecast con Google TV (CleanYourTV)
created: 2026-11-21
updated: 2026-11-21
type: runbook
tags: [runbook, infra, tailscale]
status: active
confidence: high
related: [hardware-celular-android, acceso-nas-polaris]
---

# Limpiar la Chromecast con Google TV (CleanYourTV)

Proyecto: [Gathin23/cleanyourtv](https://github.com/Gathin23/cleanyourtv). **No desinstala nada**: desactiva paquetes con `pm disable-user` (el mismo interruptor que Ajustes → Aplicaciones → Desactivar) y **escribe un registro antes de tocar nada**, para poder devolver todo a su estado anterior.

## El dispositivo de Arturo

| Dato | Valor |
| --- | --- |
| Modelo | **Chromecast con Google TV 4K** (nombre en clave `sabrina`) |
| Android | 14 (SDK 34) |
| Build | `UTTC.250917.004` (14193937) |
| IP | `192.168.0.14` por Wi-Fi (al pasar de cable a Wi-Fi **cambió de IP**: antes `.6`) |
| MAC Wi-Fi | `DC:E5:5B:49:8F:1E` (la que hay que reservar en el router) |
| Paquetes instalados | 133 |
| Otros equipos Cast en la red | `Living room display` = **Nest Hub** (`192.168.0.8`) — no le aplica este proyecto; y un grupo “Home group” |

## Cómo se obtuvo el acceso (depuración inalámbrica)

**“USB debugging” NO abre el puerto de red.** Con solo eso, `5555` y `4321` siguen cerrados y el barrido de la red no encuentra nada. Lo que funciona en este modelo:

1. En la TV: Opciones de desarrollador → **Depuración inalámbrica** → activarla.
2. Entrar a **“Emparejar dispositivo con código”**: aparece un **código de 6 dígitos** y una **IP con puerto** (el puerto de emparejar). El código **caduca en minutos**: hay que usarlo al instante.
3. Desde el equipo de trabajo:

```bash
adb pair 192.168.0.14:<puerto-de-emparejar> <codigo>
adb connect 192.168.0.14:<puerto-de-conexion>     # el de la pantalla principal, distinto del anterior
```

- Si el emparejamiento falla con *protocol fault*, casi siempre es **código caducado** o **puerto equivocado**: el puerto del diálogo de emparejar no es el de la pantalla principal.
- Los puertos son aleatorios y **cambian** al reiniciar o al reactivar la depuración. Hay que volver a leerlos. Para no depender de recordarlos: `adb mdns services` lista los puertos vigentes.
- **REGLA (el código de emparejamiento lo teclea Arturo, nunca el agente).** El 2026-10-26 el agente pidió el código por chat y lo ejecutó él mismo (`adb pair 192.168.0.14:39307 616117`, y otro intento con `449391`): **fue un error**. El código es un secreto de autorización y no debe pasar por el chat (queda escrito en el historial) ni usarlo el agente, ni aunque el usuario lo mande. El camino correcto: se le deja en su PC el script `C:\Users\puma_\Emparejar-tele.bat` (`emparejar_tele.ps1`, que escanea los puertos abiertos, pide el código con `Read-Host` —fuera del chat—, empareja y conecta) y él hace ese paso; el agente sigue con todo lo demás.
- Y ojo con otro error del mismo día: **comprobar el serial antes de instalar**. El `adb devices` del Pi puede traer colgado el **celular** de Arturo (Samsung `SC-53F`, serial `RFGL42NBSHB`); instalar sin mirar pone el APK en el teléfono. Usar siempre `adb -s <serial-de-la-tele>`, y la tele se reconoce por su MAC Wi-Fi `DC:E5:5B:49:8F:1E` (IP actual `192.168.0.6`).
- El equipo de trabajo elegido fue el **Raspberry Pi** (`192.168.0.15`), que ya está en la red y tiene `adb`: así no se instala nada en la PC.

## Entorno de trabajo (en el Pi)

```bash
cd /root && git clone https://github.com/Gathin23/cleanyourtv.git
cd cleanyourtv && python3 -m venv tools/venv
tools/venv/bin/pip install -r tools/requirements.txt      # adb-shell, rsa, cryptography

export TV_ADB_BINARY=/usr/bin/adb      # usa el adb ya emparejado
export TV_HOST=192.168.0.14:<puerto-de-conexion>
tools/venv/bin/python -I tools/tv.py --probe
```

`TV_ADB_BINARY` + `TV_HOST` hacen que todas las herramientas usen la conexión inalámbrica ya emparejada, sin abrir el 5555 (ver `tools/native-adb.md` del repo).

## Respaldo y regreso

- **Respaldo (no cambia nada):** `tools/venv/bin/python -I tools/recovery.py --save <lista>` → escribe el registro en `~/.cleanyourtv/`, un archivo por TV y lista, **nombrado con la dirección** con la que se alcanzó la TV.
- **Regreso:** `TV_HOST=<ip> tools/restore.sh <la misma lista> com.google.android.apps.tv.launcherx` (en Google TV va el lanzador de fábrica como argumento).
- **Registros de esta TV (2026-11-21)**, copia también en `/root/.config/cleanyourtv/` del VPS:
  - `recovery-192.168.0.14-215a911f.json` — lista que **conserva el casting** (14 paquetes)
  - `recovery-192.168.0.14-7cd89ce7.json` — lista **completa** (17 paquetes)
  - En ambos, todos los paquetes estaban `enabled` y el Home era `com.google.android.apps.tv.launcherx/.home.HomeActivity`.
- **Clave:** el registro se identifica por la **dirección**. Si la TV cambia de IP, el regreso no encuentra el registro y cae al modo burdo (reactiva toda la lista). Conviene **fijarle IP** antes de aplicar nada.

## Las dos listas disponibles para este modelo

- `examples/google-chromecast-gtv-4k/debloat-keep-cast.txt` — **conserva el casting del teléfono y el Home original**, sin lanzador nuevo. Quita telemetría, publicidad, Privacy Sandbox, feedback, Google TV/Play Movies, impresión y TalkBack.
- `examples/google-chromecast-gtv-4k/debloat.txt` — la completa: añade `dreamx`, `backdrop` y `tungsten.setupwraith`, y es la que **exige el lanzador propio**.

## Estado aplicado (2026-11-21): lista completa + lanzador propio

Se aplicó la **lista completa** y se instaló el **lanzador propio como Home por defecto**, por decisión de Arturo.

- Home por defecto: **`com.gathin.tvhome/.MainActivity`**; el de fábrica (`com.google.android.apps.tv.launcherx`) quedó **desactivado**.
- 17 paquetes desactivados (los 12 de la lista que conserva casting + `dreamx`, `backdrop`, `setupwraith` + 2 que ya venían desactivados de fábrica: `cast2class`, `tvrecommendations`).
- **Hora corregida**: la TV estaba en `America/Vancouver` (7 horas atrasada). Se puso en **`Asia/Tokyo`** con `cmd alarm set-timezone Asia/Tokyo` y `settings put global auto_time 1` + `auto_time_zone 1`.

### Compilar el lanzador: **en el VPS, no en el Pi**

`aapt2` de las build-tools de Android **solo se distribuye para x86-64**; en ARM (Pi) el build muere con *“Aapt2Daemon: Daemon startup failed”*. La compilación se hace en el **VPS** (x86-64) y el APK se pasa al Pi, que sí puede instalarlo por adb.

```bash
# en el VPS
apt-get install -y openjdk-17-jdk-headless unzip
# command line tools + sdkmanager "platforms;android-34" "build-tools;34.0.0"
git clone --depth 1 https://github.com/Gathin23/cleanyourtv.git
cd cleanyourtv/launcher && echo "sdk.dir=/root/android-sdk" > local.properties
JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64 ANDROID_HOME=/root/android-sdk \
  ./gradlew assembleRelease --console=plain --max-workers=2 -Dorg.gradle.jvmargs=-Xmx1536m
# APK: launcher/app/build/outputs/apk/release/app-release.apk (575 KB)
```

Con el APK en el Pi, el traspaso del Home es el script del repo (con `SKIP_BUILD=1` para que no intente recompilar en ARM):

```bash
cd /root/cleanyourtv/launcher
TV_HOST=192.168.0.14:<puerto> TV_ADB_BINARY=/usr/bin/adb SKIP_BUILD=1 bash build-and-install.sh
```

### Trampa encontrada: `setupwraith` también reclama el Home

Con **solo** la lista que conserva casting, el traspaso **falla y se revierte solo**: el script arranca el lanzador nuevo (`Status: ok`), desactiva el de fábrica, pero entonces el Home resuelve a **`com.google.android.tungsten.setupwraith/.RecoveryActivity`** (el asistente de configuración), y el script lo detecta y devuelve el Home al de fábrica. **Hay que aplicar la lista completa primero** (que desactiva `setupwraith`) y después correr el traspaso.

### Intercambios aceptados

- **El casting desde el teléfono se rompe tras reiniciar la TV**: el receptor de Cast lee sus credenciales de fábrica de un proveedor dentro de `setupwraith`; sin él, el teléfono responde *“Untrusted device… couldn't be verified”* (**confirmado en esta TV**, 2026-11-21). **Se repone con el parche de memoria de abajo**, que da las dos cosas hasta el próximo arranque.
- **Encender `setupwraith` roba el Home aunque el lanzador esté declarado predeterminado**: medido en esta TV — con `com.gathin.tvhome` ya fijado con `set-home-activity`, al reactivar el asistente el Home resolvió a `…setupwraith/.RecoveryActivity`. Por eso el parche **termina volviendo a fijar** `set-home-activity com.gathin.tvhome/.MainActivity`. En la ventana de ~1 minuto **no** volvió a activar `launcherx` (que el repo avisa que puede hacer).
- **Antes de desactivar `setupwraith` hay que verificar quién creó la red Wi-Fi**: `adb shell "dumpsys wifi | grep -o 'cname=[^ ]*'"`. Si dice `com.google.android.tungsten.setupwraith`, desactivarlo **borra esa red** y la TV se queda sin Wi-Fi ni adb. En esta TV dice `android.uid.system:1000` → seguro.
- **El salvapantallas ambiente** (fotos + tarjeta de Spotify) viene de `dreamx` y `backdrop`, que la lista completa desactiva. **Arturo pidió recuperarlo**: se reactivaron ambos (`pm enable`) y quedó verificado que la TV apunta al ambiente de Google (`screensaver_enabled=1`, `screensaver_components=com.google.android.apps.tv.dreamx/.service.Backdrop`, `sleep_timeout=1800000`). No se puede forzar a mano — Android reserva `BIND_DREAM_SERVICE` al sistema — así que aparece cuando la TV queda inactiva (30 min) o al apagarse la pantalla. **Consecuencia**: `check.py` ahora reporta esos dos paquetes como *drift* contra la lista completa; es intencional.

### Reponer el casting tras un reinicio (parche de memoria)
La depuración inalámbrica **se apaga sola** en cada reinicio y **el puerto cambia**, así que primero hay que reconectar:

1. En la TV: Opciones de desarrollador → **Depuración inalámbrica** → activar (no hay que emparejar de nuevo).
2. Encontrar el puerto. **`adb mdns services` puede volver vacío aunque la depuración esté encendida** (pasó aquí, 2026-11-21): el camino que funciona es escanear —
   ```bash
   nmap -Pn -p 30000-50000 --open 192.168.0.14      # salen 4 puertos; el de adb es el que da "device"
   for p in <puertos>; do adb connect 192.168.0.14:$p; done
   adb devices        # el que diga "device product:sabrina_prod_stable" es el bueno
   ```
   Ojo: `adb devices` deja los puertos fallidos como `offline` **primero en la lista**; hay que elegir el que dice `device`, no el primero.
3. Correr el parche (deja el asistente apagado y el Home en el lanzador nuevo):
   ```bash
   TV_HOST=192.168.0.14:<puerto> bash /root/cleanyourtv/tools/reponer-cast.sh
   ```
   Hace: enciende `setupwraith` → espera `ClientAuthSigner` en el logcat → lo apaga → **vuelve a fijar** `set-home-activity com.gathin.tvhome/.MainActivity` → muestra el Home resultante.

Verificado el 2026-11-21: el teléfono volvió a mandar a la TV sin problema. **Dura hasta el próximo reinicio de la TV.**

### Verificación del resultado

```bash
adb -s $TV_HOST shell "cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.HOME"
# -> com.gathin.tvhome/.MainActivity
adb -s $TV_HOST shell "input keyevent KEYCODE_HOME"     # simula el botón Inicio del control
adb -s $TV_HOST shell "dumpsys window | grep mCurrentFocus"
# -> mCurrentFocus=Window{... com.gathin.tvhome/com.gathin.tvhome.MainActivity}
```

## Límites

- El lanzador nuevo **se queda**; se quita a mano desde Ajustes → Aplicaciones (o revirtiendo la lista).
- Una **actualización de firmware** revierte el debloat; se vuelve a aplicar con `check.py --fix`. Ojo: tras una actualización puede volver el lanzador de fábrica como Home.
- Riesgo real: desactivar algo de lo que la TV dependa. Por eso se aplica con el registro ya escrito y el script de regreso a mano. Si la TV no arrancara lo suficiente, el último recurso es un restablecimiento de fábrica desde el menú de recuperación.
- Al terminar, apagar la depuración inalámbrica y revocar las autorizaciones.

## La pantalla de inicio actual (2026-12-20): SimpleTVLauncher + calendario

El launcher compilado (`com.gathin.tvhome`) fue el **primer** intento; lo que quedó puesto y funcionando el
2026-12-20 es otro, con lo que Arturo pidió al prender la tele: **reloj, clima, calendario con sus eventos y una
fila con las apps**.

- **Qué es**: `tld.my.simpletv` (**SimpleTVLauncher 1.3.1**, APK de 6,5 MB, repo `fardroid/AndroidTV_Simple_Launcher`).
  Se eligió entre varios por traer justo eso y declarar `HOME` + servicio de accesibilidad. Se instala y se pone de
  Home con `tools/tv/instalar_launcher.ps1` (comprueba el **serial** antes de tocar nada).
- **Mando**: ← → cambia de día en el calendario, ↑ abre la vista del mes.
- **Calendario**: se le pasa con
  `adb shell am start -n tld.my.simpletv/.MainActivity --esa calendars "<direccion iCal>"` (el método que documenta
  el propio repo). **La dirección la teclea Arturo** con `tools/tv/Poner-calendario.bat`; nunca pasa por el chat.
- **Lección que costó una tarde** — *pública* vs *secreta*: con la **pública** Google **oculta los títulos** y los
  eventos con invitados salen como **"Busy"**; con la **secreta** salen los nombres completos. La pública sí sirve
  para **diagnosticar** (comprobar desde el VPS que el calendario tiene eventos, sin tocar la llave del usuario:
  `https://calendar.google.com/calendar/ical/<cid-urlencoded>/public/basic.ics`; la privada de un calendario ajeno
  da 404).
- **Clima**: sale de **Open-Meteo** con la **ubicación del dispositivo** — no se configura a mano. Verificado el
  2026-12-20 comparando con la red de la casa: la tele marcaba 7° / sensación 5° / viento 2 km/h y Open-Meteo daba
  6,2° / 4,6° / 2,5 km/h para **Osaka** (Tokio daba 1° y Kobe 10,5 km/h de viento: descartadas).
- **Si la pantalla sale negra** en una captura, no es un fallo: la tele está **en reposo**. Se despierta con
  `adb shell input keyevent 224` antes de capturar.
- **Volver atrás**: `cmd package set-home-activity com.gathin.tvhome/.MainActivity` (o el Home de fábrica).
- **Pendiente de su idea original**: el **checklist** de pendientes.
- Los scripts de todo esto quedan en **`tools/tv/`** (emparejar, poner calendario, ver/capturar, estado, limpiar).
