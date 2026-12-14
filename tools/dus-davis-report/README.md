# Reporte de estudio dus_davis

Respaldo del generador de un artefacto ya publicado, no servicio desplegado.

- Producto: https://lemonsushi.com/uploads/vps2/dus-davis/index.html
- Estado, alcance y huellas: `operations/transcripcion-dus-davis.md`.
- Host: vps-tools. Raíz de trabajo: `/root/dus-davis/`.
- Código operativo: `/root/dus-davis/analisis/build_report.py`.

## Construir y comprobar sin publicar

    python3 /root/dus-davis/analisis/build_report.py

También puede ejecutarse este respaldo desde cualquier cwd en vps-tools: usa rutas absolutas.
Requiere Python estándar y entradas locales preexistentes:

- `transcripts/{01,02,03}/*.txt` (fuentes privadas, solo lectura).
- `analisis/inventario.json` (identificadores, palabras y SHA-256 inicial).
- `analisis/lote-{a,b,c,d}.jsonl` y `lote-{a,b,c,d}-sintesis.json`.
- `analisis/editorial.json` y `analisis/referencia.html` (modelo de layout autorizado).

Salidas: `reporte/index.html`, `reporte/datos-reporte.json`, `analisis/notas.jsonl` y `analisis/auditoria.json`.
No se suben archivos ni se leen credenciales al construir. El script aborta ante falta de cobertura,
registros repetidos, hash de fuente alterado o cita que no sea subcadena exacta del TXT atribuido.
La validación literal no sustituye revisión semántica. Los tiers de lote se conservan como `batch_tier`;
el ranking final se reconcilia globalmente.

## Pruebas

    python3 /root/cacho/tools/dus-davis-report/test_build.py

Cuatro pruebas stdlib con copias aisladas dentro de TMPDIR: compilación reproducible, rechazo de registro
faltante, rechazo de cita no literal y rechazo de fuente alterada. No modifican los originales.

Pruebas realizadas: 130/130 fuentes, 683 referencias literales incluidas síntesis internas, 11 temas,
IDs únicos, enlaces internos resueltos, compilación repetible, JavaScript con `node --check`,
y navegador a 320/390/768/1280 px con todos los paneles abiertos. Filtros, persistencia y enlaces
profundos ejercitados. Solo HTML y JSON se entregan al hosting y al NAS; no el corpus.
