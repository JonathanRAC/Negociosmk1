# Documento 05 — Modelo entidad relación

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Convenciones
UUID PK generado en cliente; user_id obligatorio en todas las tablas privadas; FK compuestas (user_id,id) para impedir referencias cruzadas. created_at, updated_at, version bigint, deleted_at en entidades editables. Montos bigint en unidades menores; tasas numeric(30,12); fechas de negocio date y eventos timestamptz. Catálogo currencies(code PK, exponent). No usar float.
## Diccionario lógico (PK id salvo indicación)
| Tabla | Campos específicos y relaciones |
|---|---|
| profiles | id FK auth.users, base_currency FK currencies, timezone, payday |
| accounts | name, type, currency, archived_at, spendable |
| ledger_accounts | account_id nullable FK accounts, class (asset/liability/equity/income/expense), currency, name |
| categories | parent_id FK categories, kind, name, archived_at |
| events | kind, business_date, status, reversal_of FK events, command_id unique, description |
| postings | event_id FK events, ledger_account_id FK ledger_accounts, signed_minor, currency, base_minor, fx_rate |
| event_categories | event_id FK events, category_id FK categories, amount_minor, currency |
| fx_rates | from_currency, to_currency, rate, effective_at, source |
| periods | month_start, status, closed_at |
| recurring_templates | kind, amount_minor, currency, day_of_month, active, account_id, category_id |
| occurrences | template_id, due_date, expected_minor, currency, status, confirmed_event_id nullable |
| occurrence_payments | occurrence_id, event_id, amount_minor |
| budgets | period_id, category_id, currency, limit_minor |
| allocation_rules | priority, kind, fixed_minor or percentage, target_type, target_id |
| reservations | account_id, currency, amount_minor, status, budget_id/occurrence_id/goal_id nullable |
| goals | name, target_minor, currency, due_date, status |
| goal_actions | goal_id, reservation_id, kind, amount_minor, date |
| contacts | name, note |
| debts | contact_id, direction (payable/receivable), principal_minor, currency, opening_event_id, status |
| installments | debt_id, due_date, principal_minor, interest_minor, fee_minor |
| debt_payments | debt_id, installment_id nullable, event_id, principal_minor, interest_minor, fee_minor |
| attachments | event_id, object_path, mime, size, checksum |
| tags / event_tags | name / event_id, tag_id; universidad mediante etiqueta |
| notification_preferences | kind, enabled, lead_days |
| commands | command_id PK, user_id, payload_hash, result, created_at |
| change_log | seq bigint, user_id, entity, entity_id, version, operation, payload |
| devices | device_id, user_id, last_cursor, revoked_at |
| plans / entitlements | plan code, features / user_id, plan_id, expires_at, provider_ref |
| audit_log | actor_id, action, entity_id, timestamp, metadata minimizada |

## Relaciones y cardinalidades
```mermaid
erDiagram
 PROFILES ||--o{ ACCOUNTS : owns
 ACCOUNTS ||--o{ LEDGER_ACCOUNTS : maps
 EVENTS ||--|{ POSTINGS : contains
 LEDGER_ACCOUNTS ||--o{ POSTINGS : receives
 CATEGORIES ||--o{ EVENT_CATEGORIES : classifies
 EVENTS ||--o{ EVENT_CATEGORIES : allocates
 RECURRING_TEMPLATES ||--o{ OCCURRENCES : generates
 OCCURRENCES ||--o{ OCCURRENCE_PAYMENTS : settles
 EVENTS ||--o{ OCCURRENCE_PAYMENTS : records
 PERIODS ||--o{ BUDGETS : contains
 ACCOUNTS ||--o{ RESERVATIONS : backs
 GOALS ||--o{ GOAL_ACTIONS : tracks
 CONTACTS ||--o{ DEBTS : relates
 DEBTS ||--o{ INSTALLMENTS : schedules
 DEBTS ||--o{ DEBT_PAYMENTS : receives
 EVENTS ||--o{ DEBT_PAYMENTS : records
```
## Restricciones e índices
- UNIQUE(user_id, template_id, due_date); UNIQUE(user_id, month_start); UNIQUE(user_id, period_id, category_id, currency); UNIQUE(user_id, command_id) en eventos.
- CHECK amount_minor > 0 en importes nominales; postings signed_minor <> 0; rate > 0; día 1..31; porcentajes 0..100. Una sola finalidad primaria por reserva; vínculos adicionales se modelan sin duplicar monto.
- RPC transaccional verifica suma de partidas = 0 por evento y moneda, mínimo dos partidas, moneda de cuenta compatible, pagos no superiores a capital y reservas respaldadas. Bloquear filas relevantes en orden estable.
- Índices (user_id,business_date DESC) eventos; (user_id,ledger_account_id,event_id) partidas; (user_id,due_date) obligaciones/cuotas; (user_id,seq) cambios; indexar FK y estados activos con índices parciales.
- RLS SELECT por auth.uid(); escrituras financieras exclusivamente RPC autorizadas. No confiar en user_id enviado por cliente.
## Normalización
1FN: atributos atómicos y pagos separados. 2FN: tablas puente dependen de clave completa. 3FN: moneda, categorías y contactos separados; no guardar nombre de cuenta en movimiento. Saldos y totales son vistas/proyecciones reconstruibles, no fuente primaria. Tasa histórica y monto convertido son hechos del evento, no duplicación accidental.
## SQLite
Replicar subconjunto privado, tablas outbox(command_id, payload, base_version, dependencies, attempts, status), sync_state(cursor), conflicts. FK activadas y migraciones versionadas. El modelo es lógico: faltan DDL ejecutable y pruebas de migración, previstos en implementación.
