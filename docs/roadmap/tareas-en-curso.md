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
- **2026-12-08:** "puedes comitear ?" (ver §6: el commit se hace desde Windows, B-12; el usuario lo hizo y subió los cambios).
- **2026-12-08:** "empieza el desarrollo y mejoras visuales ya pushie" (ver §3).
- **2026-12-08:** "yap si funciona, pero todo lo q es diseño para la vista de diseñadores en el checklist borralo esta orrible usaremos otra cosa si es posible instalare de shdcn" (ver §3; "si funciona" respondía a la falta de acceso de las cuentas: el código de sesión no había cambiado).
- **2026-12-08:** "si necesito q borres todo lo q es diseño y tal vez componentes q no tengan sentido," (ver §3).
- **2026-12-08:** "porque lo veo muy desorganizado el css y todo no esta organizado ni separado en archivos o carpetas" (ver §3).
- **2026-12-08:** "dale ps, ademas dime el api ya esta cierto?" ("dale" aprueba preparar shadcn/ui con el naranja del logo como color principal y los componentes en `src/ui/`; ver §3. Lo del API se respondió con el estado de los pendientes, sin cambios de código).
- **2026-12-08:** "ok si el api ya esta todo entonces, arma un json o formato para probar y cargar a mi postman localmente, ademas en el diseñoten en cuenta q para un comentario o un archivo cargado no es necesario un boton guardar, simplemente se refleja y listo, evitemonos pasos extra, siempre dinamico, ademas es la cosita de tachar una cosa q indica q ya se terminò algo para q lo tengas en cuenta avanza y voy probando shad" (ver §3).
- **2026-12-08:** "npx shadcn@latest add sidebar-03 usa ese sidebar" (ver §3).
- **2026-12-08:** "olvidate de la palabra calidad y esas cosas, simplemente es un todolist q obviamente usaremos para ello," (ver §3).
- **2026-12-08:** "bueno el unico "revisor" de moemento seria [revisor de QC], ya puedo probar el back y el front?" (por ahora hay un solo revisor; se respondió con los pasos para probar en Windows, E2E-01 a E2E-05).
- **2026-12-08:** "[texto de la pantalla de un proyecto] cada vez q lleno algo ahi se recarga quita eso" (ver §3 y B-21).
- **2026-12-08:** "claro, evita agregar palabras tambien tiepo comentarios obvias , mejor no agregues nada o simplemente crea en el codigo algo como un comentario pero solo la variable sin dato" (ver §3).
- **2026-12-08:** "No debe existir un punto de guardado y cierre no seas asi p , el diseñador no cierra , solo llena todos los puntos y avisa en un boton q ya se terminò y listo, claro la barra de tareas igual se va llenando" (ver §3). A la pregunta de si sigue modificando después del botón respondió "pon QC y listo , q siga modificando" y luego corrigió "q no pueda modificar digo".
- **2026-12-08:** "los trabajos se deben poder seguir viendo, lo q no se debe poder hacer es modificar hasta esperar un aviso de [revisor de QC], o reviewer q esta bien , no va a desareper de la vista principal del diseñador de momento" (ya funciona así: la lista y el detalle sólo filtran por el estado de Smartsheet; se aclaró en SPEC-03 punto 7).
- **2026-12-08:** "o agregar otra opcion en el sidebar del diseñador de los proyectos q no se han completado su tarea", luego "o al contrario" y luego "el principal los q faltan y otra vista con los q ya estan y otros con los q raizao reviewer pusieron q esta mal" (ver §3; SPEC-06 punto 8).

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
- [x] Instalar Tailwind CSS v4 (el usuario lo instaló en Windows).
- [x] Primer rediseño con clases propias: descartado por el usuario el mismo día.
- [x] Borrar todo el diseño: `styles/base.css`, `app/shell.css`, `features/checklists/checklist-layout.css`, las clases de `app.css` y los 211 atributos `className` de 23 componentes (queda sólo `sr-only`). Quedan `styles/app.css` (Tailwind) y `styles/tokens.css` (paleta).
- [x] Revisar componentes sin sentido: no se borró ninguno. Todos tienen lógica: los pares página y panel (`JobsPage` y `JobList`, `InboxPage` y `ReviewInbox`, entre otros) existen para cargar cada pantalla al abrirla, y `BrandLogo` es el logo que usan el inicio de sesión y el marco.
- [x] Registrar shadcn/ui como ADR-17 y rehacer la receta P-11.
- [x] Configurar shadcn/ui: `components.json`, alias `@/`, `src/lib/utils.ts`, Tailwind completo en `app.css`, tema con la paleta del logo en `tokens.css` y excepción de lint para `src/ui/` (B-20). Probado en una copia con 9 componentes de ejemplo, que no se copiaron al proyecto.
- [ ] El usuario instala las dependencias desde Windows: `pnpm add class-variance-authority cn lucide-react radix-ui shadcn tw-animate-css`.
- [x] Colección de Postman para probar la API en local: `docs/calidad/kmv-todolist.postman_collection.json` (52 peticiones; sesión y CSRF automáticos; sin contraseñas guardadas).
- [x] Checklist con shadcn/ui y sin botón de guardar: casilla que tacha al instante, comentario con Enter o al salir del campo, archivo al elegirlo, tarea agregada con Enter; respuesta de QC en rojo.
- [x] Con shadcn/ui también: marco (barra lateral negra con el logo), inicio de sesión, lista y detalle de trabajos, `QueryState`, `Pagination` y `RouteStates`.
- [x] Menú lateral con el bloque `sidebar-03` de shadcn/ui (`app/AppSidebar.tsx`): secciones Calidad y Administración según el rol; se oculta con un botón y en móvil se abre como panel.
- [x] Textos de pantalla sin calidad, QC ni checklist: «Lista de tareas», «Revisor», «Respuesta del revisor:», «Revisión»; también los mensajes de error.
- [x] Quitar íconos de botones con texto y dar fondo suave al encabezado de la tabla, como piden las reglas de diseño del usuario.
- [x] Quitar la recarga al tachar, comentar o adjuntar (B-21).
- [x] Textos de ayuda de los campos vacíos (`newTask`, `comment`, `reply`, `commentsHint` = `''`), con `aria-label` aparte; sin comentarios de código obvios.
- [x] Botón del diseñador «QC», suelto y sin tarjeta de formulario; después de pulsarlo no puede modificar (regla del backend sin cambios).
- [x] Vistas del diseñador en el menú: Proyectos (los que faltan), Listos (en QC o aprobados) y Por corregir (devueltos). Filtro `qc` en el backend con prueba (SPEC-06 CA-09).
- [ ] Ver en navegador el checklist del diseñador y del revisor (E2E-03), en escritorio y móvil.
- [ ] Rehacer con shadcn/ui: bandeja de revisión, propuestas, plantillas, usuarios, hojas y pendientes por persona.
- [x] Fuentes: del sistema por ahora (DA-13).
- Verificación: en una copia de `frontend` (B-14), `pnpm lint` y `pnpm build` correctos y `node --test tests/queryState.test.ts` con 2 de 2; sin hexadecimales fuera de `tokens.css`.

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

### ?7 Revisar el avance actual

- [x] Revisar documentaci?n, archivos principales y estado local; comunicar pendientes y l?mites de la revisi?n.
- Verificaci?n: lectura y consulta de Git; sin ejecutar pruebas ni iniciar servidores.
