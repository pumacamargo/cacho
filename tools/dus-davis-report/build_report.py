#!/usr/bin/env python3
"""Build a portable study report; fail closed on coverage or literal citations."""
from pathlib import Path
from collections import Counter
from html import escape as esc
import hashlib
import json
import re

ROOT = Path('/root/dus-davis')
SRC = ROOT / 'transcripts'
A = ROOT / 'analisis'
OUT = ROOT / 'reporte'
TIERS = ['imprescindible', 'muy útil', 'útil', 'opcional']

def load():
    rows = [json.loads(line) for b in 'abcd' for line in (A / f'lote-{b}.jsonl').read_text().splitlines() if line.strip()]
    editorial = json.loads((A / 'editorial.json').read_text())
    return rows, editorial

rows, ed = load()
byfile = {r['file']: r for r in rows}

def file_for(prefix):
    matches = [f for f in byfile if Path(f).name.startswith(prefix)]
    assert len(matches) == 1, (prefix, matches)
    return matches[0]

def ev(prefix, quote):
    return {'file': file_for(prefix), 'quote': quote}

def claim(text, prefix, quote, kind='método del autor'):
    return {'claim': text, 'kind': kind, 'evidence': [ev(prefix, quote)]}

# Global editorial prioritisation, rather than four unrelated batch rankings.
core = ['20250916_', '20251115_', '20260205_', '20251009_', '20250920_', '20251120_',
        '20251013_', '20251204_People', '20260219_', '20251105_', '20251107_Replying',
        '20251211_', '20251021_', '20251218_', '20250910_', '20251103_', '20251116_All', '20260404_']
very = ['20250911_', '20250914_', '20250917_', '20250918_', '20250919_Breaking',
        '20250923_The', '20250924_', '20250927_Master', '20250927_The', '20250930_',
        '20251001_', '20251002_', '20251004_', '20251006_', '20251007_', '20251008_',
        '20251014_', '20251015_', '20251019_', '20251026_tiktok', '20251028_', '20251029_',
        '20251031_', '20251114_', '20251118_', '20251122_', '20251201_', '20251204_Ecom',
        '20251207_', '20251214_', '20251215_', '20251216_', '20251225_', '20251228_Some',
        '20251230_', '20251231_', '20260104_', '20260111_', '20260115_', '20260119_',
        '20260121_Remember', '20260123_', '20260207_', '20260319_One', '20260331_This']
core_files = [file_for(p) for p in core]
very_files = [file_for(p) for p in very]
assert not set(core_files) & set(very_files)
for r in rows:
    r['batch_tier'] = r['tier']
    r['tier'] = 'imprescindible' if r['file'] in core_files else 'muy útil' if r['file'] in very_files else 'opcional' if r['tier'] == 'opcional' else 'útil'
    r['reason'] = re.sub(r'^Juicio editorial:\s*', '', r['reason']).strip()
    r['reason'] = r['reason'][0].upper() + r['reason'][1:]
rows.sort(key=lambda r: (TIERS.index(r['tier']), core_files.index(r['file']) if r['file'] in core_files else very_files.index(r['file']) if r['file'] in very_files else r['file']))

