# Entrega 0.4.0 — avance parcial
- Se conserva el ZIP 0.3.0 íntegro como base.
- RPC de creación de cuentas y categorías toleran reintentos idénticos; rechazan cambios de contenido.
- Snapshot de lectura bajo RLS y restauración manual de movimientos básicos, cuentas y categorías. No hay cursor incremental ni resolución de conflictos; no sincroniza planes. INSERT OR IGNORE conserva registros locales existentes; discrepancias no se reconcilian.
- Validación de fechas reales en movimientos y agenda. Funciones puras de asignación y simulación con reservas, probadas pero aún no conectadas a interfaz ni persistencia.
- 10 pruebas Node aprobadas. SQL, compilación TypeScript completa, Android y seguridad integral no ejecutados.
- Pendientes: módulos especializados contables, presupuestos y reservas persistentes, recurrencia, FX, reversión, notificaciones, exportación, recuperación de contraseña, biometría, Premium, pruebas y publicación. No usar con datos reales.
