import { type PrivacySettings } from '@/config/privacy';

import { labelled, list, text, type PolicySection } from './policy-blocks';

// Quién responde, qué datos se tratan, quién los ve y con qué autorización.

export function responsibleSection(settings: PrivacySettings): PolicySection {
  return {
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
  };
}

export function dataSection(): PolicySection {
  return {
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
  };
}

export function accessSection(): PolicySection {
  return {
    title: '3. Quién puede ver los datos',
    blocks: [
      list(
        'Cada productor ve lo de su unidad productiva; sus empleados, solo lo que su rol permite y las fincas que tienen asignadas.',
        'La administración de la asociación ve los registros de los productores, las fincas de todos y los indicadores y reportes de producción, calidad y ventas.',
        'Quien administra técnicamente el sistema puede acceder a la base de datos para operarla y dar soporte, con deber de reserva.',
      ),
    ],
  };
}

export function authorizationSection(): PolicySection {
  return {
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
  };
}