# Correct and deepen synthesis after checking complete source contexts.
topics = {t['id']: t for t in ed['temas']}
p = topics['producto-investigacion']
p['claims'].extend([
    claim('Compara el producto con soluciones que el comprador ya puede conseguir en otra tienda; no basta con una comisión alta.', '20250916_', 'Number two, product comparison.'),
    claim('Favorece una propuesta relativamente nueva y la continuidad anual, aunque admite campañas de temporada para afiliados experimentados.', '20250916_', 'Four, is it evergreen?'),
    claim('Mira la trayectoria de demanda a 180 días y distingue tendencia creciente de oscilaciones que considera saludables; no basta con el viral del día.', '20250916_', "You're going to go and you're going to set it for 180 days"),
    claim('Registra repeticiones y reduce la investigación a uno, dos, tres o cuatro problemas destacados antes de cruzarlos con motivaciones.', '20251115_', 'one, two, three, maybe four max things that are really sticking out'),
])
topics['guion']['caution'] = 'La lista completa sí aparece en el archivo del 20 de noviembre de 2025 y se reproduce abajo con cita; en otros textos solo remite a una imagen. Es una taxonomía del autor, no una ley exhaustiva del comprador. Las historias y la voz deben ser propias y veraces.'
g = topics['guion']
g['claims'].extend([
    claim('Enumera ocho motivos: supervivencia/disfrute/extensión de vida; comida/bebida; alivio del miedo/dolor/peligro; compañía sexual; comodidad; superioridad/ganar/estatus; protección de seres queridos; aprobación social.', '20251120_', "Number one, survival, enjoyment of life, life extension. Number two, enjoyment of food and beverages. Number three, freedom from fear, pain, and danger. Number four, sexual companionship. Number five, comfortable living conditions. Number six, to be superior, winning, keeping up with the Joneses. Number seven, care and protection of loved ones. And number eight, social approval."),
    claim('En el ciclo S e I separa estadísticas de atención y tres ingredientes de conversión: deseo, influencia y problema específico que el producto resuelve.', '20260219_', 'Video needs specific pains and problems that your target audience is facing, that your product solves for.'),
    claim('Concreta el problema: no solo “poca energía”, sino llegar del trabajo sin fuerzas para jugar con los hijos. Es un ejemplo de redacción, no prueba de eficacia de un suplemento.', '20260219_', "That feeling of being so drained after work that you can't buy the energy to run around and play with your kids so you have to tell them no.", 'ejemplo hipotético'),
])
g['application'] = 'Aplicación editorial propia: problema reconocible → promesa/curiosidad → demostración del uso → respuesta a una objeción → valor verificable → siguiente paso. No es una fórmula textual del autor, sino mi síntesis práctica. Escríbela en tres columnas: voz, imagen y texto. Elige un motivo principal; no fuerces miedo, estatus ni culpa para vender.'
topics['prueba-credibilidad']['claims'][0]['claim'] = 'Menciona la experiencia profesional auténtica como una posible fuente de autoridad; no aporta una comprobación independiente de credenciales.'
topics['prueba-credibilidad']['claims'][2]['claim'] = 'En un desglose atribuye la eliminación de objeciones a añadir una demostración; es su interpretación del caso, no un experimento controlado.'
topics['prueba-credibilidad']['claims'].append(claim('En el ejemplo de una manta sin voz, conecta la puesta en escena con el beneficio sensorial de comodidad.', '20260319_One', "all highlight the selling point of the product that is super comfortable, like it's a cloud."))
topics['ganchos']['claims'].extend([
    claim('Resume el control de atención en NCR: novedad, claridad y relevancia. El comprador debe entender por qué le concierne.', '20251204_People', 'Remember NCR'),
    claim('Busca curiosidad a lo largo del vídeo, no únicamente en sus primeros segundos.', '20260329_', 'Your entire video from start to finish should be you opening and closing these curiosity loops.'),
])
# The precise NCR phrase may have ASR punctuation: select a literal phrase verified below.
sncr = (SRC / file_for('20251204_People')).read_text()
topics['ganchos']['claims'][-2]['evidence'] = [ev('20251204_People', 'it needs to be new, surprising or different.'), ev('20251204_People', 'The topic needs to be clear.'), ev('20251204_People', 'Relevance.')]
p['claims'][-3]['evidence'].append(ev('20250916_', 'You want to get on products that are relatively new, solve new problems'))

d = topics['datos-herramientas']
d['claims'][4]['claim'] = 'Propone cinco segundos de tiempo medio y 1 % de finalización como referencias: son umbrales del autor, no estadísticas auditadas de su cuenta ni estándares universales.'
d['claims'][4]['kind'] = 'método del autor'
d['claims'][5]['claim'] = 'Para investigar y organizar menciona documentos/Notion y Reddit; limita el uso de «chatGBT» para guiones y opina sobre «GVMax». Los nombres se conservan según el ASR.'
d['caution'] = 'Los umbrales son heurísticas, no pruebas de diagnóstico causal. Las capturas y gráficos referidos no están en los TXT. No se verificó la interfaz, publicidad ni analítica disponible en Japón; no se infiere distribución pagada por likes bajos. «chatGBT», «GVMax», «cattle data» y «Caledata» son grafías ASR, no nombres corregidos ni enlaces validados.'
d['claims'].extend([
    claim('Buen inicio con abandono posterior: conservaría el gancho y localizaría la frase o acción donde cae la audiencia.', '20251218_', 'what I said there and what happened right there'),
    claim('Finalización y venta con inicio débil: mantendría el cuerpo y probaría otro gancho.', '20251218_', 'I would take the same exact video and I would remake it and I would plug in a better hook.'),
    claim('Atención sin ventas: investigaría motivación, problemas concretos y público; es una hipótesis del autor, no exclusión de precio, oferta o atribución.', '20251218_', "You didn't position the video well enough to give somebody a buy."),
    claim('Pocas vistas con una compra: haría tres a cinco versiones adicionales. Una compra aislada justifica explorar, no declarar un ganador estadístico.', '20251021_', 'three to five iterations of the same exact video here'),
    claim('En selección insiste en una herramienta comercial que el ASR escribe «cattle data» y propone pagar una suscripción. Se documenta su recomendación, no se compra ni se usa ese servicio para elaborar este reporte.', '20250916_', 'you need to have cattle data.'),
])
d['application'] = 'Aplicación editorial propia: tabla por versión con producto, problema, promesa, gancho, prueba, CTA, fecha, duración, vistas, clics si están disponibles, pedidos, comisión, devoluciones y tiempo de producción. Separar tasas de sus denominadores y ventanas. Comparar piezas de duración y contexto similares. Cambiar una variable, registrar hipótesis antes de mirar resultados y revisar en franjas fijas. No se afirma que la analítica japonesa exponga todos estos campos.'
o = topics['operacion-marcas']
o['claims'].extend([
    claim('Para negociar comisión propone generar ventas, idealmente destacar entre los afiliados y después contactar a la marca; advierte que exige negociación y comunicación.', '20260206_', 'Number one, you were going to communicate with brands.'),
    claim('Su idea de multicuentas admite una o dos adicionales, pero aclara que no es para todos y resulta más difícil de lo que acaba de describir.', '20260206_', 'This is a lot harder than I just made it sound.'),
    claim('Describe enlaces de socios para aumentar comisiones; el ASR dice «TechLinks» y menciona agencias/apps. No acredita disponibilidad, condiciones ni elegibilidad en Japón.', '20260206_', 'through these links, you can get higher commissions.'),
])
o['application'] = 'Aplicación editorial propia: una cuenta sostenible antes de repartir el esfuerzo. Para marcas, llevar ventas atribuibles y ejemplos propios a una conversación concreta sobre comisión, stock, condiciones de muestras, permisos de anuncio y duración de uso. Esta lista de negociación es mía: el corpus no ofrece un contrato ni un protocolo completo de relación con marcas.'
o['caution'] = 'No hay porcentajes de respuesta o aceptación verificados: sus «50-50» son afirmaciones, no probabilidades medidas. Las apps/enlaces de socios, duplicación de piezas y multicuentas requieren verificar condiciones locales antes de usarlos. No se contrata ningún servicio.'
for e in ed['evaluation']:
    if e['title'] == 'Las quejas sobre el algoritmo':
        e['title'] = 'Lo que cree saber del algoritmo'
        e['reason'] = 'Asegura que la plataforma no distingue comentarios propios y ajenos, pero el corpus no proporciona una prueba técnica. Es una creencia operativa para justificar una táctica, no conocimiento verificado del sistema.'
    if e['title'] == 'Multicuentas y borrado de comentarios':
        e['reason'] = 'Describe cuentas encubiertas y borrado de objeciones para influir en la compra. Mi rechazo es ético y de credibilidad; la política y sanción exactas en Japón no se verifican aquí. No se deben confundir cuentas de negocio legítimas con simulación de compradores.'
