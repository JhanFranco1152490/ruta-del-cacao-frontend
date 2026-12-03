# Ruta del Cacao — Frontend

Aplicación Next.js (App Router) del sistema de trazabilidad de la producción de cacao en Norte
de Santander. Se conecta al backend Django por HTTP. La estructura del código, la capa de API y
las reglas de trabajo están en `AGENTS.md`.

## Qué hace hoy

### Sprint 4 (11/11 – 30/11/2026)

- **Indicadores:** el panel del productor (producción por parcela y por mes, calidad, también por
  variedad, existencias y ventas) y el de la asociación, por finca y por productor, con gráficos
  propios y periodos de 3, 6 y 12 meses.
- **Reportes:** producción, calidad, inventario, comercialización y trazabilidad del productor, y los
  de la asociación por finca; se descargan en PDF, Excel o CSV.
- **Historia de un lote:** su recorrido de la cosecha a la venta en una línea de tiempo, y la lista de
  lotes filtrada por finca o parcela.
- **Código QR y trazabilidad pública:** el QR de un lote clasificado se descarga en PNG o SVG; quien lo
  escanea ve, sin cuenta, el origen, las fechas del proceso y la calidad. Nunca precios, compradores
  ni personas.
- **Bitácora de cambios:** quién cambió qué y cuándo en la unidad productiva, con el valor anterior y
  el nuevo, filtrable por persona, tipo de registro y periodo. Solo la ve el Productor.

### Sprint 3 (26/10 – 10/11/2026)

- **Fermentación y secado:** listas de trabajo del día con la línea de tiempo de cada lote, volteos y
  bitácora diaria también sin conexión, y finalizar con el rendimiento.
- **Parámetros de poscosecha:** los valores con los que se evalúan el secado y la fermentación, con su
  línea base.
- **Alertas de poscosecha:** avisos de registros pendientes y desvíos de temperatura, pH y humedad, en
  la campana y como push.
- **Calidad:** evaluar el grano de un lote seco, clasificarlo por calibre o descartarlo.
- **Bodega:** ingresar lotes clasificados, existencias, salidas con motivo, mover el cacao y bodegas
  de cada finca. La ficha del lote muestra sus etapas de la fermentación a la bodega.
- **Compradores y ventas:** directorio de compradores; registrar una venta (el comprador se puede
  registrar sin salir de ella), adjuntar su soporte, imprimir un comprobante y anularla. Se consultan
  también sin conexión.

### Sprint 2 (05/10 – 22/10/2026)

- **Insumos e inventario:** catálogo de insumos de cada productor y sus existencias por finca
  (entradas, conteos y salidas), con el historial de movimientos.
- **Actividades y calendario:** programar, reprogramar y registrar la realización con los insumos
  usados; cinco vistas (Mes, Semana, Lista, Por parcela y Pendientes) con recuento por estado, filtros
  en la URL y programar desde un día. Retrasada y vencida salen de la fecha.
- **Alcance por finca:** cada empleado trabaja en una o varias fincas, o en todas, y solo alcanza lo
  de ellas; el Capataz/Operario es de una.
- **Sanidad:** monitoreo con las unidades evaluadas y la incidencia de cada plaga o enfermedad (o sin
  presencia), control fitosanitario programado o registrado desde una detección, historial de todas
  las parcelas, detecciones que esperan control y fotos de evidencia. Catálogo de plagas y
  enfermedades que administra la asociación.
- **Alertas:** campana con bandeja (actividad próxima, retrasada o vencida; control pendiente) y
  notificaciones push.
- **Cosechas y lotes:** registrar una cosecha (también sin conexión), consultarla por mes, corregirla
  y formar su lote con el código de trazabilidad.
- **Infraestructura de poscosecha:** cajones de fermentación y marquesinas de secado de cada finca,
  con su capacidad y su estado.
- **Experiencia:** el menú agrupado por tarea; avisos flotantes al guardar y vuelta a la pantalla de
  origen con sus filtros; «atrás» cierra el modal en el celular; abrir una finca en Google Maps;
  una **pasada de diseño** (encabezados de color por tipo de pantalla, cifras, secciones, filtros
  unificados, tablas que pasan a tarjetas en celular), **ilustraciones** por módulo en los estados
  vacíos y **animaciones** cortas que respetan «reducir movimiento».
- **Demostración:** el inicio de sesión trae un menú plegable de cuentas de demostración (ver abajo).

