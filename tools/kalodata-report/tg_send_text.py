#!/usr/bin/env python3
"""Entrega verificable de un mensaje de TEXTO a Arturo por la Bot API de Telegram.

Mismo patrón que `tg_send_photo.py` / `tg_send_video.py`: manda por `sendMessage` y **verifica**
la respuesta (ok + message_id), que es la única prueba real de entrega.

Uso:  python3 tg_send_text.py "<texto>" [chat_id]
"""
import json
import sys
import urllib.error
import urllib.request

ENV = '/root/.hermes/profiles/ttchop_robot/.env'
CHAT = '6407630145'          # DM de Arturo
TOKEN_KEY = 'TELEGRAM_BOT_TOKEN'


def token() -> str:
    for line in open(ENV, encoding='utf-8'):
        line = line.strip()
        if line.startswith(TOKEN_KEY + '='):
            return line.split('=', 1)[1].strip().strip('"').strip("'")
    raise SystemExit(f'{TOKEN_KEY} no está en {ENV}')


def send_text(text: str, chat: str = CHAT) -> dict:
    body = json.dumps({
        'chat_id': chat,
        'text': text[:4096],
        'disable_web_page_preview': True,
    }).encode('utf-8')
    req = urllib.request.Request(
        f'https://api.telegram.org/bot{token()}/sendMessage',
        data=body, headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        return {'ok': False, 'error': e.read()[:400].decode('utf-8', 'replace')}


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    res = send_text(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else CHAT)
    ok = res.get('ok')
    mid = (res.get('result') or {}).get('message_id')
    print('ok:', ok, '| message_id:', mid)
    if not ok:
        print('error:', res.get('error') or res.get('description'))
        raise SystemExit(1)