ed['evaluation'].insert(0, {
    'title': 'Investigar → demostrar → diagnosticar → iterar',
    'verdict': 'El núcleo más sólido como proceso, no como promesa de ingresos',
    'reason': 'Vincula observación del comprador con una hipótesis creativa y una siguiente decisión. Es auditable y se puede probar con trabajo propio; sus cifras no demuestran causalidad. Daría prioridad a este ciclo antes que a los porcentajes de producción o a una biblioteca de ganchos aislados.',
    'evidence': [ev('20251115_', 'put checkmarks next to the things that are repeated'), ev('20260404_', "You're analyzing what worked and what didn't work. And moving what did to the next piece of content while ditching the rest.")]
})
# Replace an overly motivational route with decision dependencies and explicit output.
ed['phases'] = [
    {'title': 'Elegir problema, producto y ventaja propia', 'why': 'Primero decide a quién ayudas y qué puedes demostrar de verdad. Sin esto, un gancho solo atrae atención. Antes de producir, aplica el filtro de riesgos del manual.', 'files': [file_for(p) for p in ['20251009_', '20250916_', '20251115_', '20260205_']], 'output': 'Entrega: ficha de un producto con tres problemas citados de compradores locales, comisión real, objeciones y una prueba propia posible.'},
    {'title': 'Entender por qué compra esa audiencia', 'why': 'Ordena motivaciones y conocimiento previo del producto antes de escoger formato. Los rangos de unidades del autor no determinan por sí solos el conocimiento de Japón.', 'files': [file_for(p) for p in ['20251120_', '20250920_', '20251204_People', '20260219_']], 'output': 'Entrega: un público concreto, una motivación principal y una razón de compra que no dependa de miedo inventado.'},
    {'title': 'Construir una pieza que muestre y convenza', 'why': 'Estudia ganchos junto con demostración y objeciones; así no separas retención de intención de compra.', 'files': [file_for(p) for p in ['20251013_', '20251105_', '20251107_Replying', '20251211_', '20260319_One']], 'output': 'Entrega: un guion de voz/imagen/texto con promesa cumplida, prueba visible, una objeción resuelta y un CTA breve sin escasez falsa.'},
    {'title': 'Aprender a diagnosticar antes de multiplicar', 'why': 'Un vídeo con atención pero sin compras y otro con una venta y mal inicio requieren hipótesis distintas. No se puede concluir todo mirando solo vistas.', 'files': [file_for(p) for p in ['20251021_', '20251218_', '20260331_This', '20260404_']], 'output': 'Entrega: registro de hipótesis y versiones; una variable nueva por iteración, ventanas y denominadores anotados.'},
    {'title': 'Extender ganadores y operar sin depender de un golpe', 'why': 'Con señales de compra, organiza variaciones y referencias. Mantén exploración, capacidad de respuesta a marcas y una carga sostenible.', 'files': [file_for(p) for p in ['20250910_', '20251103_', '20251116_All', '20260123_', '20260206_']], 'output': 'Entrega: cartera pequeña de formatos propios, calendario sostenible y propuesta de comisión sustentada en ventas. La cuota 70/20/10 es opcional, no condición de éxito.'},
]
ed['initial_actions'] = [
    {'title': 'Una ficha antes de pedir más muestras', 'body': 'Recomendación propia: elige un producto que puedas probar de verdad y escribe comprador, problema, alternativas, comisión neta, objeciones y límites del mensaje. Empezaría aquí porque elimina trabajo sobre candidatos sin ventaja ni prueba.'},
    {'title': 'Tres problemas documentados, no tres ocurrencias', 'body': 'Recomendación propia: recoge frases de reseñas/comentarios japoneses, conserva procedencia y distingue cita de inferencia. Escoge un problema principal. No convertir una reseña en afirmación médica ni asumir que representa al mercado entero.'},
    {'title': 'Grabar una prueba que pague la promesa', 'body': 'Recomendación propia: diseña una demostración propia con condiciones visibles y límites honestos. Escribe voz/imagen/texto. Resolvería una objeción antes de añadir otro truco de atención: la confianza necesita sustancia.'},
    {'title': 'Tres versiones, una variable cada vez', 'body': 'Recomendación propia: conserva producto, promesa y prueba; varía primero el inicio. Registra duración, ventana, vistas, clics si existen, pedidos y comisión. No llamar A/B aleatorio a publicaciones orgánicas en días distintos ni atribuir causalidad a una compra.'},
    {'title': 'Revisar con una pregunta, no con ansiedad', 'body': 'Recomendación propia: fija franjas y escribe qué conservar, qué cambiar y qué evidencia falta. No adoptes automáticamente cinco segundos, 1 %, una venta por mil o cinco publicaciones al día como umbrales japoneses.'},
    {'title': 'Escalar solo después del filtro de cuenta y economía', 'body': 'Recomendación propia: verifica divulgación comercial, permisos de material, oferta y normas de Japón; calcula comisión disponible y devoluciones. Después reutiliza mecanismos propios y habla con la marca con ventas reales, sin comentarios fabricados ni credenciales prestadas.'},
]

