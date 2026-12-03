# Libro: construir el backend de KMV To-Do List aprendiendo Django

Guía paso a paso para construir el backend que describen las specs mientras aprendes Django, Django Ninja y la integración con Smartsheet. Cada capítulo sigue la metodología del proyecto (SDD): spec, código, prueba y registro.

El código del libro se probó completo el 2026-12-02: `check`, `makemigrations --check` y 64 pruebas en verde. Esa prueba usó SQLite en una copia aparte; en tu equipo corre sobre PostgreSQL.

## Cómo usarlo

- Un capítulo por sesión, en orden: cada uno usa lo del anterior.
- Escribe el código tú, o cópialo y después léelo línea por línea. Las secciones "Aprende" explican lo nuevo.
- Al terminar un capítulo, todas las pruebas deben pasar antes de seguir.
- Si te trabas, vuelve a `00-panorama.md` (el mapa) o a `99-chuleta.md` (comandos y errores).

## Convenciones

- "Archivo completo: `ruta`": reemplaza todo el archivo con el bloque que sigue.
- "Agrega al final de `ruta`": pega el bloque al final, sin borrar nada.
- "En `ruta` agrega": cambio pequeño en un lugar indicado.
- Bloques `cmd`: se escriben en la terminal, desde `backend` y con `(venv)`.
- Aprende: el concepto nuevo. Ojo: el error típico. Comprueba: cómo saber que funcionó.
- Código, modelos, rutas y mensajes de la API en inglés; explicaciones en español (GEN-06).
- Datos de prueba siempre sintéticos: `persona1`, `revisor1`, `@example.com`, `KMV-TEST-0001` (GEN-02).

## Ruta

```text
00 panorama ─► 01 entorno ─► 02 Django básico ─► 03 API y pruebas ─► 04 usuarios y sesión
                                                                          │
     ┌────────────────────────────────────────────────────────────────────┘
     ▼
05 historial ─► 06 plantillas ─► 07 cliente Smartsheet ─► 08 trabajos y responsables
                                                                          │
     ┌────────────────────────────────────────────────────────────────────┘
     ▼
09 checklists ─► 10 revisión QC ─► 11 alertas y muestreo ─► frontend (próximo libro)
```

## Capítulos

- [00 Panorama](00-panorama.md): arquitectura, viaje de una petición, apps, capas y decisiones provisionales.
- [01 Entorno y atajos](01-entorno-y-atajos.md): venv, `.env`, PostgreSQL con `CREATEDB`, superusuarios, rutina diaria y git (PEN-01).
- [02 Django básico](02-django-basico.md): `manage.py`, `settings.py`, migraciones, ORM en el shell y admin.
- [03 API, errores y pruebas](03-api-errores-pruebas.md): Django Ninja, formato de error DJ-09 y primera prueba.
- [04 Usuarios, roles y sesión](04-usuarios-roles-sesion.md): grupos, login con cookie y CSRF, API protegida (SPEC-01, PEN-04).
- [05 Historial](05-historial.md): app `audit`, eventos que no se editan, transacciones (SPEC-05).
- [06 Plantillas](06-plantillas.md): versiones, restricciones, admin con acciones y API (SPEC-02, PEN-05).
- [07 Cliente de Smartsheet](07-smartsheet-cliente.md): token, hojas habilitadas, cliente de sólo lectura y mocks (SPEC-06).
- [08 Trabajos y responsables](08-trabajos-asignaciones.md): vínculo de responsables, permisos, caché, `GET /api/jobs` (SPEC-06, PEN-14).
- [09 Checklists](09-checklists.md): iniciar, marcar, agregar ítems y evidencia (SPEC-03, PEN-06).
- [10 Revisión de QC](10-revision-qc.md): enviar, bandeja, aprobar o devolver y propuestas (SPEC-04, PEN-07).
- [11 Alertas y muestreo](11-alertas-muestreo.md): historial en hora de Lima, marcado rápido y verificación (SPEC-05, PEN-08).
- [99 Chuleta](99-chuleta.md): comandos, ORM, Ninja, mocks, git, atajos y errores frecuentes.

## Progreso

- [ ] 01 Entorno listo y dos superusuarios
- [ ] 02 Práctica de ORM en el shell
- [ ] 03 `/api/health` y primera prueba
- [ ] 04 Login, roles y CSRF
- [ ] 05 Historial
- [ ] 06 Plantillas
- [ ] 07 Lectura de Smartsheet
- [ ] 08 Consulta de trabajos
- [ ] 09 Checklists
- [ ] 10 Revisión de QC
- [ ] 11 Alertas y muestreo

## Después del libro

- Frontend: React con el cliente de API (cookie y CSRF), inicio de sesión, listado de trabajos, checklist y bandeja del revisor (PEN-11). Necesita antes DA-01 (idioma) y DA-02 (librería de componentes).
- Antes del uso real: PEN-09 (respaldos), PEN-10 (seguridad: claves nuevas, `DEBUG` apagado, `ALLOWED_HOSTS`, token propio) y PEN-12 (despliegue con waitress). `python manage.py check --deploy` lista lo que falta.
- PEN-13: Ruff para formato y lint del backend.
