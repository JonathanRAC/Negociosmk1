# Documento 08 — API y Edge Functions

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Contrato HTTP v1
Base: /functions/v1/. Authorization: Bearer JWT; Content-Type: application/json. Identidad obtenida del JWT validado, no del body. UUID y montos enteros serializados como cadenas para evitar pérdida de precisión JS. Fechas ISO 8601. Mutaciones financieras usan un único canal de comandos para evitar rutas inconsistentes.
| Método y ruta | Uso |
|---|---|
| POST /sync/push | enviar comandos idempotentes |
| POST /sync/pull | cursor, límite y cambios del usuario |
| POST /sync/bootstrap | snapshot consistente y cursor inicial |
| POST /attachments/authorize | autorizar subida privada |
| POST /attachments/finalize | verificar archivo y checksum |
| POST /subscriptions/verify | verificar compra con proveedor |
| POST /subscriptions/webhook | evento autenticado del proveedor |
| GET /subscriptions/status | derechos vigentes |
| POST /privacy/export | solicitar exportación |
| POST /privacy/delete | iniciar eliminación autenticada |

## Catálogo de comandos de sync/push
| Dominio | Tipos |
|---|---|
| Configuración | profile.update, account.create/update/archive, category.create/update/archive, fx.set |
| Finanzas | income.record, expense.record, transfer.record, event.reverse, balance.adjust, refund.record |
| Recurrentes | template.create/update/archive, occurrence.generate, salary.confirm, obligation.pay/cancel |
| Planificación | budget.set, allocation.preview (local), allocation.apply, reservation.release, period.close |
| Ahorros | goal.create/update, goal.contribute/withdraw/finish |
| Deudas | contact.create/update, debt.open/pay, receivable.open/recover/writeoff |
| Estudios | tag.create, event.tag |

Ejemplo de petición:
```json
{"commands":[{"command_id":"550e8400-e29b-41d4-a716-446655440000","type":"expense.record","base_version":null,"payload":{"account_id":"550e8400-e29b-41d4-a716-446655440001","category_id":"550e8400-e29b-41d4-a716-446655440002","amount_minor":"2500","currency":"BOB","business_date":"2026-12-01"}}]}
```
Respuesta por comando: command_id, status (accepted/conflict/rejected/retry), event_id, version, error_code, message. Un lote puede tener resultados mixtos; cada comando es atómico. Pull devuelve changes[], next_cursor, has_more. Bootstrap pagina snapshot consistente.
## Errores y validación
400 JSON inválido; 401 sesión inválida; 403 permiso; 409 conflicto; 422 regla de negocio; 429 límite; 503 temporal. En lote, HTTP 200 con estados individuales si el sobre es válido. Validar UUID, moneda, escala, fecha, propiedad, versión, límites y dependencias. No aceptar partidas arbitrarias del cliente: construirlas en dominio servidor.
## Implementación
_shared/auth.ts, validation.ts, errors.ts, money.ts, logging.ts; sync/index.ts despacha a RPC por tipo permitido. RPC con search_path fijo, permisos mínimos, transacciones y locks. Pruebas de contrato por comando y de aislamiento. Especificación inicial: esquemas OpenAPI completos y código ejecutable quedan para implementación.
