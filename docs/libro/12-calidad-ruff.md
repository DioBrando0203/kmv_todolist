# 12 Calidad con Ruff

Objetivo: que el formato y los errores típicos de Python se revisen solos antes de cada commit (PEN-13).

## Spec primero

- PEN-13 pide formato y lint en el backend. Se usa Ruff para las dos cosas.
- Las pruebas siguen con el runner de Django (`python manage.py test`). pytest-django no hace falta: `TestCase` ya cubre todo lo del libro.
- Nueva regla DJ-13 en `docs/reglas/REGLAS.md`: "`ruff format .` y `ruff check .` sin errores antes de cada commit". Agrégala antes de seguir (SDD).

## Lint y formato

```text
ruff check .     lint: busca errores probables (imports sin usar, variables sin definir,
                 imports desordenados, sintaxis vieja) y los arregla si se puede con --fix
ruff format .    formato: reescribe espacios, comillas y saltos de línea con un estilo fijo
```

Aprende: el lint encuentra problemas; el formato sólo cambia la apariencia. Con un formato fijo, `git diff` muestra cambios reales y no peleas de espacios.

## Paso 1: instalar

```cmd
python -m pip install ruff
python -m pip freeze > requirements.txt
```

Ruff es un solo programa, escrito en Rust: revisa todo el backend en menos de un segundo.

## Paso 2: la configuración

Archivo completo: `backend/pyproject.toml`

```toml
[tool.ruff]
line-length = 120
target-version = "py314"
extend-exclude = ["*/migrations/*", "venv"]

[tool.ruff.lint]
select = ["E", "W", "F", "I", "B", "UP", "DJ"]

[tool.ruff.lint.isort]
known-first-party = ["accounts", "audit", "checklists", "common", "config", "jobs", "qc_templates"]
```

Aprende:

- `pyproject.toml` es el archivo estándar de configuración de herramientas de Python. Ruff lo busca solo.
- `line-length = 120`: las líneas del libro llegan hasta ahí.
- Las migraciones se excluyen: las genera Django y no se editan (DJ-03).
- Reglas elegidas:
  - `E` y `W`: estilo básico (pycodestyle).
  - `F`: errores reales (Pyflakes): imports sin usar, nombres sin definir.
  - `I`: orden de imports (isort): primero Python, luego librerías, luego el proyecto.
  - `B`: trampas frecuentes (bugbear), como `def f(x=[])`.
  - `UP`: sintaxis moderna para Python 3.14 (`datetime.UTC`, `str | None`).
  - `DJ`: reglas de Django, por ejemplo que cada modelo tenga `__str__`.
- `known-first-party` le dice a isort cuáles son tus apps, para ponerlas en el último grupo.

## Paso 3: la primera pasada

```cmd
ruff check .
```

La primera vez aparecen avisos en archivos que no escribiste tú o que se tocaron a mano. Lo esperable, con el código del libro:

- `accounts/models.py` y `accounts/admin.py` (escritos antes del libro): `W291` espacio al final de una línea, `W292` falta el salto de línea final, `I001` imports desordenados.
- `checklists/schemas.py`: `I001`, según dónde pusiste `from django.utils import timezone` en el capítulo 11.

Los marcados con `[*]` se arreglan solos:

```cmd
ruff check --fix .
ruff check .
```

La segunda corrida debe decir `All checks passed!`. Si queda alguno, el mensaje dice archivo, línea y código. `ruff rule F401` explica cualquier código.

Ahora el formato:

```cmd
ruff format .
python manage.py test
```

`ruff format` reescribe unos 18 archivos la primera vez, casi siempre para juntar en una línea lo que el libro partió en dos. No cambia lo que hace el código, y las pruebas lo confirman.

Ojo: corre el formato en un commit propio (`style: ruff format`), separado de cualquier cambio real. Así `git log` deja claro que ese commit no cambió nada de comportamiento.

## Paso 4: la rutina

Antes de cada commit, desde `backend` con `(venv)`:

```cmd
ruff format .
ruff check .
python manage.py test
```

En VS Code, la extensión "Ruff" (de Astral) subraya los avisos mientras escribes. Para formatear al guardar, en la configuración de VS Code busca "Format On Save" y elige Ruff como formateador de Python.

Aprende: `# noqa: E501` al final de una línea silencia ese aviso en esa línea. Úsalo poco y sólo con una razón; casi siempre conviene arreglar el código.

## Terminado cuando

- [ ] `ruff check .` dice `All checks passed!` y `ruff format --check .` no propone cambios.
- [ ] `python manage.py test` en verde después del formato.
- [ ] DJ-13 en `REGLAS.md`, PEN-13 terminado, bitácora y dos commits: `chore: ruff` (configuración y arreglos) y `style: ruff format`.
