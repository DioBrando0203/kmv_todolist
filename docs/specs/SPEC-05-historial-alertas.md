# SPEC-05 Historial y alertas para el revisor

Estado: backend y vistas de historial y señales de revisión implementados. Los umbrales definitivos siguen abiertos (DA-06).
Código: `backend/audit/`, `backend/checklists/`
Relacionadas: RQ-10, RQ-11, ADR-10, MD-15, MD-19, PEN-08

## Objetivo

Darle al revisor señales de que las pruebas se hicieron de verdad: quién y cuándo, con qué evidencia, y avisos cuando algo se marcó demasiado rápido.

## Comportamiento

1. Toda acción relevante crea un `Event` (MD-15) en la misma transacción que el cambio. Los eventos no se editan ni se borran.
2. `GET /api/checklists/{id}/history` devuelve los eventos del checklist en orden, con actor y fecha en hora de Lima.
3. Alerta de marcado rápido: si un diseñador marca N o más ítems en menos de M minutos, el checklist muestra la alerta al revisor con los ítems afectados. Valores iniciales N = 10, M = 2 (DA-06), configurables. La alerta informa; no bloquea el envío.
4. Alerta de evidencia de último momento: si se suben evidencias para muchos ítems en el último minuto antes de enviar, se señala igual que en el punto 3. Después de enviar no se puede subir evidencia (SPEC-03).
5. Muestreo: el revisor marca ítems como verificados en persona (`verified_by`, `verified_at`). La bandeja sugiere al azar algunos ítems con evidencia para verificar (propuesta: 3 por checklist).
6. El resumen del checklist para el revisor incluye: tiempo total entre el primer y el último ítem marcado, número de alertas y número de ítems verificados.

## Criterios de aceptación
- CA-01 Marcar 10 ítems en 60 segundos genera una alerta de marcado rápido visible para el revisor.
- CA-02 No existe ruta ni acción del admin que edite o borre un `Event`.
- CA-03 Si la transacción del cambio falla, no queda evento huérfano.
- CA-04 Un ítem verificado muestra quién lo verificó y cuándo.
- CA-05 Las señales y el muestreo se reservan al revisor de QC. Los umbrales iniciales son 10 marcas en 120 segundos, 5 evidencias en 60 segundos y una muestra de 3 ítems.

## Preguntas abiertas

- DA-06 Umbral definitivo de la alerta.
- Si las alertas deben notificarse por correo o sólo mostrarse en la bandeja.
