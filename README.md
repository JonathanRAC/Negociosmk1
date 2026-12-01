# Finanza Personal — Fase 01
Base Android React Native / Expo SDK 54 (versión propuesta, no última verificada). No es un MVP financiero. No introducir datos reales.

## Windows: ejecución
Instalar Node 22 LTS, Git, Android Studio con SDK y JDK 17 para compilación local. Configurar ANDROID_HOME y adb. Activar depuración USB o iniciar emulador.
```powershell
npm install
npx expo install --fix
npm run check
npm run doctor
npm run android
```
La primera instalación crea package-lock.json; conservarlo en Git. CI usa npm ci y requiere ese archivo. No se entregó lockfile porque el entorno de generación no accede a npm. Revisar cambios de versiones de expo install antes de confirmar.
Para sesiones posteriores: `npm start`. SQLCipher requiere development build, no Expo Go. Si cambia un plugin nativo, recompilar.

## Supabase nuevo
Crear proyecto de desarrollo en https://supabase.com/dashboard. En Windows: `Copy-Item .env.example .env`. Completar URL HTTPS y clave publishable (sb_publishable_). Nunca usar service_role. La app puede arrancar sin credenciales. El cliente remoto es un adaptador preparado, no se autentica ni consulta todavía. No ejecutar migraciones inexistentes.

## Git
```powershell
git init
git add .
git commit -m "chore: initialize Android project phase 01"
```
Crear repositorio privado en GitHub y agregar su URL real como origin. No publicar .env. CI comienza después de generar y confirmar package-lock.json.

## Validación
Cinco pestañas navegables, textos sin datos ficticios, tema según dispositivo, botón de estado en inicio. Ejecutar en Android y verificar. `npm test` valida únicamente estructura/configuración, no UI, seguridad ni operaciones financieras. Fase 02: migraciones PostgreSQL, restricciones, RLS y pruebas de aislamiento.

## EAS opcional
Con cuenta Expo: `npx eas-cli login`, `npx eas-cli build:configure`, `npx eas-cli build --platform android --profile development`. Revisar identificador Android provisional antes de publicar. No se ha generado APK.

## Fase 02
Ver `supabase/README.md` para migraciones, alcance y pruebas. Ejecutar primero en Supabase local.

## Entrega 0.3.0 — prototipo acumulativo
Consultar `docs/ESTADO_IMPLEMENTACION.md` antes de ejecutar. Configurar `.env`, instalar dependencias, aplicar migraciones en Supabase de desarrollo, compilar con `npm run android`. Crear usuario, cuenta, categoría y movimiento. En Inicio se puede enviar la cola a Supabase manualmente. No existe descarga remota ni recuperación de datos en otro dispositivo. No utilizar información real.

## Estado 0.4.0
Entrega parcial: consultar docs/ESTADO_V04.md antes de utilizar.

## Interfaz 0.5.0
Modo oscuro inicial; cambiar tema desde Más. Ver docs/ESTADO_V05.md para alcance y limitaciones.

## Diseño integral v0.6.0
Accede al catálogo desde Más. Consulta docs/FASE_UI_INTEGRAL.md para alcance y pendientes.
