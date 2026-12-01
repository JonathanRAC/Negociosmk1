# Documento 03 — Casos de uso

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Especificación
Actor principal: usuario autenticado; para registro y recuperación, visitante. Precondición común: sesión local desbloqueada, datos del propietario; para operaciones remotas, conexión. Postcondición común de escritura: evento persistido, proyección actualizada y operación en cola. Alternativas comunes: validación fallida no modifica datos; sin red queda pendiente; conflicto requiere revisión (RN-21 a RN-24).

| CU / RF del SRS | Flujo principal | Alternativas y resultado |
|---|---|---|
| CU01 / 001–010 Autenticación | Registrar correo, verificar, iniciar sesión, desbloquear | Credencial inválida: no acceso; offline solo sesión local previa |
| CU02 / 011–018 Configuración | Elegir moneda y zona, sueldo, cuentas, obligaciones | Omitir módulos opcionales; guardar progreso |
| CU03 / 019–031 Dashboard | Cargar proyección local, seleccionar mes, ver alertas | Tasa faltante: consolidado parcial |
| CU04 / 032–041 Cuentas | Crear cuenta, saldo inicial, consultar, editar o archivar | Cuenta con saldo: exigir traslado o ajuste antes de archivar |
| CU05 / 042–048 Monedas | Elegir moneda, registrar tasa, valorar | Tasa inválida o ausente: no convertir |
| CU06 / 049–054 Categorías | Crear, editar, archivar | Historial conserva referencia |
| CU07 / 055–064 Ingreso | Seleccionar cuenta, monto, categoría, fecha, confirmar | Sueldo pendiente se confirma una vez; corregir con reversión |
| CU08 / 065–074 Gasto | Introducir monto, categoría, cuenta, confirmar | Saldo insuficiente: advertencia; devolución vinculada |
| CU09 / 038 Transferencia | Elegir origen/destino, montos y comisión, confirmar | Misma cuenta: rechazo; moneda distinta exige tasa |
| CU10 / 075–085 Obligación | Crear plantilla, generar instancia, pagar total/parcial | Vencida sigue pendiente; pago excesivo rechazado |
| CU11 / 086–093 Periodo | Consultar mes, resumen, cierre informativo | Corrección histórica recalcula informe |
| CU12 / 094–104 Presupuesto | Elegir categoría, límite, regla, previsualizar distribución | Déficit: asignación parcial y aviso |
| CU13 / 105–111 Universidad | Activar, registrar gasto o mensualidad, filtrar semestre | Desactivar vista conserva movimientos |
| CU14 / 112–121 Ahorro | Crear meta, aportar, retirar, finalizar | Reserva insuficiente: rechazo de aporte |
| CU15 / 122–133 Deuda | Registrar acreedor, deuda, cuotas, pagar capital/interés | Cuota parcial, anticipo, mora; no exceder capital |
| CU16 / 134–144 Cobro | Registrar persona, desembolsar, recuperar parcial/total | Condonación explícita con pérdida |
| CU17 / 145–153 Simulación | Elegir compra, calcular impacto, confirmar opcionalmente | Cancelar sin cambios; confirmar revalida |
| CU18 / 154–165 Reportes | Seleccionar periodo, moneda y filtros, exportar | Sin tasa: mostrar datos incompletos |
| CU19 / 166–174 Avisos | Configurar recordatorios, programar localmente | Permiso denegado: alertas internas |
| CU20 / 175–191 Sync | Guardar local, enviar cola, recibir confirmación, descargar cambios | Reintento, conflicto, token expirado |
| CU21 / 192–200 Premium | Elegir plan, comprar, verificar recibo, restaurar | Cancelación conserva datos; compra requiere red |
| CU22 / 201–208 Administración | Gestionar planes, estado y métricas agregadas | Sin acceso ordinario a movimientos privados |

## Escenarios críticos detallados
**CU07:** precondición: instancia salarial pendiente. 1. Abrir aviso. 2. Revisar monto esperado. 3. Introducir monto real y cuenta. 4. Confirmar. 5. Crear evento y marcar instancia confirmada atómicamente. 6. Mostrar distribución sugerida. Repetición del comando devuelve mismo evento. Si otro dispositivo confirmó, mostrar conflicto.

**CU09:** 1. Seleccionar dos cuentas activas distintas. 2. Introducir importes y tasa si aplica. 3. Mostrar comisión y saldos resultantes. 4. Confirmar. 5. Persistir todas las partidas juntas. Fallo intermedio revierte todo.

**CU15:** 1. Elegir cuota. 2. Introducir capital, interés y cargos. 3. Validar saldo de deuda y moneda. 4. Confirmar cuenta de pago. 5. Registrar partidas y actualizar cuota. No contabilizar capital como gasto.

**CU20:** 1. Leer outbox en orden de dependencias. 2. Enviar UUID y versión. 3. Servidor valida y confirma. 4. Aplicar respuesta localmente. 5. Descargar cambios por cursor. Si se pierde respuesta, reenviar mismo UUID; si versión difiere, detener dependientes y abrir conflicto.
