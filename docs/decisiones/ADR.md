# Decisiones de arquitectura

Formato: contexto, decisión, consecuencias. Una decisión sólo se reemplaza con otra que la cite.

## ADR-01 Proyecto aparte y local

Fecha: 2026-12-01. Estado: vigente.
Contexto: el procesador de Smartsheet y su panel corren en Railway; esta herramienta es interna del equipo de diseño y se quiere local.
Decisión: proyecto independiente en su propia carpeta, sin compartir código ni base con `permisos_smartsheet` ni `gis_permisos`. Corre en un equipo Windows de la oficina.
Consecuencias: despliegue, respaldos y seguridad son responsabilidad propia (PEN-09, PEN-10, PEN-12). Si el equipo se apaga, la herramienta no está disponible.

## ADR-02 Django en el backend

Fecha: 2026-12-01. Estado: vigente.
Contexto: se necesitan usuarios, roles, permisos y un panel de administración desde el inicio. FastAPI obligaba a construir todo eso; Django lo trae probado.
Decisión: Django 6.1. El admin de Django sirve al administrador y, al inicio, para editar plantillas.
Consecuencias: un framework distinto al de los otros proyectos del usuario (FastAPI); a cambio, login, sesiones, grupos, permisos, migraciones y admin listos.

## ADR-03 React + TypeScript + Vite con pnpm en el frontend

Fecha: 2026-12-01. Estado: vigente.
Contexto: el usuario ya domina React y TypeScript; marcar ítems, adjuntar evidencia y revisar pide una interfaz ágil.
Decisión: React + TypeScript + Vite, gestionado con pnpm. Las pantallas de uso diario van en React; la administración, en el admin de Django.
Consecuencias: dos proyectos y dos builds; el contrato de la API debe mantenerse sincronizado.

## ADR-04 PostgreSQL con JSONB para lo variable

Fecha: 2026-12-01. Estado: vigente.
Contexto: varios usuarios escriben a la vez y se espera crecer; los tipos de ítem cambiarán con el tiempo.
Decisión: PostgreSQL desde el inicio (no SQLite). Lo estable va en columnas normales; la configuración y la respuesta propias de cada tipo de ítem, en JSONB (MD-07, MD-11).
Consecuencias: instalar y respaldar PostgreSQL en el equipo local; agregar un tipo de ítem no exige tabla nueva.

## ADR-05 Django Ninja para la API

Fecha: 2026-12-01. Estado: vigente; toda la API usa Django Ninja.
Contexto: el usuario conoce FastAPI; Django REST Framework es más verboso.
Decisión: Django Ninja, con sintaxis tipo FastAPI y esquemas con tipos.
Consecuencias: routers por app en `api.py` y esquemas en `schemas.py` (AR-04).

## ADR-06 Sesión de Django y mismo origen

Fecha: 2026-12-01. Estado: sesión, CSRF y cliente de React implementados. Despliegue pendiente (PEN-12).
Contexto: app interna con navegador; los tokens JWT en el navegador son más frágiles y complejos.
Decisión: cookie de sesión httpOnly con CSRF. En desarrollo, el proxy de Vite; en despliegue, el build de React servido desde el mismo origen que la API.
Consecuencias: sin CORS ni almacenamiento de tokens en el navegador. El frontend debe enviar `X-CSRFToken` en cada escritura.

## ADR-07 Modelo de usuario propio desde el inicio

Fecha: 2026-12-01. Estado: vigente.
Contexto: cambiar el modelo de usuario después del primer `migrate` obliga a rehacer la base.
Decisión: `accounts.User` hereda de `AbstractUser`, sin campos propios por ahora; `AUTH_USER_MODEL = "accounts.User"`; registrado en el admin con `UserAdmin`.
Consecuencias: se le pueden agregar campos más adelante con una migración normal.

## ADR-08 Roles con grupos de Django

Fecha: 2026-12-01. Estado: vigente; grupos expuestos en la sesión y aplicados en trabajos y QC.
Decisión: grupos `Designer` y `Reviewer`; los permisos se asignan al grupo, no a la persona. El superusuario administra usuarios.
Consecuencias: agregar un rol (por ejemplo, líder de equipo) es crear un grupo y ajustar las reglas de acceso.

## ADR-09 Plantillas versionadas con copia en cada checklist

Fecha: 2026-12-01. Estado: vigente; implementado en `qc_templates` y `checklists` (capítulos 06 y 09 del libro).
Contexto: la plantilla debe poder cambiar sin alterar lo que un diseñador ya está haciendo ni lo que ya se aprobó.
Decisión: cada cambio publicado es una `TemplateVersion` nueva e inmutable; al crear un checklist se copian sus ítems (MD-05, MD-11).
Consecuencias: duplicación de texto controlada; los checklists viejos se leen tal como fueron.

## ADR-10 Historial inmutable

Fecha: 2026-12-01. Estado: vigente; implementado en `audit.Event` (capítulo 05 del libro).
Contexto: el revisor necesita confiar en quién hizo qué y cuándo.
Decisión: tabla `audit.Event` de sólo inserción, escrita en la misma transacción que el cambio (MD-15, MD-19).
Consecuencias: nada se borra; las correcciones son eventos nuevos.

## ADR-11 Sin integración con Smartsheet

Fecha: 2026-12-01. Estado: reemplazada por ADR-13.
Contexto: principio del usuario: no reemplazar herramientas ni obligar a cambiar hábitos; Smartsheet sigue siendo la fuente de verdad. La app es local.
Decisión: el trabajo guarda una referencia de texto (Stable ID o número de proyecto). La app no llama a Smartsheet.
Consecuencias: funciona sin internet; no hay sincronización automática. Una integración futura necesitaría un ADR nuevo.

## ADR-12 Configuración en `.env` con python-dotenv

