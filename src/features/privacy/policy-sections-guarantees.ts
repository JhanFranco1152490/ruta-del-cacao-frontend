import { POLICY_VERSION, type PrivacySettings } from '@/config/privacy';

import { labelled, list, text, type PolicySection } from './policy-blocks';

// Los derechos de los titulares, la seguridad y cuánto se conservan los datos.

export function rightsSection(): PolicySection {
  return {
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
  };
}

export function processorsSection(): PolicySection {
  return {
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
  };
}

export function retentionSection(settings: PrivacySettings): PolicySection {
  return {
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
  };
}
