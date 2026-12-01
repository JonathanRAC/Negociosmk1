# Estado v0.8.0
Base v0.7.0. Avance parcial de fases 03 y 04. No es una entrega de todas las fases.
- Sueldo y gastos fijos: plantillas locales, generación manual de mes, vencimiento ajustado, confirmación íntegra de sueldo y pagos parciales, vínculo a movimiento y outbox en una transacción. No hay idempotencia entre dispositivos, sincronización de plantillas, reservas de obligaciones, edición ni generación automática. No crear plantillas duplicadas para una misma obligación.
- Presupuestos: límite manual persistente por categoría/moneda/mes y consumo de gastos locales. No distribución automática persistente, devoluciones ni sincronización.
- Rutas principales de módulos actualizadas; catálogo dinámico secundario conserva formularios antiguos. No usar esos formularios como equivalentes contables.
- Ahorros: implementación local heredada; sincronización pendiente.
- Deudas, préstamos, universidad, correcciones, multidivisa, periodos, conflictos, biometría, exportación, push, Premium, administración y publicación pendientes.
- Pruebas: npm test ejecutado, 20 pruebas aprobadas. No se ejecutó integración SQLite/SQLCipher, PostgreSQL, compilación Android ni typecheck completo. No hay credenciales ni dispositivo de pruebas configurados.
