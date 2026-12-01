# Documento 12 — Roadmap y backlog

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Plan incremental
Estimaciones orientativas en puntos relativos, no días. Capacidad real se medirá tras primer sprint. Prioridad P1/P2/P3 conserva SRS.
| Épica / RF | Entregable | Puntos iniciales | Dependencia |
|---|---|---:|---|
| E01 001–018 | Auth, onboarding, SQLite cifrado | 13 | ninguna |
| E02 032–054 | cuentas, monedas, categorías | 13 | E01 |
| E03 055–074 | libro financiero, ingresos/gastos/transferencias | 21 | E02 |
| E04 175–191 | outbox, RPC, pull, conflictos | 21 | E01–03 |
| E05 075–104 | recurrentes, periodos, presupuestos | 21 | E03–04 |
| E06 112–144 | ahorro, deuda, cobros | 21 | E03–05 |
| E07 019–031,154–165 | dashboard y reportes | 13 | E03–06 |
| E08 105–111,145–153 | universidad y simulador | 8 | E05–07 |
| E09 166–174 | notificaciones | 8 | E05–06 |
| E10 RNF | seguridad, QA, APK personal | 13 | E01–09 |
| E11 192–208 | Freemium, administración, publicación | 21 | E10 |
## Historias prioritarias
US01: como usuario quiero registrar cuentas para conocer mi saldo; aceptación: apertura no cuenta como ingreso. US02: quiero registrar gastos offline; aceptación: persisten tras reinicio. US03: quiero confirmar sueldo una vez; aceptación: no duplica. US04: quiero reservar obligaciones; aceptación: pago reduce reserva y saldo. US05: quiero prestar y recuperar dinero; aceptación: no altera ingreso/gasto de consumo. US06: quiero ver saldo libre; aceptación: no duplica reservas. US07: quiero sincronizar dos dispositivos; aceptación: conflicto no sobrescribe datos.
## Sprints sugeridos
1 fundamentos; 2 núcleo; 3 sincronización; 4 planificación; 5 módulos avanzados; 6 experiencia; 7 QA y APK; 8 comercialización. Descomponer épicas grandes en historias antes de comprometer sprint.
## Definition of Done
Criterios de aceptación cumplidos, PR revisado, tests verdes, migración versionada, RLS comprobada, comportamiento offline probado, documentación actualizada, sin secretos, evidencia de UI y sin defectos críticos. No marcar como terminado código generado por IA sin revisión.
## Gestión
GitHub Issues con etiquetas módulo/prioridad/riesgo; ramas feature/ID; PR pequeño, main protegida. Tablero Backlog/Ready/In progress/Review/Test/Done. Revisar riesgos y capacidad semanalmente. MVP personal antes de suscripciones; comercialización solo tras validar uso real.