# Immutable source manifest + all quotes with offsets, covering every input exactly once.
manifest = json.loads((A / 'inventario.json').read_text())
actual = {str(f.relative_to(SRC)): f for f in SRC.rglob('*.txt')}
counts = Counter(r['file'] for r in rows)
assert len(rows) == 130 and set(counts) == set(actual) and all(n == 1 for n in counts.values())
assert set(r['file'] for r in manifest) == set(actual)
source_meta = {}
for i, m in enumerate(manifest, 1):
    f = actual[m['file']]
    assert hashlib.sha256(f.read_bytes()).hexdigest() == m['sha256'], f
    source_meta[m['file']] = dict(m, id=i, chars=len(f.read_text()))
texts = {f: p.read_text() for f, p in actual.items()}
quote_audit = []

def verify_quote(file, quote, scope):
    assert file in texts and quote and quote in texts[file], (scope, file, quote)
    offset = texts[file].index(quote)
    quote_audit.append({'file': file, 'quote': quote, 'offset': offset, 'scope': scope})
    return offset

for r in rows:
    r['source_id'] = source_meta[r['file']]['id']
    for e in r['evidence']:
        e['offset'] = verify_quote(r['file'], e['quote'], 'file-note')

def verify_tree(obj, scope, inherited=None):
    if isinstance(obj, dict):
        file = obj.get('file', inherited)
        if 'quote' in obj:
            obj['offset'] = verify_quote(file, obj['quote'], scope)
        for k, v in obj.items():
            if k not in ('quote', 'offset'):
                verify_tree(v, scope, file)
    elif isinstance(obj, list):
        for v in obj:
            verify_tree(v, scope, inherited)
verify_tree(ed, 'editorial')
for b in 'abcd':
    verify_tree(json.loads((A / f'lote-{b}-sintesis.json').read_text()), 'batch-synthesis')
for p in ed['phases']:
    assert all(f in actual for f in p['files'])
assert len(ed['hour']) == 6 and all(h['file'] in actual for h in ed['hour'])

summary = {'files': len(rows), 'words': sum(m['words'] for m in manifest), 'tiers': dict(Counter(r['tier'] for r in rows)),
           'literal_quote_checks': len(quote_audit), 'unique_quotes': len({(q['file'], q['quote']) for q in quote_audit}),
           'missing': [], 'extra': [], 'duplicates': [], 'source_hashes_unchanged': True}
data = {'summary': summary, 'criteria': 'Prioridad editorial por utilidad incremental, concreción, transferencia y riesgo; no verificación de resultados.',
        'records': rows, 'editorial': ed, 'sources': list(source_meta.values())}
(A / 'notas.jsonl').write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in rows))
(A / 'auditoria.json').write_text(json.dumps({'summary': summary, 'quotes': quote_audit}, ensure_ascii=False, indent=2))
OUT.mkdir(exist_ok=True)
(OUT / 'datos-reporte.json').write_text(json.dumps(data, ensure_ascii=False, indent=2))

