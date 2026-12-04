# ttchop3 — Plan de desarrollo (v1)

Herramienta para crear contenido para redes sociales (TikTok, YouTube, Instagram).
**Primera etapa: solo TikTok Shop.**

Al inicio, ttchop3 es la **base de datos de los videos**: donde se guardan y organizan,
con sus variables, más una **webapp simple** con un dashboard de resultados y de los
videos hechos.

Estado al escribir esto (2026-12-04): repo creado y vacío, `.env` con las claves del
proyecto Firebase `ttchop3`, sitio `https://ttchop3.web.app` listo, sin nada desplegado.

---

## 1. Qué resuelve (el problema)

Hoy los videos viven **repartidos**: los archivos en el NAS (`Tiktok/hamaca/edits/`),
los datos de ventas en Kalodata, los productos en planillas, el estado de cada video en
la cabeza de quien lo hizo. No hay **un solo lugar** donde ver "qué videos existen, en
qué van, cómo les fue".

ttchop3 es ese lugar: **una ficha por video** con todas sus variables, y un dashboard
que las resume.

## 2. Alcance de la primera etapa

**Entra:**
- La base de datos de videos con sus variables (§3)
- Un dashboard simple: lista de videos, filtros y un resumen de resultados
- Login (para que no quede abierto al mundo)

**No entra (por ahora):**
- Publicar automáticamente en TikTok/YouTube/Instagram
- Generar o editar video dentro de la app
- Integración automática con Kalodata (los resultados se cargan a mano o por importación)
- Multiusuario con roles

## 3. Los datos: la jerarquía ⭐

Esta es **la decisión más importante del proyecto** ✓. Definida por Arturo el 2026-12-04:

```
usuario                                  (varios, como los ttchops anteriores)
 └── canal                               (plataforma: tiktok | instagram | youtube)
      ├── cuentas de referencia          (URL + tags[])
      │     └── sirven para revisarlas después y sacar más videos o más detalle
      └── videos creados                 (los que produce ese canal)
```

**Usuario** — cada quien tiene su espacio, con sus canales adentro.

**Canal** — un canal del usuario, y se especifica **en qué plataforma vive** (TikTok,
Instagram o YouTube). Ahí es donde se crean y se guardan los videos.

**Cuenta de referencia** — dentro de un canal, una cuenta ajena que interesa seguir.
Por ahora es **una variable con la URL** del canal o de la cuenta concreta; sirve para
**revisarla en el futuro** y sacar de ahí más videos o más detalle.

**Tags en las cuentas de referencia** — para agruparlas. Esto habilita el filtro que
Arturo describió: *"busca videos dentro de las cuentas de referencia de tal canal que
tengan tal tag"*. Es decir: las referencias se pueden consultar **por canal** y
**por tag**, y más adelante esa consulta puede alimentar la búsqueda de videos.

### Variables de la ficha de video

Propuesta basada en cómo trabaja hoy el pipeline ttchop:

| Grupo | Variables |
|---|---|
| **Identificación** | `id`, título, fecha de creación, fecha de publicación |
| **Dónde vive** | usuario, canal, plataforma (heredados del canal) |
| **Producto** | nombre, SKU, tienda, enlace de afiliado |
| **Formato** | video / carrusel |
| **Idioma** | español / japonés |
| **Estado** | idea → guion → grabado → editado → aprobado → publicado |
| **Archivos** | rutas en el NAS y/o URLs de Firebase Storage |
| **Publicación** | URL del post, ID del post |
| **Resultados** | vistas, likes, comentarios, ventas, GPM, ingresos |
| **Costo** | créditos gastados (kie.ai, TTS, etc.) |
| **Notas** | texto libre |

**A decidir:** si los **resultados** se cargan **a mano** al principio, o si quieres
**importarlos** desde un archivo (export de Kalodata / TikTok Shop). Empezar a mano es
más rápido y no bloquea nada; la importación se puede agregar después.

## 4. Tecnología

La misma base que ttchop2, para reusar lo que ya funciona y no aprender dos cosas:

