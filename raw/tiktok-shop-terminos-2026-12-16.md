---
source_url: https://seller-jp.tiktok.com/university/essay
ingested: 2026-12-16
sha256: 36eb10d9e9560286aafccad21e3ac3bed7e15f5190cb0878cf706795f628e8a7
owner: hermes
---

# Términos y políticas del seller de TikTok Shop JP — captura 2026-12-16

Fuentes inmutables (no se editan). Los textos completos están en `raw/tiktok-shop-terminos-2026-12-16/`,
extraídos con `curl` (User-Agent de navegador) y limpiados de HTML; la página que los interpreta y los cita
es [[tiktok-shop-seller-cumplimiento]].

**Síntoma de la captura**: la primera pasada devolvió 12 caracteres en dos páginas (una página de anti-bot
de React). **Esas dos no están**: `出品ポリシー` y `禁止商品と対象外商品` — hay que abrirlas en un navegador
real. El resto se bajó completo sin login.

| Archivo | Documento | Versión en el encabezado | sha256 (inicio) |
|---|---|---|---|
| `seller-terms.txt` | TIKTOK SHOP販売者利用規約 (contrato del seller) | 2026.05.07 | `36eb10d9` |
| `use-sale.txt` | TikTok Shop利用及び販売規約 | — | `83766886` |
| `ship-policy.txt` | Order Shipping Policy | 06/10/2026 | `f04b302d` |
| `return-policy.txt` | キャンセル・返品・返金（JP L2L） | — | `660c9648` |
| `content-policy.txt` | Content Policy | 06/16/2026 | `3952737e` |
| `aigc-1.txt` | AIGC コンテンツガイドライン | 2026/07/09 | `83bacf8a` |
| `aigc-2.txt` | AI生成コンテンツ（AIGC） | 2026/03/31 | `11c9a4bf` |
| `ip-policy.txt` | TikTok Shop知的財産ポリシー | — | `ba4e3be2` |
| `restricted.txt` | Restricted Products | 11/18/2026 | `61403082` |
| `fees.txt` | 販売手数料（現行販売手数料率） | 2026/12/07 | `f58453e1` |
| `caa-shirt.txt` | 消費者庁 — 家庭用品品質表示法, シャツ | — | `e9250a44` |
| `caa-faq-fiber.txt` | 消費者庁 — FAQ 繊維製品 | — | `03b30e9e` |

Los `knowledge_id` de cada página del seller están en los enlaces internos del propio HTML; las de la
消費者庁 son páginas estáticas (`caa.go.jp`).

## Relaciones

- Interpretación, cifras y checklist: [[tiktok-shop-seller-cumplimiento]].
- Proyecto al que sirven: [[proyecto-lemon-sushi]].
