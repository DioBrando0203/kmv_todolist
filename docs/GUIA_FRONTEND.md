# Guía de interfaz de KMV

Aplica a los cambios en React. Complementa SPEC-07, SPEC-03 y las reglas FE de `reglas/REGLAS.md`. El contrato detallado está en [frontend/](frontend/README.md) (rutas, navegación, datos, errores y estructura) y en [diseno/](diseno/README.md) (tokens, componentes y bocetos por pantalla). Los pasos para trabajar un cambio están en [frontend/AGENTS.md](../frontend/AGENTS.md).

## Prioridad por rol

- Diseñador: muestra primero proyectos asignados, avance y tareas. El detalle de Smartsheet es contexto secundario.
- Revisor: muestra primero la cola de revisión y las evidencias. La edición de plantillas es una pantalla separada.
- Administrador: ofrece filtros y gestión de cuentas o fuentes según los permisos.

## Jerarquía visual

- Usa un título principal, secciones cortas y una acción principal visible por paso. Mantén el fondo cálido, superficies blancas, el naranja de KMV como fondo del botón principal (con texto oscuro) y texto oscuro. Las acciones secundarias usan bordes y texto neutro.
- En un checklist, muestra el estado y el avance arriba. Agrupa las tareas por sección con divisores, una casilla por fila y los requisitos que ayuden al usuario a completarla.
- Oculta los formularios ocasionales hasta que se necesiten. Mantén visible la carga rápida cuando el ítem espera un archivo. La casilla indica el estado de completado y «No aplica» tiene una indicación propia.
- En escritorio, coloca tareas en la columna principal y datos del proyecto en la lateral. En móvil, coloca las tareas primero y apila las acciones si falta espacio.

Consulta el [plan del frontend](PLAN_PRUEBAS_FRONTEND.md), el [mapa de features](ARQUITECTURA.md#orden-del-frontend) y la [estructura de carpetas](frontend/ESTRUCTURA.md).

## Cómo verificar una mejora

- Revisa escritorio y móvil con un checklist iniciado. Comprueba selección de plantilla, foco con teclado, marcado, carga de archivo, motivo de «No aplica» y envío.
- Verifica los estados sin plantilla, con errores, enviado y devuelto. Registra en la bitácora qué se probó en navegador y qué se comprobó sólo por API o compilación.
- Mantén el código por funcionalidad en `frontend/src/features`, los contratos en `src/api` y los componentes reutilizables en `src/ui`.
