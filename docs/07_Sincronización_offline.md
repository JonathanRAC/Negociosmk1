# Documento 07 — Sincronización offline

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Protocolo
1. Generar command_id UUID, entity_id y versión base. Guardar evento provisional, proyección y outbox en transacción SQLite.
2. Al abrir app, recuperar red o pulsar sincronizar, adquirir mutex local; renovar sesión si procede.
3. Enviar comandos en orden topológico de dependencias, lotes pequeños (propuesta 50). Servidor verifica identidad, hash, versión y reglas; registra resultado y cambios en la misma transacción.
4. Aplicar confirmaciones y descargar cambios por cursor opaco. Cursor solo avanza después de commit local. Recalcular proyección aceptada más pendientes compatibles.
5. Si falta respuesta, reenviar mismo UUID. Reintento exponencial con jitter, máximo intervalo 5 min; errores permanentes no se reintentan automáticamente.
## Consistencia del cursor
No usar timestamp del dispositivo ni secuencia asignada antes del commit sin garantías de orden. Propuesta: serializar cambios por usuario con bloqueo transaccional de contador; cursor monotónico por usuario. Snapshot inicial y cursor consistentes; paginación estable. Tombstones se conservan hasta ventana de retención definida; cursor expirado exige snapshot sin perder outbox.
## Conflictos
| Caso | Acción |
|---|---|
| Mismo comando y hash | devolver resultado original |
| Mismo ID, hash diferente | rechazo 409 |
| Dos ediciones de gasto | preservar propuesta, mostrar remoto, resolver mediante nuevo comando |
| Dos confirmaciones de sueldo | restricción única, mostrar instancia ya confirmada |
| Cuenta archivada remotamente | bloquear dependientes, elegir cuenta válida |
| Token expirado | pausar envío, renovar o solicitar login |
| Tasa ausente | permitir monto original; bloquear consolidación definitiva hasta completar tasa |
## Recuperación
Outbox estados pending/sending/acked/error/conflict; sending se recupera como pending tras reinicio. No eliminar operaciones pendientes al cerrar sesión sin consentimiento. Separar DB por usuario. Adjuntos usan cola propia, checksum y ruta determinista; fallo de archivo no duplica movimiento. Android puede suspender tareas de fondo: sincronizar al volver a primer plano, sin prometer ejecución inmediata en segundo plano.
## Pruebas obligatorias
Modo avión, reinicio abrupto, timeout después de commit, 100 reenvíos, dos dispositivos, cursor vencido, cambios fuera de orden, actualización de esquema, pérdida de token, almacenamiento lleno. Verificar igualdad de proyecciones tras convergencia y ausencia de partidas huérfanas.
