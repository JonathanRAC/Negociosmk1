# Documento 09 — Diseño UI UX

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Principios
Mobile-first Android, registro de gasto en pocos pasos, información clara de saldo real versus libre, accesibilidad y privacidad. Diseño provisional: verde petróleo #123C32, fondo claro #F7F8FA, texto #17221E, rojo #B42318 para alertas; no depender solo de color. Tipografía del sistema, controles táctiles de al menos 48 dp, soporte de tamaño de fuente.
## Navegación
Inicio | Movimientos | Cuentas | Reportes | Más. Más contiene presupuestos, gastos fijos, universidad, metas, deudas, cobros, simulador, ajustes y Premium.
## Especificación de pantallas
| Pantalla | Contenido y acciones |
|---|---|
| Onboarding | moneda, zona, sueldo, cuentas, obligaciones; progreso guardado |
| Inicio | saldo líquido, reservado, libre, días hasta sueldo, alertas, estado sync |
| Nuevo gasto | teclado numérico, cuenta, categoría, fecha, nota opcional, guardar |
| Ingreso | monto, cuenta destino, categoría, confirmar sueldo pendiente |
| Transferencia | origen/destino, tasa, comisión, resumen y confirmación |
| Cuentas | saldo original, moneda, valoración, historial, ajuste |
| Obligaciones | vencimiento, pendiente, pagar parcial o total |
| Presupuestos | límite, consumo, remanente, distribución manual/automática |
| Universidad | filtros por semestre, gastos y pagos académicos |
| Ahorros | progreso, aporte, retiro, reserva vinculada |
| Deudas/cobros | contacto, capital, cuotas, historial, pago/recuperación |
| Simulador | precio, cuenta, impacto en libre y categoría, confirmar opcional |
| Reportes | mes, filtros, gráficos, datos incompletos por tasa |
| Sync | última conexión, pendientes, errores, resolver conflicto |
| Ajustes | seguridad, moneda, exportación, eliminación, notificaciones |
## Wireframe textual de inicio
```
Diciembre                     [Avisos]
Saldo libre             Bs 1.600,00
Saldo real 4.000 | Reservado 2.400
Próximo sueldo 30 días | Bs 53,33/día
[+ Ingreso]             [- Gasto]
Próximas obligaciones
Universidad 05/12          Bs 650
[Presupuesto] [Ahorro] [Simular]
Offline · 2 movimientos pendientes
Inicio | Movimientos | Cuentas | Reportes | Más
```
## Estados y validación
Vacío: explicar acción inicial; cargando: skeleton sin bloquear datos locales; offline: banda discreta; error: causa y reintento; conflicto: comparar versiones sin sobrescribir; éxito: confirmación breve y opción de corrección auditada. Ocultar montos mediante ajuste de privacidad. Confirmar operaciones destructivas y mostrar moneda siempre.
## Aceptación UX
Probar con usuarios: registrar gasto habitual sin ayuda, identificar dinero libre, pagar cuota parcial, encontrar pendiente offline. Medir tiempo y errores. No se incluyen diseños Figma ni pantallas implementadas; este es el contrato de interfaz.