# Use the reference's editorial vocabulary; portable, no CDN, no trackers.
ref = (A / 'referencia.html').read_text()
css = re.search(r'<style>(.*?)</style>', ref, re.S).group(1)
css += '''
.skip{position:absolute;left:12px;top:-100px;background:white;padding:12px;z-index:10}.skip:focus{top:12px}
.hero.shell{padding-top:40px;padding-bottom:38px}.route-budget{grid-template-columns:78px minmax(0,1fr)}.minutes{font-size:23px}.minutes small{font-size:12px}
.reading-link{display:block;padding:9px 0;min-height:44px}.quote-translation{font-size:14px}.topic h3{margin-top:0}.limits li{padding:7px 0}
.rank-group{margin-bottom:26px}.rank-group>h3{padding-top:18px}.hour-files{margin:0}.hour-files a{font-weight:bold}
button:disabled{opacity:.5}.risk{background:var(--warm);padding:16px;margin-top:16px}.source{font-size:12px}.source a{display:inline-block;padding:6px 0;min-height:32px}
.chapter-number{font:13px monospace;color:var(--accent);margin-bottom:12px}.progress{min-height:24px}.question{font-weight:bold}.video summary{font-weight:normal}.empty{padding:22px;background:var(--warm)}
@media(max-width:850px){.hero h1{font-size:clamp(38px,10vw,62px)}.rail{flex-wrap:wrap;overflow:visible;gap:0 15px}.rail a{white-space:normal}.band strong{font-size:21px}.source{font-size:12px}}
@media print{.filters,.progress,.watched,.controls{display:none!important}.video,.evidence{break-inside:avoid}.hidden,[hidden]{display:block!important}summary{padding:8px 0}.source{font-size:9pt}}
'''
rank_ids = {r['file']: f"video-{i:03}" for i, r in enumerate(rows, 1)}

def e(s): return esc(str(s), quote=True)
def section(id, num, label, title, deck=''):
    return f'<section class="section" id="{id}"><div class="eyebrow">{num} / {e(label)}</div><h2>{title}</h2>' + (f'<p class="deck">{e(deck)}</p>' if deck else '')

def citation(ref, default=None):
    file = ref.get('file', default)
    quote = ref['quote']
    offset = texts[file].index(quote)
    sid = source_meta[file]['id']
    return f'<blockquote lang="en">“{e(quote)}”</blockquote><div class="source"><a href="#fuente-{sid}">[{sid}] {e(file)}</a><br>Carácter {offset + 1:,} · localizador textual, no tiempo de vídeo · literal ASR</div>'

def link(file):
    return f'<a class="reading-link" href="#{rank_ids[file]}">{e(byfile[file]["title"])}</a><span class="file">{e(file)}</span>'

