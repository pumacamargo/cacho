# Creator Search Insights — hamaca azul (2026-12-02)

Fuente: Creator Search Insights en el teléfono (Samsung SC-53F vía Pi 5 + adb), cuenta **hamaca azul**.
Pestaña **Suggested**. Extraído por captura de pantalla + lectura visual (la herramienta no expone nodos a `uiautomator`).

## A) Filtro **Content gap** (chip activo)

| Término | Valor | Nota |
|---|---|---|
| fpyショ | 2.48M | — |
| おすすめにのりたい | 1.33M | — |
| fupショ | 807K | — |
| ジviral | 471K | ▲38% |
| 国内 | 247K | ▲750.7% |
| **心に響くかっこいい名言集** | 176K | **del nicho** |
| **inspirational and emotionally resonant quotes** | 137K | ▲30.9% **del nicho** |
| minitour | 51.2K | ▲1,000%+ |
| ディズニーバークのアトラクション… | (cortado) | — |

Observación: con el filtro Content gap la lista mezcla temas fuera del nicho; solo 2 de 9 son de "palabras/reflexiones".

## B) Búsqueda por palabra clave dentro de la herramienta: `quotes`

| Término | Valor |
|---|---|
| **save them dramatic quotes** | **2.3M ▲212.2%** |
| war quotes and sayings | 443K ▲54.6% |
| #quotes | 279K ▲42.3% |
| film quotes | 233K |
| ye quote | 217K ▲1,000%+ |
| eren quotes | 153K |
| great quotes | 111K |
| 5 quotes | 21.3K |
| quotes . | 10.9K |
| quotes of him | 6.6K |

Observación: buscar en inglés devuelve términos en inglés y mucho de anime; sirve pero **no cubre el nicho japonés**.

## Limitación encontrada (importante)

**No se puede escribir japonés en el teléfono por adb**: `input text` solo acepta ASCII (con no-ASCII truena en `InputManagerService`), **no existe** `cmd clipboard` en este Android, y el teclado no tiene japonés instalado (probado: escribir `meigen` no se convierte a 名言).
→ Para buscar términos japoneses hay que **teclearlos en el teléfono** (o instalar un teclado/helper, que sería un cambio en el dispositivo y requiere autorización).

## Pendiente

- Buscar los términos del nicho en japonés: `名言`, `四字熟語`, `心に残る言葉`, `ポエム`, `励まし`, `人生の教訓`.
- Verificar si el buscador interno respeta el filtro **Content gap** (en la vista de resultados los chips desaparecen).
