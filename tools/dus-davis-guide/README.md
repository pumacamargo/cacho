# Dus Davis — generador de guía práctica

Respaldo del código y de los tres lotes editoriales. El producto está separado del reporte de estudio.

Entorno e insumos (vps-tools):
- `/root/dus-davis/transcripts/{01,02,03}/*.txt` (130 fuentes, solo lectura).
- `/root/dus-davis/reporte/datos-reporte.json` (extracción auditada, solo lectura).
- Copiar estos scripts a `/root/dus-davis/guia/` y los tres JSON a su subdirectorio `work/`.

Construir y verificar:

    python /root/dus-davis/guia/build_guide.py
    node /root/dus-davis/guia/test_guide.cjs

El generador incorpora las correcciones editoriales sobre los lotes originales, comprueba citas y hashes y produce `index.html`, `datos-guia.json`, `auditoria-guia.json`.
El test usa el playwright-core ya instalado y Chrome del host (rutas explícitas en el archivo), levanta HTTP efímero en loopback, prueba las ocho copias reales del portapapeles, persistencia, enlaces y overflow con paneles abiertos/cerrados; cierra servidor y navegador al terminar. No requiere APIs pagadas.

Publicación y NAS: usar los publicadores restringidos documentados en `operations/transcripcion-dus-davis.md`, únicamente con los tres archivos de salida. No publicar los lotes de trabajo, herramientas, corpus ni secretos. La subida no es parte del generador: requiere la autorización explícita de publicación del usuario. Mantener el destino `dus-davis-guia` separado de `dus-davis`.

Las pruebas literales no prueban causalidad ni verifican audio, políticas o condiciones japonesas; conservar las cautelas de la guía.
