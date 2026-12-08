# Civora — Ciudadano + mejora

Civora es una aplicación móvil para que los vecinos de una residencial reporten problemas comunitarios, como **baches, basura y alumbrado dañado**, con foto y ubicación. La directiva de la residencial revisa cada reporte y actualiza su estado (**Pendiente → En proceso → Resuelto**), y los vecinos pueden consultar ese seguimiento desde la app.

Proyecto del curso **DPS104 — Diseño y Programación de Software Multiplataforma** (ciclo complementario 03-2026), Universidad Don Bosco. Docente: Karens Medrano. **Equipo 03.**

## Documentación

**[Documento técnico completo](docs/DPS104_Equipo03_Documento_Tecnico.pdf)**: reúne la investigación, el diseño, la arquitectura, la API y el plan de trabajo del proyecto.

| Documento | Contenido |
|---|---|
| [Documento técnico (PDF)](docs/DPS104_Equipo03_Documento_Tecnico.pdf) | Investigación, diseño, arquitectura, API y plan de trabajo |
| [Guía de la nube](nube/README.md) | Cómo crear el proyecto de Supabase, ejecutar el esquema y conectar la app |
| [README de la app](app-movil/README.md) | Ejecución, variables de entorno, usuarios de prueba, rutas y estructura del código |
| [Esquema SQL](nube/schema.sql) | Tablas, funciones, disparadores, reglas de acceso (RLS) y almacenamiento de fotos |

## Requisitos del proyecto

| Requisito | Dónde se cumple |
|---|---|
| Tecnología: Expo y React Native en un solo repositorio | [`app-movil/`](app-movil/) dentro de este repositorio ([`app-movil/package.json`](app-movil/package.json)) |
| Pantallas: al menos 4, con componentes propios y flexbox | Pantallas en [`app-movil/src/app/`](app-movil/src/app/) (acceso, inicio, Mis reportes, nuevo reporte, cámara, ubicación, confirmación, detalle y perfil); componentes propios en [`app-movil/src/components/`](app-movil/src/components/), maquetados con flexbox mediante clases de NativeWind |
| Navegación: pestañas y pila con expo-router (que usa React Navigation) | Pila raíz en [`app-movil/src/app/_layout.tsx`](app-movil/src/app/_layout.tsx) y pestañas en [`app-movil/src/app/(tabs)/_layout.tsx`](<app-movil/src/app/(tabs)/_layout.tsx>) |
| Función nativa: cámara y ubicación | Cámara con `expo-camera` en [`CamaraFotoReporte.tsx`](app-movil/src/components/camara/CamaraFotoReporte.tsx); ubicación con `expo-location` en [`ubicacionGps.ts`](app-movil/src/services/ubicacionGps.ts) |
| API con manejo de errores visible | Llamadas a Supabase en [`reportesNube.ts`](app-movil/src/services/reportesNube.ts) y [`autenticacionNube.ts`](app-movil/src/services/autenticacionNube.ts); los errores se traducen a mensajes en español en [`errores.ts`](app-movil/src/services/errores.ts) y se muestran en pantalla (estado de error con «Reintentar» en las listas y pantalla [`error-envio.tsx`](app-movil/src/app/error-envio.tsx)) |
| Nube con Supabase (nada solo en el teléfono) | Con `EXPO_PUBLIC_USAR_NUBE=true`, los reportes, perfiles y fotos se guardan en Supabase y las cuentas usan Supabase Auth: cliente en [`supabase.ts`](app-movil/src/lib/supabase.ts) y esquema en [`nube/schema.sql`](nube/schema.sql) |
| Control de versiones: una rama por integrante y commits de todos | Ramas `MV242667`, `ES232712` y `PA242675` en GitHub, además de ramas por tarea; los tres integrantes tienen commits en el historial |

## Tecnologías

La aplicación móvil utiliza las siguientes tecnologías:

- **Expo:** entorno y herramientas para desarrollar y ejecutar la aplicación.
- **React Native:** construcción de interfaces móviles.
- **expo-router:** navegación y organización de pantallas mediante rutas.
- **NativeWind:** estilos mediante clases similares a Tailwind CSS.
- **TypeScript:** tipado estático para el código.
- **Supabase:** servicios de autenticación y almacenamiento de datos en la nube.

## Cómo ejecutar

Requisitos: Node.js LTS y la app **Expo Go** en el celular (Android o iOS).

```bash
cd app-movil
npm install
npx expo start
```

Escanea el código QR con Expo Go (en iOS, con la cámara). El celular y la computadora deben estar en la misma red. Pulsando `w` en la terminal también se abre la versión web.

### Con datos de ejemplo

No necesita Supabase ni credenciales. Usa `EXPO_PUBLIC_USAR_NUBE=false` (o no crees el `.env`) y ejecuta la app normalmente. Civora usa datos de ejemplo en memoria, que se reinician al recargar la app.

### Con la nube

1. Crea el proyecto de Supabase siguiendo la [guía de la nube](nube/README.md).
2. Copia `app-movil/.env.example` como `app-movil/.env`.
3. Llena las variables:

   ```env
   EXPO_PUBLIC_USAR_NUBE=true
   EXPO_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anon
   ```

4. Reinicia Expo limpiando la caché: `npx expo start -c`.

El archivo `.env` no se sube a Git. En este README y en el código nunca va una clave real: los valores de arriba son solo de ejemplo.

## Usuarios de prueba

- **Con la nube:** las cuentas son reales y se crean desde *Crear cuenta*. El rol se lee de la tabla `perfiles` y la cuenta de la directiva se asigna a mano.
- **Con datos de ejemplo:** cualquier correo y contraseña sirven. Los correos que empiezan con `directiva` entran como directiva; los demás, como vecino.

El detalle está en el [README de la app](app-movil/README.md#usuarios-de-prueba).

## Seguridad

- Las credenciales se leen de variables de entorno en `app-movil/.env`, que está en `.gitignore`; solo se versiona `app-movil/.env.example`.
- Las reglas de acceso por filas (RLS) de [`nube/schema.sql`](nube/schema.sql) limitan qué puede ver y cambiar cada usuario según su rol.
- La clave anónima (*anon*) de Supabase es pública por diseño y depende de esas reglas; la clave secreta del servicio (*service_role*) no está en el repositorio ni en la app.

## Estructura del repositorio

| Carpeta | Contenido |
|---|---|
| [`app-movil/`](app-movil/) | App móvil (producto principal): Expo + React Native, expo-router, NativeWind y TypeScript. Incluye la plantilla `.env.example`. Ver su [README](app-movil/README.md). |
| [`prototipo-web/`](prototipo-web/) | Prototipo web del Lab Fase 1 (Next.js), ya calificado; se conserva como referencia. |
| [`nube/`](nube/) | Esquema de datos, migraciones, reglas de acceso, pruebas SQL y guía del servicio en la nube (Fases 3 y 4). |
| [`docs/`](docs/) | Documento técnico y entregables de diseño (T Fase 2), con resultados de entrevistas y pruebas con usuarios. |

## Flujo de trabajo del equipo

- Una rama por integrante, con su número de carné: `MV242667`, `ES232712`, `PA242675`.
- Los cambios se integran a `main` mediante pull requests, salvo el commit final de cada fase.
- Al terminar cada laboratorio se hace un commit **«Fase N»** directamente en `main`.
- Antes de empezar a trabajar, `git pull origin main`.

## Integrantes

| Nombre | Carné |
|---|---|
| Carlos Eduardo Merino Ventura | MV242667 |
| Rafael Alejandro Escorcia Siliézar | ES232712 |
| Rodrigo Daniel Pineda Ardón | PA242675 |
