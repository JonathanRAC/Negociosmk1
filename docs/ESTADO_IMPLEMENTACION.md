# Estado real de la entrega 0.3.0

No es una versión final ni apta para producción. Conserva las fases 01 y 02 y añade un prototipo funcional del núcleo local.

| Fase | Estado |
|---|---|
| 03 | SQLite cifrado, esquema reducido, outbox transaccional; falta migración evolutiva y prueba nativa |
| 04 | Login y registro Supabase, sesión persistente; faltan recuperación, biometría, borrado y pruebas |
| 05 | Ingreso, gasto, apertura, transferencia misma moneda; faltan reversión, FX, contabilidad local completa |
| 06 | Envío manual RPC con reintento idempotente; falta pull, cursor, restauración, resolución de conflictos |
| 07 | Agenda local de sueldo, gastos y presupuesto; faltan recurrencia y asignaciones |
| 08 | Agenda de ahorro, deuda, cobros y universidad; no son operaciones financieras integradas. Simulador simple de liquidez BOB |
| 09 | Cinco pantallas básicas conectadas a SQLite; falta diseño definitivo |
| 10 | Reporte mensual por moneda; faltan exportaciones y notificaciones |
| 11 | 7 pruebas Node ejecutadas; faltan pruebas SQL, integración y E2E |
| 12 | Configuración EAS existente; sin APK ni AAB |
| 13 | Indicador gratuito; sin compras ni validación de suscripciones |

No usar datos reales. No usar múltiples dispositivos: no existe descarga de cambios. Los registros de agenda no reservan dinero ni alteran saldos. La base local no es un espejo completo de PostgreSQL. El SRS completo permanece en la conversación; el repositorio conserva su resumen y los otros 12 documentos.

Validación pendiente: instalar npm, expo install --fix, npm run check, supabase db reset y supabase test db, compilación Android y pruebas de SQLCipher. No se ejecutaron esas operaciones en este entorno.
