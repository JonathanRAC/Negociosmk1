# Auditoría estática v0.6.0 y primera fase v0.7.0
Alcance: ZIP v0.6.0, 12 documentos completos incluidos y referencia SRS (no contiene texto de los 208 RF/40 RNF). No es posible certificar cada RF individual. Estados: P parcial, A ausente, V no verificado. No se ejecutó Android ni PostgreSQL.

## Trazabilidad por casos de uso y rangos RF
| RF | Estado v06 | Evidencia y brecha |
|---|---|---|
|001–010|P|auth/context: login, alta y solicitud reset; faltan deep links, cambio contraseña, eliminación, bloqueo y biometría|
|011–018|A|Integral: configuración inicial pendiente|
|019–031|P|FinanceScreens: saldo BOB, mes actual; sin reservas, filtros, alertas ni consolidado|
|032–041|P|finance.ts: alta y consulta; sin edición, archivo, tipos seleccionables, FX ni comisiones|
|042–048|P|cinco monedas; sin tasas ni valoración|
|049–054|P|alta de categoría; sin edición/archivo|
|055–064|P|ingreso básico; sin confirmación salarial, corrección ni adjuntos|
|065–074|P|gasto básico; sin devolución, corrección, adjuntos ni advertencia déficit|
|075–085|A|plans_local no genera instancias ni pagos|
|086–093|P|filtro mes actual; sin historial/cierre/zona configurable|
|094–104|P|algoritmo allocation aislado; sin límites persistentes ni ejecución|
|105–111|A|agenda universidad, sin vínculo a movimientos|
|112–121|A|agenda ahorro sin reservas|
|122–133|A|agenda deuda sin pasivo, cuotas, capital/interés|
|134–144|A|agenda préstamo sin cuenta por cobrar ni desembolso/cobro|
|145–153|P|simulador manual sin reservas reales ni conversión a compra|
|154–165|P|totales mensuales por moneda; sin filtros, históricos, exportación|
|166–174|P|agenda vencimientos; sin permisos, programación ni preferencias|
|175–191|P|SQLite cifrado configurado, outbox y snapshot; sin cursor, versiones, tombstones, conflictos, backoff, adjuntos ni restauración completa|
|192–200|A|Premium informativo, sin billing ni entitlements efectivos|
|201–208|A|sin administración ni métricas agregadas|

## Reglas de negocio
RN01 P (RLS y DB separada, no probados); RN02 P (minor y bigint, sin tasas exactas ni control acumulado); RN03 P (asientos servidor, sin reversión, trigger solo insert); RN04 P (transferencia/apertura, sin comisión); RN05–06 A; RN07 P (permite negativo, sin aviso); RN08 P (mes local, sin cierre); RN09–12 A; RN13 P (algoritmo sin integración); RN14 A (simulador usa fin de mes, no próximo sueldo); RN15–19 A; RN20 P (sin escritura, sin confirmación real); RN21 P (UUID y comparación JSON, sin hash); RN22 P (transacciones básicas, sin versiones); RN23 A; RN24 P (no purga explícita, sin aviso de pendientes); RN25 A.

## Revisión de documentos 04–13
- 04 procesos: estados de sueldo, deuda, obligación, suscripción y conflicto no implementados; outbox solo pending/acked.
- 05 ER: tablas remotas no equivalen a operaciones; SQLite solo cuentas, categorías, movimientos, outbox y agenda. No hay proyección contable completa ni migraciones locales versionadas.
- 06 arquitectura: estructura modular nominal, módulos mayormente README; lógica duplicada en Integral y pantallas base; sin contratos de dominio completos.
- 07 offline: push se detiene al primer error; pull INSERT OR IGNORE oculta discrepancias; snapshot completo no escala; no hay reconciliación de operaciones rechazadas; sin sync de agenda.
- 08 API: supabase/functions vacío; RPC básicas no implementan endpoints sync, archivos, suscripción, privacidad; sin OpenAPI.
- 09 UI: 60 nombres no son 60 pantallas funcionales; rutas de acceso dentro de área autenticada son placeholders; detalles genéricos, resultado simulación duplicado, no hay gráficos avanzados ni fuentes/iconos aprobados; tema no persistente.
- 10 seguridad: SQLCipher y SecureStore configurados, RLS declarada; falta verificar aislamiento, sesión offline, biometría, privacidad, borrado, backups y restauración. No certificar seguridad.
- 11 pruebas: 14 tests base pasan, varios solo buscan texto en archivos. T01 y parte de T21 tienen cobertura de dominio; T02, T04–T07, T09–T12, T17, T20, T26 no implementados integralmente; T03,T08,T13–T16,T18–T19,T22–T25 requieren integración o medición. Ninguna prueba E2E ejecutada.
- 12 roadmap: priorizar invariantes, sueldo/obligaciones, ahorro/presupuesto, deuda/préstamo, sync, UI y lanzamiento; no dar porcentajes arbitrarios.
- 13 despliegue: configuración inicial, sin lockfile, build firmado, entorno remoto ni publicación verificada.

## Hallazgos prioritarios
P0: agenda no contable; ausencia de reconciliación y conflicto puede dejar saldos locales divergentes; no hay pruebas de aislamiento ni transacciones reales. P1: doble pulsación puede iniciar operaciones antes del render de busy; montos acumulados pueden superar precisión JS; snapshot ignora colisiones; apertura no permite saldo negativo; categorías y cuentas no editables; ausencia de advertencia de déficit. P2: navegación duplicada, errores genéricos, falta accesibilidad validada y persistencia de tema.

## Primera fase v07
Implementa metas y acciones de reserva locales por cuenta, aporte/retiro transaccional, validación de saldo libre y retiro máximo, consulta de reservas por moneda, dashboard y simulador principal conectados. No genera ingresos/gastos. Las cinco rutas de ahorro abren la misma pantalla funcional; no son vistas independientes. Las antiguas metas de agenda no se convierten automáticamente: no hay cuenta asociada ni autorización para reservar dinero. Se conservan en plans_local. Reservas no se sincronizan; el saldo libre mostrado es parcial. No se implementan todavía reservas de obligaciones, finalización de meta ni confirmación modal especializada. No se afirma cumplimiento completo RN11/RN15. Próxima fase: sueldo y obligaciones con comandos idempotentes en SQLite y PostgreSQL, luego sincronización de reservas y pruebas de integración.
