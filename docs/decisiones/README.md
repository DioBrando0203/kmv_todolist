# Decisiones

Decisiones duraderas (ADR) y decisiones abiertas (DA). El texto completo de cada ADR, con contexto, decisión y consecuencias, está en [ADR.md](ADR.md). Una decisión sólo se reemplaza con otra que la cite.

## Índice de ADR

- ADR-01 Proyecto aparte y local. Vigente.
- ADR-02 Django en el backend. Vigente.
- ADR-03 React + TypeScript + Vite con pnpm en el frontend. Vigente.
- ADR-04 PostgreSQL con JSONB para lo variable. Vigente.
- ADR-05 Django Ninja para la API. Vigente.
- ADR-06 Sesión de Django y mismo origen. Vigente; falta el despliegue.
- ADR-07 Modelo de usuario propio desde el inicio. Vigente.
- ADR-08 Roles con grupos de Django. Vigente.
- ADR-09 Plantillas versionadas con copia en cada checklist. Vigente.
- ADR-10 Historial inmutable. Vigente.
- ADR-11 Sin integración con Smartsheet. Reemplazada por ADR-13.
- ADR-12 Configuración en `.env` con python-dotenv. Vigente.
- ADR-13 Lectura directa de Smartsheet desde Django. Vigente.
- ADR-14 HTTP sin cifrar dentro de la red de la oficina. Propuesta.
- ADR-15 Backend con la estructura del libro. Vigente.
- ADR-16 Estilos del frontend con Tailwind CSS v4 y convenciones del proyecto de referencia. Aceptada para Tailwind; las clases propias quedaron reemplazadas por ADR-17.
- ADR-17 Componentes de interfaz con shadcn/ui. Aceptada y configurada; el tema se amplía con ADR-18.
- ADR-18 Tema claro y oscuro de shadcn con paleta KMV. Aceptada.
- ADR-19 Estado de revisión en Smartsheet. Aceptada; escritura limitada al estado al enviar y devolver.

## Decisiones abiertas

- DA-01 Idioma de la interfaz. Resuelta: español, con todos los textos en `frontend/src/i18n/es/`.
- DA-02 Librería de componentes del frontend. Resuelta por ADR-17: shadcn/ui sobre Tailwind (antes ADR-16 había elegido clases propias).
- DA-03 Quién puede iniciar el checklist local de un trabajo ya asignado en Smartsheet y con qué acción.
- DA-04 Si habrá varias plantillas (por tipo de trabajo o etapa) o una sola. Hoy React deja elegir cuando hay varias publicadas.
- DA-05 Archivos de evidencia: tipos permitidos, tamaño máximo y carpeta en el equipo.
- DA-06 Umbral de la alerta de marcado rápido (propuesta: 10 ítems en menos de 2 minutos).
- DA-07 Si un revisor de QC puede ser también diseñador (afecta RQ-09 y la asignación de revisión).
- DA-08 Qué hojas usar en el día a día, qué columna define la fecha de filtro en cada hoja y qué campos mostrar.
- DA-09 Si se permite habilitar hojas automáticamente mediante reglas aprobadas, y de qué carpetas o espacios de trabajo.
- DA-10 Qué estados operativos cuentan como cerrados por hoja para calcular qué queda pendiente.
- DA-11 De quién es el checklist cuando una fila tiene varios diseñadores: uno por fila que edita quien lo inicia, o uno por diseñador. También, si otro diseñador de la misma fila puede aprobarlo (RQ-09). Provisional en el libro: uno por fila.
- DA-12 Staff y superusuarios ven los trabajos de las hojas habilitadas y los filtros de React; los demás ven sus trabajos asignados; el revisor conserva la bandeja de QC. Provisional.
- DA-13 Fuentes del frontend: Geist y Poppins como el proyecto de referencia (requiere un paquete o carga externa) o fuentes del sistema (ADR-16). Resuelta de forma provisional el 2026-12-08: fuentes del sistema (Segoe UI en Windows), sin dependencias nuevas. Se cambia si el usuario pide las del proyecto de referencia.