parts = [f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Estudio crítico de 130 transcripciones de dus_davis: ranking completo, ruta de una hora, manual con citas y aplicación para TikTok Shop Japón."><title>dus_davis · Estudiar para vender con criterio</title><style>{css}</style></head><body><a class="skip" href="#contenido">Saltar al contenido</a>
<div class="top"><div class="shell"><span>Cuaderno de estudio / dus_davis</span><span>Preparado para Arturo · TikTok Shop Japón</span></div></div>
<header class="hero shell"><div class="eyebrow">130 piezas sueltas · una ruta de decisiones</div><h1>Entiende por qué compran.<br>Prueba antes de multiplicar.</h1><p class="lead">Un orden de estudio para convertir ideas dispersas en un proceso: elegir producto, investigar al comprador, demostrar, medir e iterar. Sin convertir testimonios en garantías ni persuasión en engaño.</p><div class="band"><span><strong>130 archivos</strong>cubiertos individualmente</span><span><strong>{summary['words']:,} palabras</strong>ASR en inglés</span><span><strong>11 temas</strong>explicados en español</span></div><p class="hero-note">Reporte independiente. El ranking mide utilidad incremental de estudio, no fama, duración ni ingresos. Las citas demuestran que algo está en la transcripción, no que sea verdadero. Las aplicaciones y el orden propuesto son juicio editorial para Arturo.</p></header>
<div class="shell layout"><nav class="rail" aria-label="Secciones"><strong>Índice de lectura</strong>''']
nav = [('decision','La decisión'),('ruta','Orden de estudio'),('una-hora','Solo 1 hora'),('ranking','Los 130, en prioridad'),('manual','Manual extraído'),('contrastes','Contradicciones'),('evaluacion','Mi evaluación'),('aplicar','Qué aplicaría primero'),('metodo','Método y límites'),('fuentes','Fuentes y huellas')]
parts += [f'<a href="#{id}">{e(label)}</a>' for id, label in nav]
parts.append('</nav><main class="content" id="contenido">')
parts.append(section('decision','01','Decisión ejecutiva','Estudia el ciclo.<br>No colecciones trucos.'))
parts.append('<p class="verdict">Mi prioridad: producto y problema → motivo de compra → prueba visible → diagnóstico → iteración.</p><p>La selección rápida está en la ruta de una hora; el ranking completo es una biblioteca de consulta, no una obligación de consumir 130 vídeos en orden.</p><p><strong>Puedes saltar todos los archivos del tier «opcional» sin perder ningún componente de la ruta técnica esencial propuesta aquí.</strong> No significa pérdida literal cero ni que sean duplicados: principalmente aportan motivación, lecturas o comentario de ecosistema. Los «útiles» pueden esperar hasta que el bloqueo lo requiera.</p>')
parts.append('<div class="notice"><strong>Transferir principios, no copiar condiciones de Estados Unidos.</strong><p>La cifra en dólares, un umbral de retención, una supuesta función del carrito o una experiencia de sanción no son una norma para Japón. No se verificaron políticas actuales ni eficacia médica. El filtro crítico acompaña cada bloque.</p></div>')
parts.append('<div class="process" aria-label="Síntesis editorial del proceso">' + ''.join(f'<div><b>0{i}</b><strong>{e(t)}</strong><br>{e(d)}</div>' for i,(t,d) in enumerate([('Elegir','Ventaja y economía'),('Investigar','Problema y palabras'),('Demostrar','Prueba y objeción'),('Diagnosticar','Atención ≠ compra'),('Iterar','Aprender y extender')],1)) + '</div><p class="small">Secuencia de trabajo propia; no es una lista textual del autor ni garantía de rendimiento. La evidencia concreta está en el manual.</p></section>')
parts.append(section('ruta','02','Dependencias de aprendizaje','El orden recomendado.', 'Ruta editorial, no orden cronológico ni módulos inventados. Completa la salida de cada fase antes de pasar a la siguiente; consulta otras piezas según tu bloqueo.'))
for i,p in enumerate(ed['phases'],1):
    parts.append(f'<article class="phase"><div class="phase-number">0{i}</div><div><h3>{e(p["title"])}</h3><p>{e(p["why"])}</p><ol>' + ''.join(f'<li>{link(f)}</li>' for f in p['files']) + f'</ol><div class="apply"><p>{e(p["output"])}</p></div></div></article>')
parts.append('</section>')
parts.append(section('una-hora','03','Ruta de emergencia','Si solo tienes 1 hora:<br>lee estas 6 fichas.', 'Son fichas y evidencias en español de este reporte, no una promesa de que los seis vídeos duren una hora. No hay duraciones verificadas ni marcas de tiempo. Si lees el inglés completo, reserva otra sesión.'))
for i,h in enumerate(ed['hour'],1):
    parts.append(f'<div class="route-budget"><div class="minutes">{(i-1)*6:02}–{i*6:02}<small>min · presupuesto</small></div><div>{link(h["file"])}<p>{e(h["why"])}</p></div></div>')
parts.append('<div class="route-budget"><div class="minutes">36–60<small>min · ejecutar</small></div><div><h3>Termina con una decisión escrita</h3><p>Elige un producto, cita un problema de un comprador, diseña una prueba propia y escribe tres inicios alternativos. Anota qué medirás y qué cambiarás primero. Es mi ejercicio propuesto, no un resultado ya obtenido.</p></div></div></section>')
parts.append(section('ranking','04','Prioridad editorial','Los 130 archivos, en prioridad.', 'Tiers globales, reconciliados entre lotes: utilidad incremental, claridad del procedimiento y transferencia. «Imprescindible» significa núcleo recomendado; «muy útil», profundización; «útil», consulta; «opcional», prescindible para esta ruta. Cada razón es juicio editorial y cada ficha conserva evidencia y cautelas.'))
parts.append('<div class="filters"><label>Buscar por tema, título o archivo<input id="buscar" type="search" placeholder="Ej.: producto, datos, 20251021"></label><label>Prioridad<select id="tier"><option value="">Todos los tiers</option>' + ''.join(f'<option>{e(t)}</option>' for t in TIERS) + '</select></label><button class="secondary" id="reset">Limpiar filtros</button></div><p class="progress" id="resultados" role="status" aria-live="polite">130 de 130 archivos</p><p class="progress" id="progreso" role="status">El progreso se guarda solo en este navegador.</p><noscript>Sin JavaScript: todo el ranking y las citas están disponibles. Los filtros y el progreso no se activan.</noscript>')
for tier in TIERS:
    group = [r for r in rows if r['tier'] == tier]
    parts.append(f'<div class="rank-group" data-group="{e(tier)}"><h3>{e(tier)} / {len(group)} archivos</h3>')
    for r in group:
        num = rows.index(r)+1
        parts.append(f'<article class="video" id="{rank_ids[r["file"]]}" data-tier="{e(tier)}"><div class="video-top"><span class="rank-num">{num:02}</span><div><h4>{e(r["title"])}</h4><span class="file">{e(r["file"])}</span><p class="reason">{e(r["reason"])}</p><span class="tag {"core" if tier == "imprescindible" else ""}">{e(tier)}</span><label class="watched"><input type="checkbox" data-file="{e(r["file"])}">Estudiado</label></div></div><details><summary>Resumen, evidencia y cautelas de este archivo</summary><div><p>{e(r["summary"])}</p>')
        for ref in r['evidence']:
            parts.append(f'<div class="evidence"><div class="kind">Atribución al autor · {e(ref["topic"])}</div><p>{e(ref["claim"])}</p>{citation(ref,r["file"])}</div>')
        parts.append('<div class="risk"><strong>Cautelas</strong><ul>' + ''.join(f'<li>{e(c)}</li>' for c in r['cautions']) + '</ul></div></div></details></article>')
    parts.append('</div>')
parts.append('<p id="empty" class="empty" hidden>No hay archivos que coincidan. Prueba otro término o limpia los filtros.</p></section>')
parts.append(section('manual','05','Manual extraído','Lo importante,<br>ordenado para usarlo.', 'Cada afirmación atribuida lleva una cita literal breve y el archivo de origen. El texto en español explica su sentido. «Método» no significa eficacia demostrada. Aplicaciones y cautelas son evaluación propia.'))
parts.append('<div class="topic-nav">' + ''.join(f'<a href="#tema-{e(t["id"])}">{e(t["title"])}</a>' for t in ed['temas']) + '</div>')
for i,t in enumerate(ed['temas'],1):
    parts.append(f'<article class="topic" id="tema-{e(t["id"])}"><div class="chapter-number">TEMA {i:02} / 11</div><h3>{e(t["title"])}</h3><p>{e(t["intro"])}</p>')
    for c in t['claims']:
        parts.append(f'<div class="evidence"><div class="kind">{e(c["kind"])}</div><p>{e(c["claim"])}</p>' + ''.join(citation(ref) for ref in c['evidence']) + '</div>')
    parts.append(f'<div class="apply"><p>{e(t["application"])}</p></div><div class="risk"><strong>Lectura crítica</strong><p>{e(t["caution"])}</p></div></article>')
parts.append('</section>')
parts.append(section('contrastes','06','Leer con criterio','Qué cambia.<br>Qué no encaja.', 'No todas las tensiones son contradicciones lógicas: algunas son cambios de criterio, diferencias de etapa o conflictos éticos. Se conservan las dos citas para no fabricar una doctrina coherente a la fuerza.'))
for c in ed['contradictions']:
    parts.append(f'<article class="evaluation-item"><h3>{e(c["title"])}</h3>')
    for k in ['a','b']:
        parts.append(f'<p><strong>{k.upper()}.</strong> {e(c[k]["claim"])}</p>{citation(c[k])}')
    parts.append(f'<div class="apply"><p>{e(c["reading"])}</p></div></article>')
parts.append('</section>')
parts.append(section('evaluacion','07','Evaluación independiente','Buen material para aprender.<br>Mal sustituto de la verificación.'))
for v in ed['evaluation']:
    parts.append(f'<article class="evaluation-item"><h3>{e(v["title"])}</h3><p class="judgement">{e(v["verdict"])}</p><p>{e(v["reason"])}</p>' + ''.join(citation(ref) for ref in v['evidence']) + '</article>')
parts.append('<h3>Lo que falta para operar como negocio</h3><p>Evaluación editorial del material leído: falta un protocolo completo de prueba con muestra, ventanas y criterios previos; no hay atribución controlada entre creatividad, precio, distribución y ventas, ni una contabilidad verificada de costes/devoluciones. Tampoco un procedimiento contractual completo con marcas o comprobación de normas japonesas. Por eso propongo un registro de pruebas y no una previsión de ingresos.</p></section>')
parts.append(section('aplicar','08','Si yo fuera el afiliado','Aplicaría esto primero.', 'Prioridad y razonamiento propios. No son resultados de una cuenta de prueba ni instrucciones certificadas por la plataforma.'))
for i,a in enumerate(ed['initial_actions'],1):
    parts.append(f'<article class="action"><h3>{i}. {e(a["title"])}</h3><p>{e(a["body"])}</p></article>')
parts.append('</section>')
parts.append(section('metodo','09','Trazabilidad y límites','Qué se comprobó.<br>Qué sigue dudoso.'))
parts.append(f'<ul class="limits"><li><strong>Cobertura:</strong> 130/130 archivos, 50 en 01, 50 en 02 y 30 en 03. {summary["words"]:,} palabras por separación de espacios. Sin faltantes, extras ni filas duplicadas.</li><li><strong>Lectura por lotes:</strong> dos de 25, uno de 50 y uno de 30. Notas por archivo persistidas en JSONL; agregación reproducible con código. Las fuentes mantienen el SHA-256 inventariado antes del análisis.</li><li><strong>Citas:</strong> todas las citas visibles se comprobaron como subcadenas exactas del TXT atribuido. El registro privado también audita las citas de las síntesis de lote ({summary["literal_quote_checks"]} comprobaciones totales, incluidas repeticiones). Los localizadores son caracteres, no segundos ni líneas originales.</li><li><strong>Fechas:</strong> solo las del nombre de archivo, del 10 de septiembre de 2025 al 6 de abril de 2026; no se certifica fecha de publicación ni se inventan URL de vídeo. Las carpetas no son módulos y 03 incluye una pieza de septiembre.</li><li><strong>ASR:</strong> se preservan expresiones como «chatGBT», «GVMax» y «cattle data». Nombres, cifras y listas visuales pueden contener errores. La lista completa de ocho motivos sí está escrita en el archivo del 20 de noviembre; no se reconstruye desde una imagen ausente.</li><li><strong>Límites materiales:</strong> sin audio, vídeo, gráficas ni pantalla de analítica; no se comprobó la ejecución audiovisual ni la duración de las piezas. Los porcentajes y cifras económicas no tienen auditoría externa.</li><li><strong>Japón:</strong> no se comprobaron políticas actuales, fiscalidad, enlaces de socios ni disponibilidad de funciones. No se trasladan dólares, estacionalidad ni afirmaciones de salud a la cuenta de Arturo.</li><li><strong>Qué se puede saltar:</strong> es redundancia pedagógica o baja utilidad para esta ruta, no identidad de archivos. No se declara que los vídeos sean duplicados ni que se pierda literalmente cero contenido.</li><li><strong>Portabilidad:</strong> sin fuentes remotas, imágenes generativas, trackers ni llamadas a APIs en el reporte. Solo se publica el análisis y citas breves; no el corpus íntegro. El progreso es local al navegador y puede no persistir si el almacenamiento está bloqueado.</li></ul><div class="controls"><a class="reading-link" href="datos-reporte.json" download>Descargar datos editoriales y registro de fuentes (JSON)</a><button id="imprimir">Imprimir / guardar PDF</button></div></section>')
parts.append(section('fuentes','10','Registro de fuentes','Archivos y huellas.', 'Fuentes locales, no enlaces a vídeos ni copias públicas del corpus. SHA-256 identifica la versión exacta leída; vuelve al ranking para consultar cada ficha en español.'))
for m in source_meta.values():
    parts.append(f'<div class="source-item" id="fuente-{m["id"]}"><strong>[{m["id"]}] {e(m["file"])}</strong><br>{m["words"]:,} palabras · <a href="#{rank_ids[m["file"]]}">Ver ficha</a><br><code>SHA-256 {m["sha256"]}</code></div>')
parts.append('</section></main></div><footer class="footer shell">Fin del cuaderno · dus_davis · Evaluación editorial para Arturo. Diseño editorial mobile-first inspirado en el reporte del curso de Gerardo. Las conclusiones son interpretación crítica, no promesa de resultados.</footer>')
parts.append('''<script>
(()=>{'use strict';
const q=document.querySelector('#buscar'),tier=document.querySelector('#tier'),cards=[...document.querySelectorAll('.video')],groups=[...document.querySelectorAll('.rank-group')];
const clean=s=>s.toLocaleLowerCase('es').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
const searchable=new Map(cards.map(c=>[c,clean(c.textContent)]));
function filter(){let n=0;const term=clean(q.value.trim());cards.forEach(c=>{c.hidden=!(searchable.get(c).includes(term)&&(!tier.value||c.dataset.tier===tier.value));if(!c.hidden)n++;});groups.forEach(g=>g.hidden=![...g.querySelectorAll('.video')].some(c=>!c.hidden));document.querySelector('#resultados').textContent=`${n} de 130 archivos`;document.querySelector('#empty').hidden=n!==0;}
q.addEventListener('input',filter);tier.addEventListener('change',filter);document.querySelector('#reset').addEventListener('click',()=>{q.value='';tier.value='';filter();});
const key='dus-davis-study-v1',boxes=[...document.querySelectorAll('.watched input')];let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch(_){}
function progress(){document.querySelector('#progreso').textContent=`${boxes.filter(b=>b.checked).length} de 130 estudiados · guardado solo en este navegador`;}
boxes.forEach(b=>{b.checked=Boolean(saved[b.dataset.file]);b.addEventListener('change',()=>{saved[b.dataset.file]=b.checked;try{localStorage.setItem(key,JSON.stringify(saved));}catch(_){document.querySelector('#progreso').textContent='Almacenamiento bloqueado: el progreso no persistirá.';return;}progress();});});progress();
function reveal(){let id;try{id=decodeURIComponent(location.hash.slice(1));}catch(_){return;}const target=document.getElementById(id);if(!target)return;const card=target.closest('.video');if(card){q.value='';tier.value='';filter();card.querySelector('details').open=true;}}
window.addEventListener('hashchange',reveal);reveal();
let openBefore=[];function preparePrint(){openBefore=[...document.querySelectorAll('details')].filter(d=>d.open);document.querySelectorAll('details').forEach(d=>d.open=true);}window.addEventListener('beforeprint',preparePrint);window.addEventListener('afterprint',()=>document.querySelectorAll('details').forEach(d=>d.open=openBefore.includes(d)));
document.querySelector('#imprimir').addEventListener('click',()=>window.print());
})();
</script></body></html>''')
(OUT / 'index.html').write_text('\n'.join(parts))
# Static integrity checks: IDs, fragment targets, 130 cards, no remote resources.
html = (OUT / 'index.html').read_text()
ids = re.findall(r'\bid="([^"]+)"', html)
assert len(ids) == len(set(ids))
assert all(anchor in ids for anchor in re.findall(r'href="#([^"]+)"', html))
assert html.count('class="video"') == 130
assert 'src="http' not in html and 'href="http' not in html
assert len(ed['temas']) == 11
print(json.dumps(summary, ensure_ascii=False, indent=2))
for f in OUT.iterdir():
    if f.is_file(): print(f.name, f.stat().st_size, hashlib.sha256(f.read_bytes()).hexdigest())
