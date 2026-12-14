#!/usr/bin/env python3
"""Build the practical guide and audit every published source quotation."""
import json, re, hashlib
from pathlib import Path
from html import escape as E
ROOT = Path('/root/dus-davis')
OUT = ROOT / 'guia'
report = json.loads((ROOT/'reporte/datos-reporte.json').read_text())
a = json.loads((OUT/'work/chapters-a.json').read_text())
b = json.loads((OUT/'work/chapters-b.json').read_text())
if isinstance(b, dict): b = b['chapters']
c = json.loads((OUT/'work/chapters-c.json').read_text())
chapters = a+b+c['chapters']
ids = ['producto','investigacion','guion','grabacion','publicacion','diagnostico','variaciones','operacion']
for chapter, ident in zip(chapters, ids): chapter['id'] = ident
# Reconcile narrow claims, unsupported absolutes and conditional advice before rendering.
b[0]['steps'][0]['text'] = 'Prepara tres columnas: imagen, voz y texto en pantalla. Decide cómo contribuye cada canal a la curiosidad; la tabla es una adaptación editorial de los tres canales que describe el autor, no una exigencia de hablar en todos los vídeos.'
b[0]['steps'][6]['text'] = 'Prueba una acción visible que el espectador pueda seguir mientras hablas. Consérvala solo si no distrae del producto; no es una obligación de añadir estímulo a todo vídeo.'
b[0]['numbers'][2]['text'] = 'Sin datos suficientes para fijar una duración objetivo de rodaje o una cantidad universal de cortes. Los ejemplos temporales del corpus no constituyen una pauta única.'
b[1]['steps'][2]['text'] = 'Si ya tienes una pieza que convierte, organiza el siguiente lote entre versiones pequeñas, otro formato con el mismo problema y exploración. El reparto 70/20/10 es la propuesta del autor para extender un ganador, no el plan inicial de una cuenta sin ventas.'
b[1]['steps'][3]['text'] = 'Solo si ya hay ventas y experiencia, considera rehacer la pieza hasta cinco veces. Si empiezas y no hay señal de compra, prioriza cambiar componentes; no republiques mecánicamente. Es una táctica autobiográfica del autor: revisa las condiciones de repetición vigentes antes de aplicarla.'
b[1]['numbers'][1]['text'] = 'Hasta cinco versiones/repeticiones en total: táctica condicionada a ventas y experiencia en ese archivo; no una pauta general ni garantía de distribución.'
b[1]['numbers'][3]['text'] += ' Es su objetivo personal de práctica; no equivale a 100 publicaciones diarias ni garantiza ingresos.'
b[1]['numbers'][0]['evidence'].insert(1, b[1]['steps'][2]['evidence'][1])
b[1]['steps'][4]['text'] = 'Redacta una descripción que mantenga la pregunta del vídeo sin adelantar su resolución. No conviertas el recurso de curiosidad del autor en una instrucción para ocultar la identidad comercial o información necesaria del producto.'
b[1]['signal']['text'] = 'Para un vídeo que ya convierte, el autor relata despegues en repeticiones posteriores: eso permite probar una nueva versión, no esperar que siempre suceda. Registra compras y retención; decide con el diagnóstico del capítulo siguiente, no solo por publicar.'
b[1]['template'] = '''ADAPTACIÓN EDITORIAL — Plan de publicación y cierre (no cita del autor)
Producto: [ ]
Problema del comprador: [ ]
Gancho y pregunta que se resuelve: [ ]
Estilo / formato: [ ]
Tipo de pieza: [nueva / pequeña variación de ganador / mismo problema, otro formato]
Descripción que abre curiosidad sin engañar: [ ]
CTA basada en reseñas reales: «Si te preocupa [objeción], revisa las reseñas de [producto] y decide si te sirve».
Otra CTA, solo con disponibilidad comprobada: «Comprueba aquí si [variante] sigue disponible».
No afirmes un descuento ni stock que no hayas comprobado.
Oferta/condición comprobada y fecha: [ ]
Fecha de publicación / enlace: [ ]
Qué revisar después: [retención / compras / variable ensayada]
Banco de ganadores: [carpeta o enlace]'''
b[2]['steps'][3]['text'] = 'Si hay atención pero no compras, revisa como hipótesis el público, el posicionamiento y el problema concreto. El autor critica culpar automáticamente al algoritmo; sus ejemplos no prueban que distribución u otros factores nunca influyan.'
b[2]['steps'][5]['text'] = 'Lleva a la siguiente versión lo que funciona y recorta lo que no. Como adaptación editorial, identifica un cambio principal por versión para interpretar mejor el resultado; el corpus no prescribe un experimento estadístico controlado.'
b[2]['steps'][6]['text'] = 'Reserva margen entre tandas para revisar y ajustar. El autor propone franjas de consulta de comisiones y critica grabar demasiado por adelantado; adaptar esos bloques a la revisión del contenido es una decisión editorial.'
b[2]['numbers'][2]['evidence'].append({'file':'01/20251021_FREE_TikTok_shop_data_analytics_Masterclass_In_u.txt','quote':'You want to start seeing a sale per thousand view once you get to like 4,000, 5,000'})
b[2]['numbers'][3]['evidence'].append({'file':'01/20251021_FREE_TikTok_shop_data_analytics_Masterclass_In_u.txt','quote':'This is almost not consistent anymore with the GV max'})
b[2]['numbers'][5]['text'] = 'Sin datos para fijar umbrales de CTR o CTOR: no se localizaron esos términos ni una pauta numérica identificable de clics al carrito en la búsqueda textual del corpus. No inventes una tasa para completar el panel.'
b[2]['template'] = '''ADAPTACIÓN EDITORIAL — Registro de diagnóstico (no formulario original)
Una fila por versión; conserva período y contexto de medición.
Versión / enlace: [ ]
Producto / problema / público: [ ]
Duración del vídeo: [ ]
Fecha y ventana observada: [ ]
Vistas: [ ]
Tiempo medio (segundos): [ ]
Vídeo completo (%): [ ]
Segundo de abandono y qué ocurre allí: [ ]
Ventas: [ ]
Likes / vistas (referencia secundaria que él considera poco fiable): [ ]
Hipótesis: [gancho / transición / cuerpo / posicionamiento / público]
Conservar: [ ]
Cambio principal propuesto: [ ]
Decisión: [rehacer gancho / rehacer cuerpo / investigar motivación / archivar / seguir probando]
Motivo de la decisión: [ ]'''
# Do not leave an enumerated framework incomplete merely because another clip refers to a graphic.
lever_file='02/20251120_Understanding_this_has_made_me_hundreds_of_thousan.txt'
lever_quote='Number one, survival, enjoyment of life, life extension. Number two, enjoyment of food and beverages. Number three, freedom from fear, pain, and danger. Number four, sexual companionship. Number five, comfortable living conditions. Number six, to be superior, winning, keeping up with the Joneses. Number seven, care and protection of loved ones. And number eight, social approval.'
a[1]['numbers'][3]={'text':'8 motivaciones sí enumeradas en otro archivo: vida/disfrute/longevidad; comida y bebida; liberarse de miedo, dolor o peligro; compañía sexual; comodidad; superioridad/ganar/comparación social; cuidado de seres queridos; aprobación social. Úsalas como preguntas de ideación, no como necesidades universales demostradas ni para fabricar miedo. La historia de New Coke y la atribución de ingresos no están verificadas.', 'evidence':[{'file':lever_file,'quote':lever_quote}]}
a[1]['template'] = '''ADAPTACIÓN EDITORIAL — Matriz de investigación y objeciones
Producto / categoría: [ ]
Fuente y enlace de reseña o comentario: [ ]
Frase literal del comprador: [ ]
Situación concreta y problema: [ ]
Motivo para comprar: [ ]
Motivo para NO comprar / objeción: [ ]
Solución comparable: [ ]
Repeticiones observadas (no prevalencia de mercado): [ ]
Motivación que podría explicar el problema: [ ]
Ángulo propuesto: [ ]
Respuesta a la objeción que puedo mostrar realmente: [ ]
Lo que aún no sé / debo investigar: [ ]
Decisión: [profundizar / pasar a guion / dejar el ángulo]'''
# Semantic review: keep conditions and distinguish illustrative demonstrations from evidence.
b[1]['checklist'][1] = 'La descripción mantiene curiosidad sin adelantar innecesariamente la resolución; conserva la identificación y la información comercial necesarias.'
b[1]['errors'][0]['text'] = 'Adelantar innecesariamente en la descripción la respuesta que sostiene el vídeo puede cerrar su curiosidad. No es una regla contra identificar el producto ni contra informar al comprador.'
b[1]['decision'] = 'Publica cuando la pieza cumpla su promesa, la descripción no adelante innecesariamente la resolución y el cierre sea veraz. Si falta información comercial necesaria o recurres a una oferta no comprobada, corrige antes de publicar.'
b[2]['checklist'][3] = 'Con pocas vistas, las hipótesis son provisionales: no trato las tasas como estables ni declaro ganador por una compra aislada.'
b[2]['checklist'][2] = 'Cada versión identifica su cambio principal y los demás cambios relevantes; si cambié varios componentes, no atribuyo el resultado a uno solo.'
b[2]['steps'][4]['text'] = 'Si una compra temprana coincide con retención prometedora, considera nuevas versiones. El autor propone tres a cinco en un caso concreto; una compra aislada justifica investigar, no obliga a replicar esa cantidad.'
b[0]['checklist'][4] = 'Cada afirmación tiene respaldo adecuado a su alcance. Mostrar funcionamiento no se presenta como prueba de efectos clínicos ni de seguridad general.'
b[0]['decision'] = 'Pasa a publicación cuando el montaje se entienda, cumpla la promesa del gancho y contenga el material necesario. Si falta una prueba visible de lo que afirmas, planifica y graba lo necesario o retira la afirmación; no sustituyas evidencia de eficacia por una escenificación.'
b[2]['numbers'][4]['text'] = 'Distinta precisión de referencia: el ciclo S/I resume cinco segundos de tiempo medio y 1 % de finalización; la masterclass propone 1–2 % en general. El 1 % es compatible con el extremo inferior del rango: no es una contradicción demostrada. Son referencias contextuales del autor, no estándares verificados.'
# Embedded citations in editorial strings are moved into disclosures, not copied with templates.
pattern = re.compile(r'\[((?:01|02|03)/[^\]«]+?\.txt)\s*—\s*«(.*?)»\]', re.S)
refs=[]
def embedded(text):
    found=[{'file':m.group(1).strip(),'quote':m.group(2)} for m in pattern.finditer(text)]
    return pattern.sub('', text).strip(), found
