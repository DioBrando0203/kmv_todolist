# Tareas en curso

Lista viva de lo que pide el usuario. Léela al empezar cada sesión y marca lo que termines.

Leyenda: `[ ]` pendiente, `[~]` en curso, `[x]` hecho y verificado, `[?]` duda abierta.

Cuando llega un pedido nuevo:

1. Anótalo primero en "Pedidos, tal como llegaron", con la frase exacta y la fecha. Sin nombres, correos ni rutas personales.
2. Conviértelo en una tarea con número de sección (§) y, si es una mejora del sistema, en un PEN del [roadmap](README.md).
3. No borres pedidos descartados: táchalos (`~~texto~~`) y explica por qué.

## Pedidos, tal como llegaron

- **2026-12-08:** "Revisa documentacion y el proyecto, si te fijas bien hay una preferencia en docs por el backend, se q hay para el front pero me gustaria q este acomodado como de mi repo [landing-atlas]" (ver §1 y §2).
- **2026-12-08:** "solo revisa de momento no realices cambios" (ver §1).
- **2026-12-08:** "[copia local de landing-atlas] solo quiero seguir las mismas instrucciones de codigo q ese proyectom no borres mas , es solo para el frontend q ahora esta feo" (ver §3).
- **2026-12-08:** "si dale, ls colores dependen del logo, el cual creo q es balnco con naranaja, ahi esta en el proyecto, pero puedes tomar referencia negro para restaltar algunas cosas, o el modo oscuro, continua cn todo" (ver §3).
- **2026-12-08:** "de momento mejora y reorganiza la docu y borra lo q no es necesario" (ver §2).
- **2026-12-08:** "borra lo innecesario" (ver §4).
- **2026-12-08:** "revisa los patrones para el consumo del api de smartsheet" (acompañado de una explicación de otra conversación sobre Cache-Aside y técnicas para consumir menos recursos) (ver §5).
- **2026-12-08:** "ok agrega dale go a la docu" (ver §5).
- **2026-12-08:** "Agregar tarea - Es demasiado formal, el check list en general lo es [captura de pantalla] Toda la vista en general es muy incomoda y formal para los diseñadores q solo necesitan abrir y tachar lo q ya hicieron , en general hay muchas opciones para bajar o desplegar simplemente debe haber  un campo de comentarios , ademas del nombre de la \"tarea\" y un cuadrito para tachar si ya está, opcionalmente se deberia cargar algun archivo y ya , no se debe dar de baja una tarea ni dar motivos ni nada, es suficiente con un comentario y listo , tampoco es necesario agregar el tipo ni decir q es obligatorio o requiere evidencia osea solo es una lista de cosas que deben revisar, nada más, q [revisor de QC] debe mandar para q todos se fijen , una plantilla general o algo, y os demas dependiendo de su proyecto pueden agregar algo mas q hallan revisado , o comentar q cosa no entraba en lo suyo y o adjuntar imagenes de sus pruebas si tienen dudas y ella incluso deberia poder responder ese comentario con una seccion de respuesta tmbn mostrar una imagen adjunta opcional" (ver §6).
- **2026-12-08:** "o para ahorrarnos codigo o tokens lo de [revisor de QC] simplemente podria ser texto , en rojo o resaltado y su imagen q cargue o archivo simplemente se adjunta al q ya existe" (ver §6).
- **2026-12-08:** "simplemente no gastes tokens y ordenes en borrado, solo en formas de usar con lo q ya tenemos y trabajemos" (ver §6).
- **2026-12-08:** "SOLO RECUERDA ACLARAR TODO EN DOCS" (ver §6).

## Tareas

### §1 Revisar la documentación y el proyecto

- [x] Comparar la documentación del backend y del frontend: el backend tenía el libro (capítulos 00 a 13) y el frontend sólo guías sueltas.
- [x] Revisar las reglas del frontend por búsqueda: todas se cumplían. Se encontraron docs desactualizados y tildes dañadas.
- Verificación: sólo lectura; sin cambios.

### §2 Reorganizar la documentación como el proyecto de referencia