Las reglas de diseño y de código que salieron de esa pasada están en `docs/ui/design-system.md` y en
`AGENTS.md` (sección «Interfaz» y «Reglas de diseño del código»).

### Sprint 1 (14/09 – 04/10/2026)

- **Sesión:** inicio con correo o documento, activación de la cuenta y recuperación de la
  contraseña por correo, cierre de sesión y bloqueo tras varios intentos fallidos.
- **Productores** (asociación): registro, búsqueda sin tildes, edición, activación y
  eliminación de uno creado por error.
- **Usuarios y roles:** cuentas de cada productor y de sus empleados, roles propios con
  permisos delegables, activación y reenvío del correo de activación.
- **Fincas:** registro con punto en el mapa o GPS, mapa por municipios de Norte de Santander y
  lectura de las fincas de todos por la asociación.
- **Parcelas:** contorno dibujado en el mapa o caminado con GPS, área calculada, reglas de área
  disponible y de superposición con ajuste sugerido.
- **Caracterización productiva:** siembras por variedad, fecha, árboles, propagación y etapa;
  manejo y sombra de la parcela, con historial de versiones.
- **Sin conexión:** la app abre y recarga sin red; fincas, parcelas y fichas se guardan en el
  dispositivo y se envían solas al volver la conexión, con una bandeja para corregir o descartar
  lo que el servidor rechace. Ver "Qué funciona sin conexión".

## Desarrollo local

La versión de pnpm está fijada en el campo `packageManager` de `package.json`, y Corepack
(incluido con Node) la instala sola. Una vez por máquina, activa el comando `pnpm`:

```bash
corepack enable
```

En Windows, si falla por permisos (Node instalado en `C:\Program Files`), usa una carpeta
de tu usuario que ya esté en el `PATH` (en PowerShell; la carpeta puede no existir aún):

```powershell
New-Item -ItemType Directory -Force "$env:APPDATA\npm"
corepack enable --install-directory "$env:APPDATA\npm"
```

Comprueba con `pnpm -v`: debe mostrar la versión de `packageManager`. Sin este paso, el
hook de pre-commit no encuentra `pnpm` y el commit falla.

1. Instalar dependencias con `pnpm install`.
2. Copiar `.env.example` a `.env.local` si se necesita cambiar la URL del backend
   (`NEXT_PUBLIC_API_URL`). En desarrollo y pruebas, si no está definida, se usa
   `http://localhost:8000`.
3. Configurar y levantar el backend con PostgreSQL y sus migraciones aplicadas.
   Para el frontend local, Django necesita estos valores en su `.env`:

   ```dotenv
   CORS_ALLOWED_ORIGINS=http://localhost:3000
   CSRF_TRUSTED_ORIGINS=http://localhost:3000
   FRONTEND_URL=http://localhost:3000
   AUTH_COOKIE_SECURE=False
   AUTH_COOKIE_SAMESITE=Lax
   ```

4. Ejecutar `pnpm dev` y abrir `http://localhost:3000`.
5. Ingresar con una de las cuentas de demostración (ver abajo), después de cargarlas en el
   backend con `python manage.py seed_demo_data`. No hay registro público.

Usar `localhost` en ambos servidores; mezclarlo con `127.0.0.1` afecta el envío
de cookies. Si cambia el puerto del frontend, actualizar ambos orígenes y
`FRONTEND_URL` en Django. Reiniciar los servidores tras cambiar variables.

## Entornos

| Entorno | Rama | Aplicación | API (`NEXT_PUBLIC_API_URL`) |
| --- | --- | --- | --- |
| Producción | `main` | https://rutadelcacao.escapate.tours/ | https://api-rutadelcacao.escapate.tours |
| Staging | `dev` | https://staging-rutadelcacao.escapate.tours/ | https://api-staging-rutadelcacao.escapate.tours |

Cada entorno se compila con la API de su mismo entorno: `NEXT_PUBLIC_API_URL` se incrusta al
compilar, así que cambiarla exige un nuevo despliegue, y va sin barra final.

## Qué funciona sin conexión

La interfaz **no explica** qué se puede hacer sin red (no hay tutorial ni aviso), así que queda
escrito aquí. La app es una PWA: abre y recarga sin conexión, y lo capturado se guarda en el
dispositivo y se envía solo al volver la red.

