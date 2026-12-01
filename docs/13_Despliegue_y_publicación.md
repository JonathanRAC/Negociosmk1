# Documento 13 — Despliegue y publicación

**Finanza Personal | v1.0 | Borrador técnico para revisión**

Base: SRS-001 y decisiones confirmadas: Android, offline-first, mes calendario, sueldo mensual confirmado, finanzas individuales, multimoneda, registro bancario manual, Freemium.

## Entornos
Dev local con Supabase CLI y Docker; staging remoto separado; producción con proyecto independiente. Variables públicas EXPO_PUBLIC_SUPABASE_URL y clave publicable; secretos únicamente en servidor/CI. Nunca incluir service_role en APK.
## Preparación (comandos orientativos)
```bash
npx create-expo-app@latest finanza-personal
cd finanza-personal
npx expo install expo-sqlite expo-secure-store expo-local-authentication expo-notifications
npx supabase init
npx supabase start
npx supabase db reset
npx expo run:android
```
Configurar SQLCipher mediante plugin y development build; verificar versiones compatibles y Android SDK. Para entorno remoto, autenticar CLI, vincular proyecto correcto, revisar migraciones y aplicar primero en staging:
```bash
npx supabase link --project-ref PROJECT_REF
npx supabase db push
npx supabase functions deploy sync
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
```
Preview debe producir APK instalable; production AAB para tienda. Definir perfiles en eas.json, package ID único, versionCode creciente y firma protegida. Los comandos no han sido ejecutados.
## CI/CD
PR: lint/typecheck/tests, migraciones locales y pruebas RLS. Merge: desplegar staging y ejecutar smoke tests. Producción: aprobación manual, backup previo, migraciones compatibles, despliegue backend antes de cliente cuando sea compatible. Mantener API compatible con versiones antiguas; rollback de app no revierte automáticamente esquema. Preferir migraciones correctivas.
## Publicación comercial
Crear cuenta Play Console, ficha, icono, capturas, política de privacidad, declaración de seguridad de datos, clasificación de contenido, eliminación de cuenta y configuración de compras digitales. Verificar requisitos vigentes de pruebas, target SDK y facturación antes de publicar. Validar compras en servidor, restauración y cancelación. No se han comprobado tarifas ni requisitos actuales de Google Play.
## Operación
Monitorizar errores, latencia, cola y conflictos sin datos financieros en logs. Probar backup/restauración y rotación de secretos. Checklist de lanzamiento: aislamiento aprobado, saldo exacto, offline probado, privacidad revisada, APK/AAB firmado, soporte definido, plan de reversión y costes revisados. Costes de Supabase, EAS y tienda dependen de planes y uso; no garantizar coste cero.
