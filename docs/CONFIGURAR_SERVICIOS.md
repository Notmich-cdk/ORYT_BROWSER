# Activar ORYT AI y Cuenta ORYT (plan Spark, sin tarjeta)

## 1. Clave de firma fija (obligatorio)
Sin ella, cada compilación de GitHub usa otra firma y fallan Google y App Check.

    keytool -genkeypair -storetype pkcs12 -keystore oryven.p12 -alias oryven -keyalg RSA -keysize 2048 -validity 10000
    base64 -w0 oryven.p12        # macOS: base64 -i oryven.p12
    keytool -list -v -keystore oryven.p12 -alias oryven   # copia SHA-1 y SHA-256

En GitHub > Settings > Secrets > Actions crea CLAVE_BASE64 y CLAVE_PASSWORD. Guarda el .p12; no lo subas.

## 2. Proyecto Firebase
1. console.firebase.google.com > crear proyecto. NO actives Blaze ni vincules facturación.
2. Añadir app Android con paquete `com.ejemplo.minavegador.gecko` y las dos huellas SHA.
3. Authentication > Método de acceso: activa Correo/contraseña y Google.
4. Firestore > Crear base de datos (modo producción) > Reglas: pega `firestore.rules`.
5. AI Logic > Comenzar > **Gemini Developer API** (no Agent Platform).
6. App Check > tu app > Play Integrity, con el SHA-256. Como instalas el APK fuera de Play, en opciones
   avanzadas: PLAY_RECOGNIZED = no exigir, LICENSED = no exigir, integridad mínima = dispositivo.
   Activa la API Play Integrity si la consola lo pide.
7. Descarga `google-services.json` (después de los pasos 2 y 3), ponlo en `app/` del repositorio y compila.

No crees ni pegues una clave de Gemini en el código. `google-services.json` identifica el proyecto, no es
una clave privada; la protección está en las reglas, Auth y App Check.

## 3. Límites y costes (cambian: revisa la consola)
- Firestore gratis: 1 GiB, 50 000 lecturas, 20 000 escrituras y 20 000 borrados al día, 10 GiB de salida al mes.
- Gemini gratis: cuota limitada por modelo, compartida entre TODOS tus usuarios (ver AI Studio).
- ORYT limita a 30 consultas al día por teléfono; es una cortesía local y se puede saltar.
  El límite real por usuario se ajusta en Google Cloud > APIs > Firebase AI Logic API > Cuotas.
- En Spark, al agotar una cuota el servicio se detiene; no hay cobro. Con Blaze sí puede haber cargos.
- En el nivel gratuito Google puede usar lo enviado a Gemini para mejorar sus productos.

## 4. IA local (no implementada)
ML Kit GenAI (Gemini Nano) solo funciona en ciertos teléfonos de gama alta, con bootloader bloqueado y
la app en primer plano; su Prompt API sigue en beta. Serviría como complemento, no como sustituto.

## 5. Pruebas en tu teléfono
Registro y verificación; entrar con Google; recuperar contraseña; subir en un teléfono y bajar en otro;
sin conexión; eliminar cuenta; chat; "esta página"; seleccionar texto > ORYT AI.
