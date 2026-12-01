# Documento 02 — Reglas de negocio

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Convenciones y contabilidad
- RN-01. Cada registro pertenece a un usuario autenticado; no se comparten cuentas.
- RN-02. Montos positivos en unidades menores enteras; moneda ISO 4217 y exponente correspondiente. Tipos de cambio decimales exactos, redondeo half-even propuesto. No usar float.
- RN-03. Un evento financiero confirmado genera asientos balanceados por moneda; las correcciones generan reversión y reemplazo, nunca borrado físico. Los saldos son derivados de asientos.
- RN-04. Saldo inicial es patrimonio de apertura, no ingreso. Transferencias propias no son ingreso ni gasto; comisiones sí son gasto.
- RN-05. Transferencia multimoneda guarda importe origen, destino, tasa efectiva y comisión separada; usar cuentas puente por moneda. No sumar monedas sin convertir.
- RN-06. La valoración actual usa última tasa manual disponible con fecha visible; si falta tasa, mostrar subtotal por moneda y consolidado incompleto. Reportes históricos usan tasa fijada al registrar.
- RN-07. No bloquear el registro de un gasto real por saldo negativo: advertir y solicitar confirmación; las reservas no pueden crear dinero.
## Planificación
- RN-08. Periodo: primer día del mes inclusive hasta primer día del siguiente exclusivo, zona horaria del usuario. Los saldos no se reinician. Cierre informativo recalculable ante correcciones auditadas.
- RN-09. Sueldo esperado no afecta saldo. Una instancia por plantilla y vencimiento; confirmar monto, fecha y cuenta reales una sola vez. Día 31 se ajusta al último día del mes.
- RN-10. Obligación recurrente genera instancia única por vencimiento; editar plantilla solo afecta instancias futuras. Pagos parciales reducen pendiente; vencimiento se deriva de fecha y saldo. Cancelación libera reserva no consumida.
- RN-11. Reserva es asignación virtual respaldada por cuenta líquida; no es gasto. Saldo libre = saldo elegible − reservas activas únicas. Una obligación cubierta por una reserva presupuestaria no se resta otra vez. Mostrar déficit si es negativo.
- RN-12. Presupuesto es límite, no reserva por defecto; el usuario puede convertirlo en asignación respaldada. Consumo = gastos netos de devoluciones de la categoría en el periodo. Alertas propuestas 75/90/100%.
- RN-13. Distribución automática al confirmar sueldo: primero obligaciones vencidas y próximas, luego montos fijos por prioridad, después porcentajes sobre remanente; si falta dinero, asignar hasta el disponible y mostrar déficit. Vista previa y confirmación; ejecución idempotente.
- RN-14. Disponible diario = max(0, libre)/max(1, días calendario hasta próximo sueldo esperado); si está vencido, mostrar advertencia y solicitar nueva fecha. No sumar sueldo futuro al saldo.
## Ahorros, deudas y estudios
- RN-15. Aporte a meta crea reserva, retiro la libera; transferencia física opcional independiente. Meta alcanzada conserva reserva hasta retiro o finalización explícita.
- RN-16. Préstamo otorgado: débito de cuenta por cobrar y crédito de efectivo; recuperación invierte ambos. No es consumo ni ingreso. Interés cobrado sí es ingreso. Condonación es pérdida.
- RN-17. Préstamo recibido aumenta efectivo y pasivo; pago separa capital, interés y comisión. No pagar más capital que pendiente. Cuota puede quedar parcial; vencimiento derivado.
- RN-18. Compra financiada reconoce gasto y pasivo al adquirir; cuotas posteriores reducen pasivo y solo intereses son gasto adicional. Registrar deuda preexistente contra patrimonio de apertura, no duplicar gasto.
- RN-19. Universidad utiliza etiquetas/categorías y obligaciones comunes, no un saldo separado.
- RN-20. Simulación no persiste asientos; confirmar revalida cuenta, tasa, presupuesto y reservas; advertir déficit, permitir cancelar.
## Sincronización y acceso
- RN-21. UUID por comando y hash de contenido; repetir mismo ID y contenido devuelve resultado previo; mismo ID distinto contenido se rechaza.
- RN-22. SQLite guarda evento, proyección y outbox en una transacción. Servidor valida propietario y versión y confirma todo en transacción PostgreSQL.
- RN-23. Conflicto monetario no usa último escritor: conservar propuesta local, mostrar versión remota y exigir resolución explícita. Cambios no financieros también usan versión optimista.
- RN-24. Datos pendientes visibles; no borrar al cerrar sesión sin advertir y confirmar. Primer login y recuperación requieren red.
- RN-25. Plan gratuito y Premium conservan lectura, exportación de datos personales y seguridad. Vencimiento Premium bloquea nuevas operaciones exclusivas, no borra datos.
## Ejemplo de aceptación
Sueldo 4000 BOB, reserva 1000, gasto 200, préstamo otorgado 500, devolución 100: saldo líquido 3400, cuenta por cobrar 400, libre 2400, ingresos 4000, gastos 200. Pagar 300 de obligación reservada deja saldo 3100, reserva 700 y libre 2400.
