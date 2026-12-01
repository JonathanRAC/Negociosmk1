# Documento 11 — Plan de pruebas

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Estrategia
Unitarias de dominio (Vitest/Jest), integración SQLite y PostgreSQL/RPC/RLS, contratos HTTP, E2E Android (Maestro o Detox), pruebas manuales de red y accesibilidad. Datos sintéticos, dos usuarios y dos dispositivos. Cada prueba registra versión, entorno, evidencia, esperado, obtenido y estado; todas están pendientes de ejecución.
| ID / referencia | Entrada o acción | Resultado esperado |
|---|---|---|
| T01 RN02 | 0.10 + 0.20 BOB | 30 centavos exactos |
| T02 RN09 | confirmar sueldo 4000 dos veces | un ingreso 4000 |
| T03 RN04 | transferencia 500 sin comisión | saldo global igual |
| T04 RN05 | 700 BOB a 100 USD | partidas balanceadas por moneda |
| T05 RN06 | falta tasa USD | consolidado incompleto |
| T06 RN10 | pagar 200 de obligación 500 | pendiente 300 |
| T07 RN11 | reserva 500 y pago 200 | libre sin doble descuento |
| T08 RN13 | sueldo menor a obligaciones | déficit visible, no reserva ficticia |
| T09 RN15 | aporte 300, retiro 100 | reserva 200 |
| T10 RN16 | prestar 500, recuperar 200 | cobro pendiente 300, sin ingreso |
| T11 RN17 | préstamo 1000, pagar 200+50 interés | deuda 800, gasto 50 |
| T12 RN18 | compra a cuotas 600, pagar 100 | gasto inicial 600, no gasto repetido |
| T13 RN08 | cambio diciembre/enero | saldos continuos |
| T14 RN20 | cancelar simulación | cero cambios |
| T15 RN22 | cerrar app tras gasto offline | gasto y outbox persistentes |
| T16 RN21 | timeout tras commit y reenvío | una sola operación |
| T17 RN23 | dos dispositivos editan gasto | conflicto visible |
| T18 RN22 | fallo mitad transferencia | rollback completo |
| T19 RN01 | JWT A consulta ID B | sin acceso |
| T20 RN25 | expira Premium | datos conservados |
| T21 RF078 | día 31 en febrero | último día, instancia única |
| T22 RF191 | restaurar en nuevo dispositivo | datos aceptados recuperados |
| T23 RNF013 | 1000 movimientos locales | medir p95, objetivo <500 ms escritura |
| T24 RNF014 | dashboard con 10000 eventos | medir p95, objetivo <2 s |
| T25 RNF005 | inspeccionar archivo DB bloqueado | contenido no legible sin clave |
| T26 RF009 | eliminar cuenta de prueba | datos activos y objetos eliminados según política |
## Casos adicionales
Probar montos cero/negativos, overflow, moneda incompatible, fechas límite, cambios de zona horaria, cuota excesiva, devolución superior a compra, almacenamiento lleno, pérdida de red durante bootstrap, cursor expirado, token vencido, archivo malicioso, lector de pantalla y fuente ampliada.
## Puertas de calidad
CI: lint, typecheck, unitarias, integración y migraciones. Lanzamiento personal: cero defectos críticos de saldos, aislamiento o pérdida de datos; todos los P1 aceptados. Lanzamiento comercial: restauración, privacidad, suscripciones y pruebas de dispositivos. Cobertura objetivo propuesta 90% de ramas de dominio crítico, no sustituye pruebas de escenarios.
