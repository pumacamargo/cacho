
## Verificar un push de verdad (no con `$?` despues de una tuberia)

**Pitfall que mordio dos veces el 2026-12-04:** al hacer `git push origin main | tail -2` y
luego imprimir `$?`, el codigo de salida que se lee es el de **`tail`**, no el del push. El
resultado es un **"exit 0" falso** que hace creer que subio cuando no subio.

**Como verificarlo bien** (dos formas, cualquiera sirve):

```bash
# 1) sin tuberia: el $? es del push
if git push origin main; then echo "PUSH OK"; else echo "PUSH FALLO"; fi

# 2) comparando los hashes (la prueba definitiva)
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && echo "IGUALES: si subio" || echo "DISTINTOS: NO subio"
```

Nota aparte: el ayudante de credenciales (`git-credential-github-token`) **falla de forma
intermitente** con `fatal: could not read Username for 'https://github.com'`. Un reintento
suele pasar, pero hay que **confirmar** que paso, no asumirlo.
