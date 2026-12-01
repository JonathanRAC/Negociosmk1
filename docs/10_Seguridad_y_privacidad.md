# Documento 10 — Seguridad y privacidad

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Modelo de amenazas
| Amenaza | Control |
|---|---|
| Acceso cruzado entre usuarios | RLS, FK por propietario, pruebas con dos JWT |
| Robo de dispositivo | SQLCipher, SecureStore, bloqueo biométrico/PIN, ocultar vista reciente |
| Manipulación de APK | servidor recalcula reglas, nunca confiar en cliente |
| Reenvío de comandos | UUID, hash, idempotencia y versiones |
| Fuga de comprobantes | bucket privado, URLs firmadas breves, MIME/tamaño validados |
| Abuso administrativo | privilegio mínimo, MFA administrativo, auditoría |
| Filtración por logs | redactar tokens, montos, contactos y payloads |
## Autorización
Activar RLS en tablas privadas y Storage. SELECT usando auth.uid() = user_id; no conceder escrituras directas sobre libro financiero. RPC restringida verifica identidad y propietario incluso si usa SECURITY DEFINER; search_path fijo y permisos explícitos. Catálogos públicos solo lectura. Separar credenciales dev/staging/prod. Rotar secretos ante incidente.
## Datos locales
Clave aleatoria por usuario guardada en almacén seguro; cifrar DB y adjuntos sensibles, excluir copias no cifradas del backup Android. No guardar contraseña. Bloqueo local no sustituye autenticación remota. Revocación se aplica al recuperar red; offline no puede conocer revocación inmediata. Definir ventana de desbloqueo offline y política de sesión.
## Privacidad
Inventario: correo, preferencias, movimientos, contactos ingresados, comprobantes, datos técnicos mínimos. No solicitar credenciales bancarias ni acceso a contactos del teléfono. Exportar datos propios incluso sin Premium. Eliminación: reautenticar, cancelar acceso, eliminar datos activos y objetos, informar retención de backups y suscripciones. Política de privacidad y términos deben revisarse antes de publicación; no se afirma cumplimiento legal certificado.
## Incidentes
Detectar, contener, revocar sesiones/secretos, evaluar alcance, restaurar, comunicar según obligaciones aplicables y documentar causa. Probar restauración y aislamiento antes de producción. RPO/RTO y retención quedan pendientes de plan contratado y revisión legal.