for ch in chapters:
    ch['extra_evidence']={}
    for key in ['template','japan','decision']:
        text, ev=embedded(ch[key]); ch[key]=text
        if ev: ch['extra_evidence'][key]=ev
    new=[]
    for s in ch['checklist']:
        text,ev=embedded(s);new.append(text)
        ch['extra_evidence'].setdefault('checklist',[]).extend(ev)
    ch['checklist']=new

def walk(obj):
    if isinstance(obj,dict):
        if 'file' in obj and 'quote' in obj: yield obj
        for v in obj.values(): yield from walk(v)
    elif isinstance(obj,list):
        for v in obj: yield from walk(v)

source_paths=sorted((ROOT/'transcripts').glob('*/*.txt'))
sources={str(p.relative_to(ROOT/'transcripts')):p.read_text() for p in source_paths}
assert len(sources)==130
assert {r['file'] for r in report['records']}==set(sources)
assert len(report['records'])==130
input_hashes={s['file']:s['sha256'] for s in report['sources']}
for f in sources: assert hashlib.sha256((ROOT/'transcripts'/f).read_bytes()).hexdigest()==input_hashes[f],f
all_evidence=list(walk([chapters,c['risks']]))
checks=[]
for ev in all_evidence:
    text=sources[ev['file']]; start=text.find(ev['quote'])
    assert start>=0, ev
    checks.append(dict(ev,offset=start,line=text[:start].count('\n')+1))