Fecha: 2026-12-01. Estado: vigente.
Decisión: `config/settings.py` carga `backend/.env` y lee secretos y conexión con `os.environ`. El `.env` no se versiona.
Consecuencias: el arranque falla con `KeyError` si falta una variable obligatoria, en lugar de usar un valor inseguro.

## ADR-13 Lectura directa de Smartsheet desde Django

Fecha: 2026-12-02. Estado: lectura directa implementada y verificada en el piloto. Reemplaza ADR-11.
Contexto: los proyectos, los responsables y su estado ya se gestionan en Smartsheet. El equipo necesita consultarlos desde el To-Do List y entrar al checklist del trabajo.
Decisión: Django usa un token de acceso del backend para leer directamente la API oficial de Smartsheet. Se habilitan hojas y columnas específicas. La app expone su propio listado y detalle. El proyecto se agrupa usando su referencia de negocio y el QC se vincula por hoja y fila.
Consecuencias: PostgreSQL guarda las cuentas, vínculos de responsables, checklists e historial de QC. La consulta necesita conexión a Smartsheet. `permisos_smartsheet` aporta una referencia de implementación, y el To-Do List funciona sin sus endpoints, sin `gis_permisos` y sin Railway.

## ADR-14 HTTP sin cifrar dentro de la red de la oficina

Fecha: 2026-12-03. Estado: propuesta; confirmar con quien administre la red antes del uso real (PEN-10, PEN-12).
Contexto: la app se sirve con waitress desde un equipo de la oficina y sólo se usa dentro de la red interna (ADR-01, AR-07). Un certificado HTTPS exige un nombre de dominio y una autoridad de confianza que hoy no existen.
Decisión: HTTP simple en el puerto 8000, sin salida a internet. `DJANGO_HTTPS=1` activa las cookies `Secure` cuando haya un certificado delante de waitress.
Consecuencias: `check --deploy` deja cuatro avisos aceptados (`security.W004`, `W008`, `W012` y `W016`). Quien tenga acceso a la red podría leer el tráfico, incluida la cookie de sesión. Si la red no es de confianza o se pide HTTPS, esta decisión se reemplaza con otra que la cite.

## ADR-15 Backend con la estructura del libro

Fecha: 2026-12-03. Estado: vigente. Reemplaza la estructura del piloto de SPEC-06 (paquetes `smartsheet/` y `checklists/jobs/`, alias en `accounts`). ADR-13 sigue vigente.
Contexto: el libro (`docs/libro`) y el piloto implementaron la sesión y la consulta de Smartsheet con estructuras distintas. Mantener las dos obligaba a elegir en cada cambio.
Decisión: el backend sigue el libro. App `jobs` con el cliente en `jobs/smartsheet/`, hojas habilitadas en la base (`SourceSheet`, editable en el admin) y nombres vinculados en `AssigneeLink`. Paquete `common/` para errores y ayudas de prueba. El repo llegó al capítulo 08 con esta decisión y hoy está en el capítulo 11; lo demás se agrega siguiendo el libro.
Consecuencias: las hojas ya no se configuran con `SMARTSHEET_SHEETS`. Las migraciones aplicadas del piloto se conservan (DJ-03): `jobs.0003` copia los alias y `accounts.0004` elimina su tabla. Cambia el contrato de la API (CSRF con cuerpo, listado sin paginación, detalle por `sheet_id` y `row_id`), reflejado en SPEC-01, SPEC-06 y SPEC-07. Detalle en la bitácora del 2026-12-03 15:09 y en B-10 de `docs/calidad/fallos-y-trampas.md`.

## ADR-16 Estilos del frontend con Tailwind CSS v4 y convenciones del proyecto de referencia

Fecha: 2026-12-08. Estado: aceptada, sin implementar. Resuelve DA-02.
Contexto: el usuario considera que el frontend se ve mal. Los estilos son CSS propio repartido en cuatro archivos, con nombres de clase sueltos y sin un sistema común de botones y paneles. El usuario pidió seguir las mismas instrucciones de código de su proyecto `landing-atlas` (Next.js con Tailwind CSS v4 configurado desde CSS; repositorio privado, copia local en `Share\landing-atlas-main`). Las reglas anteriores prohibían Tailwind sin preguntar; el usuario lo aprobó el 2026-12-08.
Decisión: Tailwind CSS v4 con `@tailwindcss/vite`, sin `tailwind.config.js`. Un archivo padre de estilos define en `@theme` la paleta tomada del logo de KMV (naranja y blanco, grises neutros y negro para resaltar o para un futuro modo oscuro), las fuentes y las sombras, y compone con `@apply` las clases reutilizables (`.btn`, `.btn-primary`, `.btn-secondary`, `.card`, `.eyebrow` y el contenedor de página). Los colores siguen viviendo sólo en `styles/tokens.css`. De ese proyecto también se toman el comentario de cabecera en cada componente, la regla de no usar emojis y la de no reestructurar sin pedido. Se conservan Vite, pnpm, las capas de `src/` y los textos en `i18n/es/`, que cumplen el papel de su archivo de contenido.
Alternativas: mantener el CSS propio (no tiene un sistema común); una librería de componentes como Fluent 2, propuesta en DA-02 (contradice la regla de no usar librerías de interfaz y el estilo propio del usuario); CSS Modules (duplica lo que Tailwind resuelve).
Consecuencias: dos dependencias de desarrollo nuevas (`tailwindcss` y `@tailwindcss/vite`), instaladas desde Windows (B-14). Cambiar la marca es cambiar tokens en un solo archivo. Las clases propias deben ir dentro de `@layer components`, o una utilidad no podrá cambiar lo que fijan. La migración va por pantallas, empezando por el checklist del diseñador. Las fuentes quedan en DA-13.
