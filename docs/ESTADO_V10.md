# v0.10.0
- Universidad: categorías con prefijo Universidad, gastos reales mediante movement y outbox existente; consulta mensual por moneda. No migra agenda antigua.
- Periodos: consulta histórica de ingresos, gastos y flujo neto; sin cierre persistente.
- Distribución: límites fijos BOB, prioridad según orden de categorías, vista previa y confirmación transaccional; no reserva fondos, no descuenta obligaciones, no sincroniza límites. Asignaciones cero no modifican límites anteriores.
- Bloqueo inmediato de operaciones concurrentes dentro de cada instancia de useData.
- Pendiente crítico: contabilidad de deudas/préstamos, sincronización de módulos especializados, conflictos, reversiones, multidivisa, reservas de obligaciones, porcentajes y prioridades de distribución, seguridad, exportación, notificaciones, Premium, administración, interfaces especializadas y pruebas Android/PostgreSQL.
- No se ha instalado el árbol de dependencias ni compilado Android. Las pruebas existentes no prueban las nuevas pantallas.