unique={(e['file'],e['quote']) for e in checks}
used={e['file'] for e in checks}
by_stage={ch['id']: sorted({e['file'] for e in walk(ch)}) for ch in chapters}
coverage=[]
for r in sorted(report['records'],key=lambda x:x['file']):
    stages=[ch['title'] for ch in chapters if r['file'] in by_stage[ch['id']]]
    in_risk=any(e['file']==r['file'] for e in walk(c['risks']))
    if in_risk: stages.append('Errores y riesgos')
    coverage.append({'file':r['file'],'title':r['title'],'status':'citado en guía' if stages else 'sin paso nuevo incorporado','stages':stages,'reason':r['reason'] if not stages else '', 'summary':r['summary']})
audit={'inventory_files':len(sources),'cited_files':len(used),'without_new_step':len(sources)-len(used),'literal_quote_checks':len(checks),'unique_literal_quotes':len(unique),'failed':0,'source_hashes_unchanged':True,'checks':checks,'coverage':coverage}
(OUT/'auditoria-guia.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
(OUT/'datos-guia.json').write_text(json.dumps({'chapters':chapters,'risks':c['risks'],'coverage':coverage},ensure_ascii=False,indent=2))

def evidence(evs):
    if not evs: return ''
    n=len({e['file'] for e in evs})
    return '<details class="evidence"><summary>Ver fundamento · '+str(n)+' archivo'+('s' if n!=1 else '')+'</summary>'+''.join('<blockquote lang="en">'+E(e['quote'])+'</blockquote><p class="filename">'+E(e['file'])+'</p>' for e in evs)+'</details>'
def items(rows,tag='ul'):
    return '<'+tag+'>'+''.join('<li><p>'+E(r['text'])+'</p>'+evidence(r['evidence'])+'</li>' for r in rows)+'</'+tag+'>'
nav=''.join('<a href="#'+ch['id']+'">'+str(i+1)+'. '+E(ch['title'].split(':')[0])+'</a>' for i,ch in enumerate(chapters))
parts=[]
for i,ch in enumerate(chapters):
    evs=list(walk(ch)); count=len({e['file'] for e in evs})
    checks_html=''.join('<label><input type="checkbox" data-key="'+ch['id']+'-'+str(j)+'"><span>'+E(s)+'</span></label>' for j,s in enumerate(ch['checklist']))
    parts.append('<section id="'+ch['id']+'" class="chapter"><p class="eyebrow">ETAPA '+str(i+1)+' · '+str(count)+' archivos de apoyo</p><h2>'+E(ch['title'])+'</h2><h3>Qué haces hoy</h3>'+items(ch['steps'],'ol')+'<h3>Números que da el autor</h3><p class="note">Referencias de su estrategia y sus ejemplos, no estándares verificados. Abre cada cita para ver el alcance y el ASR literal. Un solo archivo no constituye corroboración independiente.</p>'+items(ch['numbers'])+'<h3>Plantilla lista para copiar</h3><button class="copy" data-copy="template-'+ch['id']+'">Copiar plantilla</button><pre id="template-'+ch['id']+'">'+E(ch['template'])+'</pre>'+evidence(ch['extra_evidence'].get('template',[]))+'<h3>Checklist de salida</h3><p class="note">Control editorial del entregable; las marcas se guardan solo en este navegador.</p><div class="checklist">'+checks_html+'</div>'+evidence(ch['extra_evidence'].get('checklist',[]))+'<h3>Errores y cómo reconocerlos</h3>'+items(ch['errors'])+'<h3>Cómo sé si funcionó</h3><p>'+E(ch['signal']['text'])+'</p>'+evidence(ch['signal']['evidence'])+'<h3>Japón: qué debes comprobar</h3><p>'+E(ch['japan'])+'</p><p class="note">Sin datos en el corpus para confirmar disponibilidad, políticas o umbrales actuales de Japón. Esto es una lista de comprobación, no una afirmación local.</p>'+evidence(ch['extra_evidence'].get('japan',[]))+'<div class="decision"><strong>Decisión de salida</strong><p>'+E(ch['decision'])+'</p>'+evidence(ch['extra_evidence'].get('decision',[]))+'</div><a class="next" href="#'+(chapters[i+1]['id'] if i<7 else 'ciclo')+'">'+('Siguiente etapa' if i<7 else 'Volver al ciclo')+' →</a></section>')
index_html=''
for ch in chapters:
    index_html+='<details><summary>'+E(ch['title'])+' · '+str(len(by_stage[ch['id']]))+' archivos</summary><ul>'+''.join('<li class="filename">'+E(f)+'</li>' for f in by_stage[ch['id']])+'</ul></details>'
coverage_html=''.join('<details><summary>'+E(r['file'])+'</summary><p><strong>'+E(r['status'])+'</strong> · '+E(r['title'])+'</p><p>'+E(' / '.join(r['stages']) if r['stages'] else 'Revisado mediante la extracción auditada; no aporta un paso adicional seleccionado para este manual. '+r['reason'])+'</p><p class="note">Ficha de contexto del reporte previo: '+E(r['summary'])+'</p></details>' for r in coverage)
css='''
:root{--ink:#172a2c;--paper:#f6f5ee;--accent:#14644d;--line:#c8cec5;--muted:#4e6060}*{box-sizing:border-box}html{scroll-padding-top:80px}body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 "Segoe UI",Arial,sans-serif}a{color:var(--accent);text-underline-offset:3px}button,select{font:inherit}header{background:#183c35;color:#fff;padding:30px 20px 24px}header h1{font:600 clamp(28px,6vw,46px)/1.12 Georgia,serif;margin:12px 0}header p{max-width:48rem}h2{font:600 30px/1.2 Georgia,serif;margin:8px 0 26px}h3{font-size:20px;margin-top:30px}main{max-width:850px;margin:auto;padding:12px 18px 110px}section{padding:30px 0;border-bottom:1px solid var(--line);scroll-margin-top:12px}.eyebrow{font-size:12px;letter-spacing:.1em;font-weight:700}.note{font-size:14px;color:var(--muted)}.toolbar{position:sticky;top:0;z-index:5;display:flex;gap:12px;padding:10px 16px;background:var(--paper);border-bottom:1px solid var(--line)}.toolbar select{width:100%;min-height:44px;background:white;border:1px solid var(--line);border-radius:4px;padding:5px 10px;color:var(--ink)}.toolbar a{min-width:50px;display:grid;place-items:center}.stage-nav{display:grid;gap:0}.stage-nav a{padding:12px 0;border-bottom:1px solid var(--line);min-height:44px}.cycle{list-style:none;padding:0;display:grid;gap:4px}.cycle a{display:block;padding:9px 0;font-weight:600}.cycle span{display:block;font-size:14px;color:var(--muted)}li{padding-left:3px;margin:12px 0}ol{padding-left:25px}ul{padding-left:21px}li p{margin:8px 0}details{margin:10px 0;border:1px solid var(--line);padding:0 12px;border-radius:4px}summary{cursor:pointer;min-height:46px;padding:10px 0;font-size:14px;overflow-wrap:anywhere}blockquote{font-size:15px;margin:10px 0;padding:10px 0;border-top:1px solid var(--line);white-space:pre-wrap;overflow-wrap:anywhere}.filename{font:12px/1.5 monospace;overflow-wrap:anywhere}.evidence{background:#eeeee5}.checklist label{display:flex;align-items:flex-start;gap:12px;padding:12px 0;min-height:48px;border-bottom:1px solid var(--line)}input[type=checkbox]{width:22px;height:22px;flex-shrink:0;margin-top:4px;accent-color:var(--accent)}input:checked+span{text-decoration:line-through;color:var(--muted)}pre{font:15px/1.6 "Segoe UI",Arial,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;background:#fff;padding:16px;border:1px solid var(--line);border-radius:4px}.copy,.next{display:inline-block;min-height:46px;border:0;border-radius:4px;background:var(--accent);color:white;padding:10px 18px;text-decoration:none;cursor:pointer}.decision{border-top:2px solid var(--ink);padding:18px 0;margin-top:26px}.decision strong{font-size:19px}.risk-label{font-size:14px;color:#76432e}.bottom{position:fixed;bottom:0;left:0;right:0;background:var(--paper);border-top:1px solid var(--line);padding:8px 20px env(safe-area-inset-bottom);display:flex;justify-content:space-between;font-size:14px}.bottom a{padding:10px;min-height:44px}#status{position:fixed;bottom:64px;left:16px;right:16px;background:#183c35;color:#fff;padding:10px;display:none;border-radius:4px;z-index:10}a:focus-visible,button:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #aa5a20;outline-offset:3px}p,span{overflow-wrap:anywhere}@media(min-width:1000px){header{padding-left:calc((100vw - 814px)/2)}.stage-nav{grid-template-columns:1fr 1fr;column-gap:30px}}@media print{.toolbar,.bottom,.copy{display:none}body{font-size:12pt}main{padding-bottom:0}details{break-inside:avoid}.chapter{break-before:page}}
'''
css += '.cycle li{margin:2px 0}.cycle a{padding:0;min-height:26px}.cycle small{display:block;font-size:13px}.cycle-check{display:flex;gap:12px;align-items:center;min-height:55px}.cycle-check input{margin:0}.cycle-check span{flex:1}.cycle-check:has(input:checked) a{color:var(--muted)}'
cycle_labels=['Elegir producto','Investigar audiencia y producto','Escribir guion y gancho','Grabar','Publicar','Medir','Variar','Operar cuenta y marcas']
cycle_outputs=['Candidato con problema y ventaja','Dolor y objeción documentados','Pregunta, respuesta y prueba','Producto y demostración legibles','Descripción y cierre coherentes','Hipótesis de retención y ventas','Componente que conservar o cambiar','Foco, capacidad y condiciones']
options='<option value="">Ir a una etapa…</option>'+''.join('<option value="'+ch['id']+'">'+str(i+1)+'. '+E(ch['title'].split(':')[0])+'</option>' for i,ch in enumerate(chapters))+'<option value="japon">Japón</option><option value="riesgos">Errores y riesgos</option><option value="fuentes">Fuentes y cobertura</option>'
html='''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Manual operativo de Dus Davis: ocho etapas, decisiones y plantillas copiables, con evidencia literal y límites para Japón."><title>Dus Davis · Qué hago hoy</title><style>'''+css+'''</style></head><body><header><p class="eyebrow">DUS DAVIS / MANUAL DE TRABAJO</p><h1>Qué hago hoy</h1><p>Del producto a la siguiente versión: ocho etapas para decidir y ejecutar.</p></header><nav class="toolbar" aria-label="Navegación por etapas"><select id="jump" aria-label="Ir a una etapa">'''+options+'''</select><a href="#ciclo">Ciclo</a></nav><main><section id="uso"><h2>Cómo se usa esta guía</h2><p>Ábrela por la etapa en la que estás, no la leas de corrido.<br>Completa la plantilla y la checklist: cada etapa termina en una decisión.</p><p class="note">Manual derivado de las transcripciones ASR, no instrucciones oficiales de TikTok. Los pasos y las plantillas son síntesis editoriales; las citas literales se abren cuando necesitas comprobar el fundamento. «Le funciona al autor» no significa resultado verificado. No se ha comprobado el audio ni las gráficas. Las listas de comprobación y controles de registro son adaptaciones editoriales, no formularios originales.</p></section><section id="ciclo"><h2>El ciclo en una página</h2><ul class="cycle">'''+''.join('<li><label class="cycle-check"><input type="checkbox" data-key="cycle-'+str(i)+'" aria-label="Etapa '+str(i+1)+' completada"><span><a href="#'+ch['id']+'">'+str(i+1)+'. '+E(cycle_labels[i])+'</a><small>'+E(cycle_outputs[i])+'</small></span></label></li>' for i,ch in enumerate(chapters))+'''</ul><p class="note">Si no puedes cerrar una decisión, vuelve a la etapa que falta. No sustituyas investigación o diagnóstico por más volumen.</p></section><section id="etapas"><h2>Abrir una etapa</h2><nav class="stage-nav" aria-label="Capítulos">'''+nav+'''</nav></section>'''+''.join(parts)+'''<section id="japon"><p class="eyebrow">LOCALIZACIÓN / NO TRADUCIR REGLAS A CIEGAS</p><h2>Qué cambia para tu mercado: Japón</h2><p>Sin datos en el corpus para confirmar reglas, programas, disponibilidad o resultados de Japón. No se consultaron fuentes externas: esta sección identifica lo que falta comprobar antes de actuar, no rellena los huecos con supuestos.</p><ul><li>Producto: no convertir 3,50/40 USD a un umbral en yenes. Comprobar comisión, precio, oferta comparable, ventas y períodos del catálogo local.</li><li>Audiencia: contrastar reseñas y lenguaje del segmento japonés, sin importar motivaciones por género ni estereotipos del autor.</li><li>Guion y rodaje: comprobar referentes, símbolos, legibilidad del texto y claridad de la demostración para ese comprador.</li><li>Publicación: comprobar programas de afiliación, condiciones de enlace, divulgación comercial y políticas vigentes. Sin datos en el corpus sobre requisitos japoneses concretos.</li><li>Diagnóstico y réplica: comprobar campos disponibles y señales de la propia cuenta; no tratar sus cifras como benchmarks locales ni sus repeticiones como permiso.</li><li>Marcas y cuenta: comprobar comisión, autorización publicitaria, cuentas adicionales y obligaciones locales antes de aceptar condiciones.</li><li>Herramientas: las menciones a Kalodata, otras herramientas de análisis, enlaces de socios y GMV Max describen el entorno del autor. No prueban cobertura ni disponibilidad en Japón; esta guía no exige contratarlas.</li><li>EE. UU.: Q4/Navidad, regalos para padres, enero y propósitos, celebridades y microtendencias culturales son contextos del relato, no calendario de demanda japonesa. Comprobar temporada y relevancia local. Sus consejos fiscales/estructuras estadounidenses no se trasladan.</li></ul><p class="note">Los detalles y las fuentes de cada comprobación están dentro de su etapa. «Comprobar» es una tarea pendiente, no una afirmación de que esa función exista allí.</p></section><section id="riesgos"><p class="eyebrow">LÍMITES / NO CONVERTIR TÁCTICAS EN PERMISO</p><h2>Errores y riesgos</h2><p class="risk-label">El corpus no aporta una lista oficial de claims prohibidos ni políticas vigentes. Las cautelas siguientes son juicios editoriales sobre ejemplos del autor; no se atribuyen a él como prohibiciones que no formuló. Un aviso real de infracción, suspensión o retención de fondos sí exige revisar la cuenta y la política aplicable; una caída de vistas por sí sola no acredita una infracción.</p>'''+items(c['risks'])+'''<p>Decisión: si la venta exige inventar experiencia, autoridad, comentarios, stock o evidencia, no publiques esa versión. La guía excluye esas tácticas aunque el autor las describa.</p></section><section id="fuentes"><h2>De dónde sale cada cosa</h2><p>Índice por etapa → archivos de transcripción utilizados. Para volver al vídeo del NAS, conserva la carpeta 01/02/03 y busca el mismo nombre base con extensión .mp4. No se inventan enlaces a vídeos ni timestamps que el ASR no trae.</p>'''+index_html+'''<h3>Auditoría y alcance</h3><p>Inventario conciliado: '''+str(len(sources))+'''/130 archivos. '''+str(len(used))+''' aportan citas al manual y '''+str(len(sources)-len(used))+''' quedan identificados abajo como «sin paso nuevo incorporado». Todos se revisaron mediante las fichas de la extracción auditada; no se atribuye una relectura completa de los 88.333 términos.</p><p>''' +str(len(checks))+''' referencias comprobadas literalmente contra los .txt ('''+str(len(unique))+''' pares archivo/cita distintos), cero fallos. Las huellas de las 130 fuentes siguen iguales a la extracción auditada. Esta comprobación certifica el texto y su archivo, no la veracidad causal de lo que afirma el autor.</p><p><a href="datos-guia.json">Datos de esta guía</a> · <a href="auditoria-guia.json">Auditoría literal y cobertura</a> · <a href="https://lemonsushi.com/uploads/vps2/dus-davis/index.html">Reporte de estudio anterior (separado)</a></p><details><summary>Ver los 130 archivos y qué aportaron o por qué no añadieron un paso</summary>'''+coverage_html+'''</details><h3>Lo que no se convierte en tarea</h3><p>Identidad de «creador pequeño», pensar en grande, analogías deportivas y garantías de éxito no se usan como pasos de trabajo: no especifican una acción observable ni un criterio de salida. Los archivos que solo refuerzan una práctica ya representada aparecen en el registro sin fingir que añaden una instrucción distinta.</p><h3>Dudas que siguen abiertas</h3><p>ASR sin timestamps: nombres y jerga como «GV max», «Genevieve Max» o «bands» permanecen como están en las citas; sin audio no se corrigen. Las gráficas ausentes, cifras autobiográficas, efectos de productos y supuestas investigaciones no se verifican aquí. Los umbrales y consejos de frecuencia varían entre vídeos; la guía conserva el contexto y no elige una cifra universal. CTR/CTOR, reglas japonesas y lista oficial de claims prohibidos: sin datos suficientes en el corpus.</p></section></main><footer class="bottom"><a href="#ciclo">Ciclo</a><a href="#riesgos">Riesgos</a><a href="#fuentes">Fuentes</a></footer><div id="status" role="status" aria-live="polite"></div><script>
const announce=(text)=>{const s=document.querySelector('#status');s.textContent=text;s.style.display='block';setTimeout(()=>s.style.display='none',2600)};
document.querySelector('#jump').addEventListener('change',e=>{if(e.target.value)location.hash=e.target.value});
for(const cb of document.querySelectorAll('input[data-key]')){try{cb.checked=localStorage.getItem('dus-guide-'+cb.dataset.key)==='1'}catch{}cb.addEventListener('change',()=>{try{localStorage.setItem('dus-guide-'+cb.dataset.key,cb.checked?'1':'0')}catch{announce('Este navegador no permite guardar las marcas.')}})}
for(const btn of document.querySelectorAll('[data-copy]'))btn.addEventListener('click',async()=>{const text=document.getElementById(btn.dataset.copy).textContent;try{if(!navigator.clipboard)throw Error('fallback');await navigator.clipboard.writeText(text)}catch{const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.top='0';document.body.appendChild(area);area.select();const ok=document.execCommand('copy');area.remove();if(!ok){announce('No se pudo copiar. Selecciona el texto de la plantilla.');return}}announce('Plantilla copiada');btn.textContent='Copiada';setTimeout(()=>btn.textContent='Copiar plantilla',1800)});
</script></body></html>'''
(OUT/'index.html').write_text(html)
print(json.dumps({k:v for k,v in audit.items() if k not in ['checks','coverage']},ensure_ascii=False))
print('HTML',len(html.encode()), hashlib.sha256(html.encode()).hexdigest())
