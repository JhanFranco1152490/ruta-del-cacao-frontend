import { POLICY_VERSION, type PrivacySettings } from '@/config/privacy';

// El texto de la política de tratamiento de datos. Un cambio importante aquí sube `POLICY_VERSION`
// y la versión vigente del servidor: así se vuelve a pedir la aceptación.

export type PolicyBlock =
  | { kind: 'text'; label?: string; text?: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'table'; columns: string[]; rows: string[][] };

export type PolicySection = { title: string; blocks: PolicyBlock[] };

const text = (value: string): PolicyBlock => ({ kind: 'text', text: value });
const labelled = (label: string, value?: string): PolicyBlock => ({
  kind: 'text',
  label,
  text: value,
});
const list = (...items: string[]): PolicyBlock => ({ kind: 'list', items });

export const POLICY_INTRO =
  'Esta política explica qué datos personales recoge esta aplicación de gestión y trazabilidad de la producción de cacao, para qué los usa, cómo los protege y cómo sus titulares pueden conocerlos, corregirlos o pedir que se borren, en cumplimiento de la Ley 1581 de 2012.';

export function buildPolicy(settings: PrivacySettings): PolicySection[] {
  return [
    {
      title: '1. Responsable, alcance y marco legal',
      blocks: [
        labelled(
          'Responsable del tratamiento',
          `${settings.name}, NIT ${settings.nit}, ${settings.address}, ${settings.city}. Teléfono ${settings.phone}. Correo para asuntos de datos personales: ${settings.email}.`,
        ),
        labelled('Quién atiende las solicitudes', `${settings.area}.`),
        labelled(
          'Alcance',
          'todos los datos personales que se registran en esta instalación de Ruta del Cacao: los de productores, empleados de las fincas, administradores de la asociación y compradores, y de toda persona que use el sistema.',
        ),
        labelled(
          'Marco legal',
          'artículo 15 de la Constitución Política, Ley Estatutaria 1581 de 2012 y Decreto 1377 de 2013, compilado en el Decreto Único 1074 de 2015. La autoridad de vigilancia es la Superintendencia de Industria y Comercio (SIC).',
        ),
        labelled(
          'Definiciones',
          'titular es la persona a quien se refieren los datos; responsable es quien decide sobre la base de datos y su uso; encargado es quien trata los datos por cuenta del responsable; tratamiento es cualquier operación sobre los datos: recogerlos, guardarlos, usarlos, circularlos o suprimirlos.',
        ),
      ],
    },
    {
      title: '2. Datos y finalidad',
      blocks: [
        text(
          'El sistema pide los datos necesarios para registrar la producción y la trazabilidad del cacao.',
        ),
        {
          kind: 'table',
          columns: ['Titular', 'Datos', 'Para qué se usan'],
          rows: [
            [
              'Usuarios (administrador, productor, capataz, operario, encargado de calidad y bodega, comercializador)',
              'Nombres y apellidos, tipo y número de documento, correo, teléfono, rol y fincas asignadas',
              'Crear y activar la cuenta, iniciar sesión, recuperar la contraseña, asignar permisos y registrar quién hizo cada operación',
            ],
            [
              'Productores',
              'Lo anterior, más código de asociado, fecha de vinculación, municipio y datos de sus fincas y parcelas (ubicación, altitud y polígonos)',
              'Caracterizar la unidad productiva, reconstruir la procedencia de cada lote y elaborar indicadores y reportes',
            ],
            [
              'Compradores',
              'Nombre o razón social, tipo y número de documento, persona de contacto, teléfono, correo y soportes de factura',
              'Registrar ventas y conservar su soporte',
            ],
            [
              'Todos los usuarios',
              'Fotos de evidencia, bitácora de cambios (usuario, fecha y hora), registro de inicios de sesión y suscripción a notificaciones',
              'Evidencia de labores y controles, auditoría, seguridad y avisos de alertas',
            ],
            [
              'Uso técnico',
              'Cookies de sesión estrictamente necesarias y dirección IP',
              'Mantener la sesión segura y bloquear intentos fallidos repetidos',
            ],
          ],
        },
        labelled(
          'Datos guardados en el dispositivo',
          'para trabajar sin conexión, el dispositivo guarda una copia de lo que el usuario consulta, que puede incluir compradores y ventas, y los registros pendientes de enviar. La copia de consulta se borra al cerrar sesión; los pendientes se conservan en el dispositivo hasta enviarse o descartarse. Quien use un equipo compartido debe cerrar sesión.',
        ),
        labelled(
          'Ubicación y cámara',
          'el sistema usa la ubicación del dispositivo para marcar fincas y parcelas, y la cámara para las fotos de evidencia, solo con el permiso que el navegador pide al usuario.',
        ),
        labelled(
          'Reportes',
          'el sistema permite exportar reportes a PDF, Excel y CSV. Quien los descarga responde por su cuidado.',
        ),
        labelled(
          'Consulta pública por código QR',
          'muestra el nombre de la finca, el municipio, el departamento, la variedad, las fechas de las etapas y los resultados de calidad del lote. No muestra nombres de personas como tales, documentos, teléfonos, precios ni compradores; si el nombre de una finca incluye el de una persona, se verá en la consulta.',
        ),
        text('Los datos no se venden ni se ceden a terceros para publicidad.'),
      ],
    },
    {
      title: '3. Quién puede ver los datos',
      blocks: [
        list(
          'Cada productor ve lo de su unidad productiva; sus empleados, solo lo que su rol permite y las fincas que tienen asignadas.',
          'La administración de la asociación ve los registros de los productores, las fincas de todos y los indicadores y reportes de producción, calidad y ventas.',
          'Quien administra técnicamente el sistema puede acceder a la base de datos para operarla y dar soporte, con deber de reserva.',
        ),
      ],
    },
    {
      title: '4. Autorización, datos sensibles y menores de edad',
      blocks: [
        labelled(
          'Autorización',
          'los datos se tratan con la autorización previa, expresa e informada del titular. Los usuarios la otorgan al activar su cuenta o, si ya la tenían, al ingresar. Quien registra a un productor o a un comprador debe haber obtenido antes su autorización y declararlo en el sistema. El responsable conserva constancia de la fecha, la versión y quién la registró.',
        ),
        text(
          'Quien registra datos de empleados o compradores debe informarles esta política.',
        ),
        labelled(
          'Datos sensibles',
          'el sistema no pide datos sensibles (origen racial o étnico, salud, orientación política, religiosa o sexual, datos biométricos) y nadie está obligado a entregarlos. Las fotos de evidencia deben mostrar cultivos y labores, no personas.',
        ),
        labelled(
          'Niñas, niños y adolescentes',
          'el sistema no está dirigido a menores de 18 años y no se deben registrar sus datos.',
        ),
      ],
    },
    {
      title: '5. Derechos de los titulares y cómo ejercerlos',
      blocks: [
        text('Como titular, usted tiene derecho a:'),
        list(
          'conocer, actualizar y rectificar sus datos;',
          'pedir prueba de la autorización que otorgó;',
          'saber, si lo pide, qué uso se les ha dado;',
          'revocar la autorización o pedir que se supriman, cuando no exista un deber legal o contractual de conservarlos;',
          'acceder gratis a sus datos;',
          'presentar quejas ante la SIC, después de agotar el trámite ante el responsable.',
        ),
        labelled(
          'Quién puede pedir',
          'el titular, sus causahabientes, su representante o apoderado, o quien actúe por estipulación a favor de otro, acreditando esa calidad.',
        ),
        labelled(
          'Cómo',
          'escriba al correo de la sección 1 con su nombre, tipo y número de documento, la descripción de los hechos y lo que pide, un correo o dirección para la respuesta y los documentos que quiera hacer valer. Los usuarios pueden consultar sus datos básicos en Mi cuenta; las correcciones se piden por el mismo correo o a quien creó la cuenta.',
        ),
        {
          kind: 'table',
          columns: ['Tipo de solicitud', 'Plazo de respuesta'],
          rows: [
            [
              'Consulta (qué datos se tienen y cómo se usan)',
              '10 días hábiles desde que se recibe; si no es posible, se informa el motivo y se responde en máximo 5 días hábiles más',
            ],
            [
              'Reclamo (corregir, actualizar, suprimir o revocar)',
              '15 días hábiles desde el día siguiente a su recibo; si no es posible, se informa el motivo y se responde en máximo 8 días hábiles más',
            ],
          ],
        },
        text(
          'Si el reclamo está incompleto, se pide completarlo dentro de los 5 días siguientes a su recibo. Si pasan dos meses sin que se complete, se entiende que se desistió.',
        ),
      ],
    },
    {
      title: '6. Encargados, transmisión y seguridad',
      blocks: [
        text(
          'Para operar el sistema, el responsable se apoya en proveedores que tratan datos por su cuenta y solo para prestar su servicio:',
        ),
        {
          kind: 'table',
          columns: ['Proveedor', 'Servicio', 'Datos a los que accede'],
          rows: [
            [
              'Railway',
              'Alojamiento de la aplicación y la base de datos, con sus respaldos',
              'Todos los datos del sistema',
            ],
            [
              'Resend',
              'Correos de activación y recuperación de cuenta',
              'Nombre y correo del destinatario',
            ],
            [
              'Sentry (si está activo)',
              'Registro de errores técnicos',
              'Datos técnicos de la petición, sin identificar al usuario',
            ],
          ],
        },
        text(
          'Estos proveedores pueden tener servidores fuera de Colombia. La transmisión se hace bajo acuerdos que les exigen usar los datos solo para el servicio y protegerlos.',
        ),
        labelled('Otros servicios que reciben información técnica'),
        list(
          'los mapas se cargan de OpenStreetMap, Stadia Maps y Esri, que reciben la dirección IP y la zona que se está viendo;',
          'si el usuario pulsa abrir una ubicación en Google Maps, Google recibe las coordenadas;',
          'si activa las notificaciones, estas pasan por el servicio de su navegador (por ejemplo, de Google, Apple o Mozilla).',
        ),
        labelled('Medidas de seguridad'),
        list(
          'contraseñas guardadas con hash (PBKDF2-SHA256), nunca en texto claro;',
          'sesión en cookies HttpOnly y Secure, con credenciales de 15 minutos que se renuevan mientras se usa el sistema y vencen tras 7 días sin uso, y protección CSRF;',
          'bloqueo de 15 minutos tras 5 intentos fallidos;',
          'conexión cifrada (HTTPS con HSTS) y cabeceras de seguridad;',
          'permisos por acción y alcance por productor y finca;',
          'documento y teléfono enmascarados en los listados de productores y de cuentas (en el directorio de compradores se ven completos para quien tiene permiso);',
          'la bitácora registra que cambió un dato personal, sin mostrar su valor;',
          'claves y credenciales fuera del código;',
          'respaldos diarios de la base de datos.',
        ),
      ],
    },
    {
      title: '7. Conservación, supresión y vigencia',
      blocks: [
        labelled(
          'Conservación',
          'los datos se conservan mientras la cuenta o la relación esté activa y mientras sean necesarios para la trazabilidad de los lotes. Los registros de ventas y sus soportes, además, por el tiempo que la ley exija para los documentos comerciales y contables. Los respaldos se conservan máximo 7 días.',
        ),
        labelled(
          'Supresión',
          'cuando el titular lo pide y no hay un deber de conservarlos, el responsable elimina sus datos o les quita lo que lo identifica. La historia de un lote puede conservarse sin esos datos, y la auditoría de un registro eliminado puede conservar su código y nombre.',
        ),
        labelled(
          'Vigencia de las bases de datos',
          'mientras se cumplan las finalidades de esta política y los plazos de conservación.',
        ),
        labelled(
          'Cambios',
          'los cambios importantes se informan en el sistema antes de aplicarse y se pide aceptar la versión nueva. Si cambia la finalidad del tratamiento, se pide una nueva autorización.',
        ),
        labelled(
          'Vigencia de la política',
          `desde el ${settings.effectiveDate} (versión ${POLICY_VERSION}).`,
        ),
      ],
    },
  ];
}