- [x] Estructura por carpetas: contexto, arquitectura (con página propia del frontend), base de datos, tecnologías, calidad, despliegue, decisiones, roadmap y bitácora.
- [x] Fusionar y borrar los docs repetidos o vencidos (ver la bitácora del 2026-12-08).
- [x] Corregir los datos desactualizados del frontend y las tildes dañadas.
- [x] Actualizar las referencias de `AGENTS.md`, `README.md`, `frontend/README.md`, el libro y las specs.
- Verificación: búsqueda de enlaces rotos y de nombres de archivos borrados; sólo Markdown, sin cambios de código.

### §3 Rediseñar el frontend con las convenciones del proyecto de referencia

- [x] Leer el proyecto de referencia y decidir qué se toma (ADR-16).
- [ ] Instalar Tailwind CSS v4 desde Windows y crear el archivo padre de estilos con la paleta del logo (PEN-16).
- [ ] Migrar las pantallas, empezando por el checklist del diseñador, y agregar los comentarios de cabecera.
- [?] Fuentes: las del proyecto de referencia o las del sistema (DA-13).
- Estado: en pausa por el pedido "de momento mejora y reorganiza la docu".

### §4 Borrar lo innecesario fuera de la documentación

- [x] Borrar `backend/smartsheet/` y `backend/checklists/jobs/`, que sólo tenían `__pycache__` del piloto (B-11).
- [x] Borrar `frontend/src/assets/hero.png` y la carpeta `frontend/public/` (`icons.svg` y `favicon.svg`, el logo de Vite), restos de la plantilla sin uso: `index.html` no enlaza ningún ícono.
- Se conserva `backend/kmv_antes_del_libro.dump`: es el respaldo de la base anterior al libro (ignorado por git) y no se borra sin confirmación.
- Verificación: búsqueda sin referencias a los archivos borrados ni importaciones de las carpetas del piloto.

### §5 Patrones de consumo de la API de Smartsheet

- [x] Revisar contra el código la explicación recibida: era correcta y faltaban el filtro por estado, el detalle de una fila, la respuesta parcial y la resolución de responsables por lotes.
- [x] Documentar los patrones en uso (AR-10 a AR-20), los límites y las mejoras en arquitectura.
- [x] Registrar PEN-17 y la trampa B-19.
- [ ] Implementar PEN-17 cuando el usuario lo pida, empezando por servir el último dato bueno ante fallas.

### §6 Checklist simple (PEN-18)

- [x] Cada tarea: nombre, casilla, comentario y archivo opcional, todo a la vista y sin menús desplegables.
- [x] Quitar de la pantalla «No aplica», motivos, tipo, «Obligatoria», «Requiere evidencia» y el retiro de evidencia. El backend ya no exige evidencia para marcar ni obligatorias para enviar.
- [x] Agregar tarea pide sólo el nombre (sección «Tareas agregadas»). En plantillas, sólo sección, tarea y ayuda.
- [x] Respuesta del revisor de QC: texto en rojo con «Respuesta de QC:» y su archivo adjunto a la misma lista de la tarea, reutilizando `Evidence`.
- [x] Aclararlo en docs: SPEC-02, SPEC-03, SPEC-04, MD-11, MD-12, MD-16, contexto (uso y RQ-04, RQ-06), guía del frontend, diagramas, API, E2E-03, DJ-05, B-14, libro, PEN-03, PEN-06 y PEN-18.
- [ ] Correr en Windows, desde `backend` con `(venv)`: `python manage.py check`, `python manage.py makemigrations --check --dry-run` y `python manage.py test`. Desde Linux no se ejecuta Django (B-12).
- [ ] Ver en navegador el recorrido del diseñador y la respuesta del revisor (E2E-03).
- No se borró lo que quedó sin uso (campos, endpoint de retiro, textos y estilos), por el pedido "no gastes tokens y ordenes en borrado".
- Verificación: sintaxis de los archivos Python tocados; `pnpm lint` y `pnpm build` correctos en una copia de `frontend` (B-14); búsquedas de reglas del frontend sin hallazgos.