- **React 19 + Vite** (interfaz y build)
- **Firebase 12**: Firestore (la base de datos), Auth (el login), Hosting (publicar)
- **Español** en la interfaz

Firestore es una base de datos de **documentos**: cada video es un documento con sus
variables. Encaja bien aquí porque las fichas cambian de forma con el tiempo.

## 5. Las fases

Cada fase termina en algo que **se puede ver funcionando**, no en código a medias.

**Fase 0 — Preparación** (tú y yo)
- Crear Firestore y activar Authentication en la consola de Firebase
- Agregar `ttchop3.web.app` a los dominios autorizados
- Enlazar el repo (`.firebaserc`), configurar `firebase.json`, reglas básicas
- **Listo cuando:** un "hola mundo" se despliega en `https://ttchop3.web.app`

**Fase 1 — Esqueleto con login**
- Proyecto React + Vite, pantalla de login, sesión
- **Listo cuando:** entras con tu cuenta y ves una pantalla vacía con tu nombre

**Fase 2 — La base de datos** ⭐
- **Usuarios** y, dentro, **canales** con su plataforma (tiktok / instagram / youtube)
- **Cuentas de referencia** por canal, con su URL y sus **tags**
- La ficha de **video** con las variables de §3, dentro de su canal
- Alta, edición y baja de cada cosa; subir una imagen de portada
- **Listo cuando:** creas tu usuario, un canal de TikTok, metes 3 cuentas de referencia
  con tags, y das de alta 3 videos reales en ese canal

**Fase 3 — El dashboard**
- Lista con filtros (canal, plataforma, estado, formato, fecha, tag) y búsqueda
- Vista de detalle por video; lista de cuentas de referencia filtrable **por canal y por tag**
- **Listo cuando:** encuentras cualquier video en menos de 10 segundos, y puedes ver
  "las cuentas de referencia de tal canal que tengan tal tag" 

**Fase 4 — Resultados**
- Captura de métricas por video y resumen (totales por cuenta y por mes)
- **Listo cuando:** el dashboard responde "¿qué cuenta va mejor este mes?" con datos reales

**Fase 5 — Puentes** (solo si hace falta)
- Importar resultados desde un archivo exportado
- Conectar con el pipeline ttchop para crear fichas automáticamente

## 6. Cómo se trabaja

- **El plan primero, el código después** (esto es este documento)
- Cada fase se divide en **subtareas pequeñas y verificables**; se revisa funcionando antes de seguir
- Todo se **commitea y pushea** a GitHub (`pumacamargo/ttchop3`)
- Los **despliegues** se hacen **solo cuando tú lo pides**, y se avisa qué se va a subir
  (hosting / reglas / functions) antes de hacerlo
- La documentación vive en esta wiki

## 7. Lo que necesito que decidas

1. **Las variables de §3**: ¿faltan o sobran campos? (sobre todo las de **Resultados**)
   - y en la jerarquía: ¿un **canal** es una cuenta tuya en una plataforma (p. ej. `hamaca shop`
     en TikTok), o algo más grande que agrupa varias cuentas?
   - ¿las **cuentas de referencia** pueden ser de una plataforma distinta a la del canal
     (p. ej. referencias de YouTube dentro de un canal de TikTok), o siempre la misma?
2. **Los resultados a mano o importados** (§3)
3. **El login**: ¿solo tu cuenta, o también correo/contraseña para más gente?
4. **El idioma de la interfaz**: español (propuesto) o japonés también
5. **Si partimos de la base del ttchop2** (ya trae login y estructura) o de cero

## 8. Riesgos y cosas a cuidar

- **El repo es público**: nunca subir valores ni datos de clientes; las reglas de
  Firestore son las que cierran la puerta, hay que escribirlas con cuidado
- **Los videos pesan**: los archivos se quedan en el NAS; en Firebase solo metadatos y,
  si acaso, las portadas. No subir los 4K a Storage
- **Los resultados cambian de forma**: TikTok Shop agrega métricas; conviene guardar las
  métricas como un registro por fecha, no como campos fijos, para no rehacer la base
- **No duplicar el trabajo**: lo que ya resuelve Kalodata o el pipeline ttchop no se
  reconstruye aquí
