# Documento 04 — Diagramas de procesos y estados

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

Diagramas Mermaid editables; se pueden visualizar en un editor Markdown compatible.
## Registro y sincronización
```mermaid
flowchart TD
 A[Capturar movimiento] --> B{Validación local}
 B -->|Error| A
 B -->|OK| C[Transacción SQLite: evento y outbox]
 C --> D{Conexión y sesión válida}
 D -->|No| E[Pendiente]
 E --> D
 D -->|Sí| F[Enviar comando]
 F --> G{Resultado servidor}
 G -->|Aceptado| H[Confirmar y actualizar cursor]
 G -->|Temporal| E
 G -->|Conflicto| I[Revisión del usuario]
 I --> A
```
## Sueldo y distribución
```mermaid
flowchart TD
 A[Generar instancia mensual única] --> B[Ingreso esperado]
 B --> C{Usuario confirma recepción}
 C -->|No| B
 C -->|Sí| D[Registrar ingreso atómico]
 D --> E[Calcular obligaciones y remanente]
 E --> F[Previsualizar asignaciones]
 F --> G{Confirmar plan}
 G -->|Sí| H[Crear reservas]
 G -->|No| I[Conservar ingreso sin asignar]
```
## Estados de obligación y deuda
```mermaid
stateDiagram-v2
 [*] --> Pendiente
 Pendiente --> Parcial: pago parcial
 Pendiente --> Pagada: pago total
 Parcial --> Parcial: nuevo pago parcial
 Parcial --> Pagada: liquidación
 Pendiente --> Cancelada: cancelar
 Parcial --> Cancelada: cancelar remanente autorizado
```
Vencida es condición derivada: saldo pendiente positivo y fecha de vencimiento anterior a hoy. Deuda y cuenta por cobrar usan estados activa/liquidada/condonada, con pagos parciales como eventos.
## Compra y ahorro
```mermaid
flowchart TD
 A[Simular compra] --> B[Calcular saldo y presupuesto posterior]
 B --> C{Confirmar}
 C -->|No| D[Salir sin cambios]
 C -->|Sí| E[Revalidar y registrar gasto]
```
```mermaid
stateDiagram-v2
 [*] --> Activa
 Activa --> Alcanzada: aportes suficientes
 Alcanzada --> Activa: retiro
 Activa --> Cancelada: liberar reserva
 Alcanzada --> Finalizada: liberar o usar reserva
```
## Estados de sincronización
```mermaid
stateDiagram-v2
 [*] --> Pendiente
 Pendiente --> Enviando
 Enviando --> Sincronizado: confirmación
 Enviando --> Pendiente: timeout o error temporal
 Enviando --> Conflicto: versión incompatible
 Enviando --> Error: validación permanente
 Conflicto --> Pendiente: nuevo comando resuelto
```
## Secuencia de transferencia
```mermaid
sequenceDiagram
 actor U as Usuario
 participant L as SQLite
 participant E as Edge Function
 participant P as PostgreSQL
 U->>L: Confirmar transferencia
 L->>L: Guardar partidas y outbox atómicamente
 L-->>U: Saldo local actualizado
 L->>E: Comando UUID + versión
 E->>P: RPC transaccional
 P-->>E: Resultado idempotente
 E-->>L: Confirmación
```
