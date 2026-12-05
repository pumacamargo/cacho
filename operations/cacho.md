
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

## Editar un documento: guardar el archivo, no solo la variable

**Pitfall que mordio cuatro veces el 2026-12-04:** un script de Python que hace
`s = open(p).read()` y luego `s = s.replace(...)` **no cambia nada en disco** hasta que se
escribe: `open(p, "w").write(s)`. Sin esa linea, el script puede imprimir "actualizado" y el
archivo quedar **igual**. El commit entonces solo lleva `log.md` y parece que si se documento.

**Reglas para no repetirlo:**

1. Terminar siempre con `open(p, "w").write(s)` — y comprobar que esta ahi antes de correrlo.
2. Usar `assert` en los anclajes: `assert viejo in s, "no encontre el texto"`. Asi, si el texto
   cambio, el script **falla ruidosamente** en vez de no hacer nada.
3. **Verificar despues de escribir**, no confiar en el mensaje del script:
   `grep -c "<algo de lo nuevo>" archivo` y `git diff --numstat -- archivo`.
4. **Verificar que el commit traiga el archivo**: `git show --stat --oneline <commit>` — si solo
   sale `log.md`, el cambio del documento no entro.

## Copiar un skill a otro perfil: la copia se queda vieja sola

El perfil de un agente implementador tiene **su propia carpeta de skills**
(`~/.hermes/profiles/<nombre>/skills/<categoria>/<skill>/`). Un skill que vive en el perfil
principal **no llega** al implementador: hay que **copiarlo**, o el implementador repite los
errores que el skill existe para evitar.

Y la copia **se queda vieja sola**: si el skill principal se edita despues (aqui paso un minuto
despues, con cinco lecciones nuevas), la copia del perfil ya no lo refleja. Entonces:

- **Copiar antes de delegar** trabajo de ese dominio, no una vez para siempre.
- **Confirmar por hash**, no por fecha ni por "lo copie": `sha256sum` de los dos `SKILL.md` debe
  coincidir. Una fecha parecida no prueba nada.
- Si difieren, **volver a copiar** y re-verificar. En Cacho el caso real: el principal quedo en
  333 lineas y la copia en 313 — cinco lecciones por detras.
