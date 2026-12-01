# Documento 06 — Arquitectura móvil y backend

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Componentes y responsabilidades
React Native + Expo Router para pantallas; Zustand solo estado de interfaz; repositorios SQLite para datos financieros; TanStack Query para consultas remotas no financieras. TypeScript estricto y validadores de esquema compartidos. Supabase Auth, PostgreSQL, Storage privado y Edge Functions como frontera HTTP. RPC PostgreSQL para transacciones atómicas, no varias llamadas REST independientes.
```mermaid
flowchart LR
 UI[Pantallas] --> UC[Casos de uso]
 UC --> D[Dominio financiero puro]
 UC --> R[Repositorios SQLite]
 R --> O[Outbox]
 O --> S[Motor sync]
 S --> E[Edge Functions]
 E --> P[RPC PostgreSQL]
 E --> A[Auth]
 E --> B[Storage privado]
```
## Organización
app/(auth), app/(onboarding), app/(tabs); src/modules/{accounts,transactions,budgets,recurring,savings,debts,receivables,reports}; cada módulo separa domain, application, infrastructure, ui. src/database/{schema,migrations,repositories}; src/sync/{engine,outbox,conflicts}; packages/domain para reglas puras; supabase/functions/{sync,attachments,subscriptions,_shared}; supabase/migrations y tests.
## Decisiones técnicas
- ADR01: SQLite es fuente de lectura local; servidor es autoridad de operaciones aceptadas. Proyección local incluye pendientes claramente marcados.
- ADR02: libro de partidas balanceadas; saldos derivados y reconstruibles.
- ADR03: monolito modular; sin Redis, VPS ni microservicios iniciales.
- ADR04: SQLCipher con development build y clave en SecureStore; verificar soporte de versiones antes de fijarlas.
- ADR05: notificaciones locales para vencimientos; servidor para suscripciones y avisos remotos opcionales.
## Calidad y operación
Transacciones locales y remotas, logs sin datos sensibles, métricas de latencia y cola, migraciones compatibles hacia atrás, pruebas de contrato compartidas. Separar proyectos Supabase dev/staging/prod. No incluir service_role en APK. Storage usa rutas por propietario y políticas de acceso. Objetivos iniciales: registro local <500 ms y dashboard <2 s, sujetos a medición en Android de gama media.