- **Antes de salir al campo, con conexión:** abrir la app e iniciar sesión; abrir **Mis fincas** y
  el detalle de cada finca que se va a trabajar (sin red solo se ven las que ya se abrieron); y
  abrir una vez la ficha de caracterización para guardar el catálogo de variedades.
- **Sin conexión sí se puede:** abrir la app mientras el último inicio de sesión confirmado por el
  servidor sea de menos de 7 días; ver fincas y parcelas ya abiertas ("Datos guardados el …");
  registrar y editar fincas, parcelas (contorno por mapa o GPS, con las revisiones de área,
  superposición y distancia en el dispositivo) y fichas de caracterización; **registrar la
  realización de una actividad**, un **monitoreo** (con su control y sus fotos) y una **cosecha**,
  y formar un lote con ella (recibe su código al llegar al servidor); consultar insumos y
  existencias, el calendario, el historial de sanidad, los cajones y marquesinas y las
  notificaciones con la última copia guardada; y **cerrar sesión** (se cierra en el dispositivo y el
  servidor se entera al volver la red).
- **Qué falta enviar:** el encabezado muestra la conexión y los registros pendientes. Si el
  servidor rechaza uno, cae en la bandeja del dispositivo con el motivo, y se puede **Corregir** o
  **Descartar**. Los pendientes se conservan al cerrar sesión.
- **Sin conexión no se puede:** ver los mapas base (los polígonos y el GPS sí); abrir Productores,
  Usuarios, Roles ni Variedades; abrir la lista de Lotes, la historia de un lote, Indicadores,
  Reportes, la Bitácora de cambios ni la página pública de un QR; activar, desactivar o eliminar; ver
  el historial de una ficha;
  programar, reprogramar o eliminar actividades; registrar o editar insumos, cajones y marquesinas;
  "Mi cuenta" ni cambiar la contraseña; ni abrir una finca o parcela que nunca se abrió con red.
  **Guardar** se deshabilita tras 7 días sin que el servidor confirme la sesión.
- **Cómo probarlo:** con conexión, preparar el dispositivo como arriba y luego cortar la red
  (Herramientas del navegador → Red → Sin conexión, o modo avión). En `next dev` el Service Worker
  no se registra: usar `pnpm build && pnpm start`.

## Cuentas de demostración

La pantalla de inicio de sesión tiene un menú plegable, «Cuentas de demostración», con seis
cuentas públicas: el **Administrador de la asociación**, un **Productor**, el **Capataz de La
Esperanza**, un **Operario de El Mirador**, un **Encargado de calidad** y un **Comercializador**, cada
una con un botón que llena el formulario. Existen para que quien evalúa la aplicación entre sin pedir
una cuenta, y solo funcionan donde el backend corrió su comando `seed_demo_data`, que las crea con los
mismos correos y contraseña. Los datos que las acompañan (productores, fincas, parcelas y fichas;
en La Esperanza, insumos, infraestructura, labores, monitoreos, cosechas, lotes en cada estado,
compradores, ventas y varios meses de producción; y lo que usa el Operario en El Mirador) son
inventados.

Los correos y la contraseña están en `src/features/auth/components/demo-accounts.tsx`; si
cambian en el backend, cambian ahí. El banner se retira (ese archivo y su uso en
`login-form.tsx`) cuando la aplicación reciba datos reales.

## Variables de entorno

| Variable              | Uso                                                                  |
| --------------------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | URL base del backend (sin barra final). Se incrusta al compilar.     |
| `NEXT_PUBLIC_ASSOCIATION_NAME` | Nombre de la asociación en el pie de la página pública de trazabilidad y en la política de datos. Se incrusta al compilar; sin valor, un nombre genérico. |
| `NEXT_PUBLIC_ASSOCIATION_NIT`, `NEXT_PUBLIC_ASSOCIATION_ADDRESS`, `NEXT_PUBLIC_ASSOCIATION_CITY` | Identificación de quien responde por los datos personales, en la política de datos. |
| `NEXT_PUBLIC_PRIVACY_EMAIL`, `NEXT_PUBLIC_PRIVACY_PHONE`, `NEXT_PUBLIC_PRIVACY_EFFECTIVE_DATE` | Canal para las solicitudes de los titulares y fecha de vigencia de la política. |
| `NEXT_PUBLIC_PRIVACY_AREA` | Opcional: área que atiende las solicitudes. |

Si falta alguna de las variables obligatorias de la política, su página avisa que la instalación es
de demostración y no se deben registrar datos de personas reales.

