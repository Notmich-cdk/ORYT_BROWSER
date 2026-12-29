# Versión 35

## Cambios
- Estado de sesión de GeckoView (historial, desplazamiento, formularios) al suspender, revivir y reabrir la app.
- Pestañas cargadas según la RAM (2 a 9); no se suspenden las privadas, flotantes, cargando o reproduciendo.
- Suspensión ante presión de memoria crítica (Android 14+ ya casi no envía ese aviso).
- Solo HTTPS en incógnito.
- Cámara, micrófono y ubicación con pregunta por sitio. "Borrar cookies" también borra permisos.

## Límites
- Una pestaña suspendida se vuelve a cargar; el estado de JavaScript no se conserva.
- El bloqueo de phishing de Google Safe Browsing puede no actualizarse sin clave propia: no está verificado.
- Pendiente: notificaciones web, listas de dominios maliciosos, pausar/reanudar descargas.

## Pruebas
Ninguna de las 15 pruebas en dispositivo se ha ejecutado. Solo revisión de sintaxis con javac, sin SDK de Android.
