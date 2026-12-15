# Separar la música de los efectos (SFX) en el audio de un clip de IA

**Qué resuelve:** los clips de video que devuelve kie.ai traen **una sola pista estéreo** con la música del
modelo, el ambiente y los efectos pegados. Para montar con música propia (la regla 8 del manual: *«lay rough
music first»*, se corta al beat) hay que **quedarse con ambiente + efectos y tirar la música**.

## La herramienta exacta: kie.ai ya la tiene

**Modelo `bytedance/seed-audio-1-5-audio-separation`** — parte el audio en **tres pistas** y las etiqueta:

```
POST https://api.kie.ai/api/v1/jobs/createTask
{"model":"bytedance/seed-audio-1-5-audio-separation",
 "input":{"audio_url":"<mp3 o wav, 2–360 s, ≤90 MB>",
          "prompt":"Separate into dialogue, sound effects and ambience, and background music.",
          "output_format":"wav"}}
```

- La respuesta trae `resultUrls` y `resultObject.layers_data` = **`["speaker","sfx","bgm"]`**, en el mismo orden.
  **Se conserva `sfx` (efectos **y ambiente**) y se tira `bgm`.** `speaker` solo importa si hay voz.
- **Solo acepta `audio_url`** (no video): primero `ffmpeg -i clip.mp4 -vn -acodec pcm_s16le -ar 44100 audio.wav`
  y se sube (File Upload de kie o una URL pública).
- **No mandar** campos de otros modelos (`reference_audio_urls`, `reference_image_url`, `video_url`,
  `target_language`): dan error de parámetro.
- **Precio (página del modelo):** 9 créditos por minuto **de pistas de salida** (~$0.045/min); se suman las tres.
  Un clip de 20 s = 60 s de pistas → ~9 créditos. Los fallos no se cobran. *(El precio no lo pude confirmar en
  la página de API — hay que verlo en el recibo de la primera corrida.)*
- **Los enlaces de salida viven 14 días** → descargar y guardar.

## Alternativa local, gratis

- **Bandit v2** (cinematic audio source separation, CASS): devuelve **diálogo / música / efectos** — es el corte
  correcto. Corre hasta en CPU (pico ~643 MB); la **RTX 2060 SUPER** va sobrada. `kwatcharasupat/bandit-v2`,
  pesos en Zenodo 12701995; en Linux `bandit-infer`.
- **ELUATE** (`pip install eluate`): envoltorio sobre Bandit v2, video-in/video-out, descarta la música y
  remuxea. El camino más fácil si no quieres tocar Python.
- **AudioSep / ZeroSep** separan *por descripción* («wind», «door slam») — sirven para **rescatar un efecto
  concreto** cuando el bed sale contaminado, pero no dan un corte limpio música/no-música.

## Lo que NO sirve (y por qué)

- **Demucs, Spleeter, MDX-Net, UVR**: devuelven voces/batería/bajo/**«otros»**, y ese «otros» es *acompañamiento
  musical*, no ambiente de escena. No es el corte que se necesita.
- **FFmpeg con notch / EQ / gates**: la música y los efectos **comparten frecuencias y tiempo**; un filtro solo
  atenúa bandas y deja el ambiente hueco.
- **ElevenLabs `audio-isolation`**: discontinuado en kie **y** es aislador de voz, no separa música de efectos.
- **Suno `ai-music-api/separate-vocals`**: su «instrumental» = música + todo lo no-vocal; está pensado para
  mezclas musicales, no para escenas.

## Cómo verificar que funcionó (obligatorio)

```bash
# espectrograma antes y después (mismas escalas) — el tono sostenido debe caer
ffmpeg -y -i original.wav -lavfi "showspectrumpic=s=1280x480:scale=log:fscale=log" antes.png
ffmpeg -y -i sfx.wav      -lavfi "showspectrumpic=s=1280x480:scale=log:fscale=log" despues.png
# RMS por segundo — los picos de los efectos deben conservarse
ffmpeg -v error -i sfx.wav -af "astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level" -f null -
```

Y escuchar el `sfx.wav` sin melodía. **Que el separador devuelva una pista `sfx` no garantiza que el ambiente
salga intacto:** la calidad depende de cuánto se solapen música y efectos.

## El método del manual (sin verificar)

El manual («The Pipeline», DYYHOANG) resuelve esto con una **reedición de audio sobre el propio clip**:
*«Edit @CLIP audio only. Remove the background music. Keep dialogue, lip sync, ambience and effects.»*
**No está probado** en este pipeline y depende de que el modelo separe su propia pista. Los caminos de arriba
son independientes y reproducibles.

## Fuentes (consultadas 2026-12-15)

- https://docs.kie.ai/market/bytedance/seed-audio-1-5-audio-separation · https://kie.ai/seed-audio-1-5
- Bandit v2: https://github.com/kwatcharasupat/bandit-v2 · https://arxiv.org/abs/2407.07275 · Zenodo 12701995
- ELUATE: https://pypi.org/project/eluate/ · AudioSep: https://github.com/Audio-AGI/AudioSep
- Demucs: https://github.com/facebookresearch/demucs · Spleeter: https://github.com/deezer/spleeter
- Informe completo del researcher: `/root/research/gaviota-separacion-audio.md`