`NEXT_PUBLIC_API_URL` es **obligatoria en producción**: `pnpm build` falla si no está
definida, para no publicar una app que apunte a `localhost`. Para comprobar el build en
local: `NEXT_PUBLIC_API_URL=http://localhost:8000 pnpm build`.

## Comandos

| Comando              | Qué hace                                                                    |
| -------------------- | --------------------------------------------------------------------------- |
| `pnpm dev`           | Servidor de desarrollo en `http://localhost:3000`.                          |
| `pnpm build`         | Compila para producción (requiere `NEXT_PUBLIC_API_URL`).                   |
| `pnpm test`          | Corre todas las pruebas una vez (Vitest).                                   |
| `pnpm test:watch`    | Pruebas en modo interactivo.                                                |
| `pnpm test:coverage` | Pruebas con reporte de cobertura.                                           |
| `pnpm lint`          | ESLint.                                                                     |
| `pnpm typecheck`     | Regenera los tipos de rutas de Next.js y revisa los tipos con `tsc`.        |
| `pnpm gen:api`       | Regenera `src/lib/api/schema.d.ts` desde el esquema OpenAPI del backend.    |

### Regenerar los tipos de la API

Los tipos de la API no se escriben a mano: salen de `src/lib/api/schema.d.ts`, generado
con `pnpm gen:api`. El comando lee `http://localhost:8000/api/schema`, que el backend solo
sirve con `DEBUG=True`, así que hay que tenerlo en marcha en ese modo. El archivo generado
se commitea. Tras regenerarlo, `pnpm typecheck` muestra qué código hay que ajustar.

## Flujo de sesión

Los tokens de acceso y renovación permanecen en cookies HttpOnly administradas por Django;
el frontend nunca los guarda. Antes de cada petición que modifica datos, el cliente obtiene
`/api/auth/csrf` y envía el `csrf_token` recibido como `X-CSRFToken`.

Las pantallas protegidas consultan `/api/auth/me`. Ante un 401 en un endpoint que usa el
token de acceso, el cliente renueva la sesión una sola vez (las peticiones simultáneas
comparten la renovación dentro de la pestaña) y repite la petición. Si la renovación
falla, la persona vuelve al inicio de sesión. Cerrar sesión siempre se puede: con conexión se
revoca en el servidor; sin conexión se cierra en el dispositivo (se olvida la copia de la sesión y
las lecturas guardadas, y se conservan los registros sin enviar) y el cierre en el servidor queda
pendiente. Mientras esté pendiente, nada restaura la sesión: al volver la red se envía antes de
preguntar quién entró o de iniciar sesión otra vez. Si el servidor responde con un error, la
persona sigue en su pantalla y puede reintentar.

La recuperación envía el correo registrado y abre
`/restablecer-contrasena?uid=…&token=…` desde el enlace que genera Django (en desarrollo
se imprime en la consola del backend). La nueva contraseña debe tener entre 8 y 50
caracteres; Django aplica las validaciones adicionales y sus errores se muestran en el
formulario.

Los correos de activación y de recuperación **pueden llegar a la carpeta de spam**, en especial
a buzones institucionales: la propia app lo recuerda al enviarlos. Que lleguen a la bandeja
depende del dominio de envío del backend (SPF, DKIM y DMARC), no de este repo. Las cuentas de
demostración no necesitan correo.

En despliegue se requiere HTTPS y cookies Secure. Frontend y API deben estar
en un mismo sitio compatible con SameSite=Lax, como subdominios del mismo dominio.
Dominios independientes requieren evaluar las restricciones de cookies entre sitios.

## Verificación

```sh
pnpm exec prettier --write . && pnpm exec prettier --check .
pnpm lint
pnpm typecheck
pnpm test
NEXT_PUBLIC_API_URL=http://localhost:8000 pnpm build
```

Las pruebas del frontend simulan HTTP con MSW; no sustituyen la comprobación con Django
y PostgreSQL. Para comprobar el recorrido real: iniciar sesión con documento y
correo, recargar la pantalla de inicio, cerrar sesión, solicitar recuperación y utilizar el
enlace recibido; en Productores, filtrar, paginar y recargar (los filtros viven en la
URL), crear, editar, desactivar y reactivar. Verificar también credenciales incorrectas y
desconexión del backend. Usar únicamente cuentas de prueba.
