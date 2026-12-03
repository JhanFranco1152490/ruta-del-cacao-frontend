import type { components } from '@/lib/api/schema';

// Los filtros de la pantalla Calidad que cambian lo que se pide. La cuenta técnica elige el
// productor; las demás cuentas pasan `null`.
export type QualityFilters = {
  producer: string | null;
  farm: string | null;
  search: string;
  page: number;
};

// Lo que solo filtra la pestaña Cerrados: el resultado y el periodo de cierre (yyyy-MM-dd).
export type QualityClosedFilters = {
  result: 'classified' | 'discarded' | null;
  from: string | null;
  to: string | null;
};

// Los filtros de la pestaña Existencias de Bodega que cambian lo que se pide. `ordering` es el de la
// API (`lot`, `-entry_date`…); `null` deja el orden por defecto.
export type StockFilters = {
  producer: string | null;
  farm: string | null;
  warehouse: string | null;
  grade: 'g1' | 'g2' | null;
  location: string;
  search: string;
  ordering: string | null;
  page: number;
};

// Los filtros de la pestaña Salidas. `from` y `to` son el periodo de la fecha de la salida; `state`
// es `active` (vigentes), `voided` (anuladas) o `null` (las dos).
export type ExitFilters = {
  producer: string | null;
  farm: string | null;
  warehouse: string | null;
  grade: 'g1' | 'g2' | null;
  reason: string | null;
  state: 'active' | 'voided' | null;
  from: string | null;
  to: string | null;
  search: string;
  page: number;
};

// Los filtros de la pantalla Ventas que cambian lo que se pide. El periodo (yyyy-MM-dd, días
// incluidos) es obligatorio; `status` en `null` trae registradas y anuladas.
export type SaleFilters = {
  producer: string | null;
  from: string;
  to: string;
  farm: string | null;
  buyer: string | null;
  status: 'registered' | 'voided' | null;
  search: string;
  page: number;
};

// Lo que cambia las cifras de un panel de indicadores: el periodo (yyyy-MM-dd, días incluidos), la
// finca (solo el del productor) y el productor: la cuenta técnica elige de quién es el panel del
// productor, y la asociación acota su panel a un productor.
export type IndicatorFilters = {
  producer: string | null;
  from: string;
  to: string;
  farm: string | null;
};

// Lo que se pide para un reporte. Lo que no aplica a su vista o a su tipo va en `null`: el periodo
// en el inventario, la parcela y el lote en la asociación, el municipio en el productor.
export type ReportFilters = {
  type: string;
  from: string | null;
  to: string | null;
  producer: string | null;
  municipality: string | null;
  farm: string | null;
  plot: string | null;
  lot: string | null;
};

// Lo que se pide de la bitácora. Lo que no se eligió va en `null`; `producer` solo lo usa la cuenta
// técnica.
export type AuditLogFilters = {
  producer: string | null;
  actor: string | null;
  recordType: string | null;
  // Un registro y una acción exacta solo valen dentro de su tipo.
  recordId: string | null;
  actionGroup: components['schemas']['AuditActionGroupEnum'] | null;
  action: string | null;
  from: string | null;
  to: string | null;
  page: number;
};

export type PendingEntryFilters = {
  producer: string | null;
  farm: string | null;
  search: string;
  page: number;
};

// `active` en `true` trae solo las bodegas que reciben ingresos; `null`, todas.
export type WarehouseFilters = {
  producer: string | null;
  farm: string | null;
  active: boolean | null;
  page: number;
};

export const queryKeys = {
  accounts: {
    all: () => ['accounts'] as const,
    lists: () => ['accounts', 'list'] as const,
    list: (query: object) => ['accounts', 'list', query] as const,
    detail: (id: string) => ['accounts', 'detail', id] as const,
  },
  permissions: () => ['permissions'] as const,
  roles: {
    all: () => ['roles'] as const,
    lists: () => ['roles', 'list'] as const,
    options: () => ['roles', 'list', 'options'] as const,
    list: (query: object) => ['roles', 'list', query] as const,
    detail: (id: string) => ['roles', 'detail', id] as const,
  },
  session: () => ['session'] as const,
  // Aparte de la sesión: la sesión se guarda en el dispositivo y el perfil no.
  profile: () => ['profile'] as const,
  municipalities: () => ['municipalities'] as const,
  producers: {
    all: () => ['producers'] as const,
    lists: () => ['producers', 'list'] as const,
    list: (query: object) => ['producers', 'list', query] as const,
    detail: (id: string) => ['producers', 'detail', id] as const,
    dependents: (id: string) => ['producers', 'dependents', id] as const,
  },
  cacaoVarieties: {
    all: () => ['cacao-varieties'] as const,
    // El catálogo completo de la pantalla de variedades (activas e inactivas).
    list: () => ['cacao-varieties', 'list'] as const,
    // Las activas, que ofrece la ficha de una parcela; con copia en el dispositivo.
    active: () => ['cacao-varieties', 'active'] as const,
  },
  pestsDiseases: {
    all: () => ['pests-diseases'] as const,
    // El catálogo completo de su pantalla (activas e inactivas); se filtra en la pantalla.
    list: () => ['pests-diseases', 'list'] as const,
    // Las activas, que ofrece el buscador de la planilla del monitoreo; con copia en el
    // dispositivo.
    active: () => ['pests-diseases', 'active'] as const,
  },
  agriculturalInputs: {
    all: () => ['agricultural-inputs'] as const,
    // El catálogo completo de un productor (activos e inactivos), con copia en el dispositivo. La
    // cuenta técnica elige el productor; las demás cuentas ven el suyo y pasan `null`.
    list: (producer: string | null) =>
      ['agricultural-inputs', 'list', producer] as const,
    // Los que están en una finca: lo que se ofrece a un empleado al registrar una labor en ella.
    farm: (farmId: string) => ['agricultural-inputs', 'farm', farmId] as const,
    // La búsqueda en todo el catálogo, para traer a la finca un insumo que usa otra.
    catalog: (search: string) =>
      ['agricultural-inputs', 'catalog', search] as const,
  },
  inputStocks: {
    // Lo que invalida una entrada o un conteo, y la salida de una actividad que llega del
    // dispositivo: no siempre se sabe de qué finca era la copia abierta.
    all: () => ['input-stocks'] as const,
    // Las existencias de una finca, con copia en el dispositivo.
    byFarm: (farmId: string) => ['input-stocks', 'farm', farmId] as const,
    // Las de todas las fincas del alcance (de un productor, para la cuenta técnica), para el total.
    totals: (producer: string | null) =>
      ['input-stocks', 'totals', producer ?? ''] as const,
  },
  inputMovements: {
    all: () => ['input-movements'] as const,
    // Los movimientos de un insumo en una finca: solo se piden con conexión, sin copia local.
    list: (inputId: string, farmId: string) =>
      ['input-movements', inputId, farmId] as const,
  },
  agriculturalActivities: {
    // Lo que invalida programar, editar, eliminar o registrar una realización.
    all: () => ['agricultural-activities'] as const,
    // Las actividades programadas en un mes (yyyy-MM), con copia en el dispositivo. La cuenta
    // técnica elige el productor; las demás cuentas ven el suyo y pasan `null`.
    month: (producer: string | null, month: string) =>
      ['agricultural-activities', 'month', producer ?? '', month] as const,
    detail: (id: string) => ['agricultural-activities', 'detail', id] as const,
    // Las actividades sin realizar hasta hoy más unos días, sin límite hacia atrás: lo que lee la
    // vista de pendientes, con copia en el dispositivo.
    pending: (producer: string | null) =>
      ['agricultural-activities', 'pending', producer ?? ''] as const,
    // Las cuentas a las que se puede asignar una labor, con copia en el dispositivo.
    assignees: (producer: string | null) =>
      ['agricultural-activities', 'assignees', producer ?? ''] as const,
    // La realización de una actividad que sigue en la cola del dispositivo de esta persona.
    queued: (userId: string, id: string) =>
      ['agricultural-activities', 'queued', userId, id] as const,
  },
  harvests: {
    // Lo que invalida registrar, corregir o eliminar una cosecha, y conformar o eliminar un lote,
    // que cambia el lote que muestra cada cosecha.
    all: () => ['harvests'] as const,
    // Las cosechas de un mes (yyyy-MM), con copia en el dispositivo. La cuenta técnica elige el
    // productor; las demás cuentas ven el suyo y pasan `null`.
    month: (producer: string | null, month: string) =>
      ['harvests', 'month', producer ?? '', month] as const,
    detail: (id: string) => ['harvests', 'detail', id] as const,
    // Las cuentas que pueden ser recolectoras, con copia en el dispositivo.
    collectors: (producer: string | null) =>
      ['harvests', 'collectors', producer ?? ''] as const,
    // Una cosecha que sigue en la cola del dispositivo de esta persona.
    queued: (userId: string, id: string) =>
      ['harvests', 'queued', userId, id] as const,
  },
  lots: {
    // Lo que invalida conformar o eliminar un lote.
    all: () => ['lots'] as const,
    // Una página de la lista con sus filtros: solo con conexión, sin copia local.
    list: (query: object) => ['lots', 'list', query] as const,
    // Cuántos lotes y kilos hay en cada estado, con los filtros de la lista menos el estado.
    summary: (query: object) => ['lots', 'summary', query] as const,
    detail: (id: string) => ['lots', 'detail', id] as const,
    // La historia de un lote: solo con conexión, sin copia local.
    history: (id: string) => ['lots', 'history', id] as const,
    // El buscador por código de un filtro (los reportes), solo con conexión.
    search: (query: object) => ['lots', 'search', query] as const,
    // El dibujo del código QR de un lote: sale de su dirección, sin pedir nada al servidor.
    qrImage: (url: string) => ['lots', 'qr-image', url] as const,
  },
  // La trazabilidad pública de un lote, la que abre su código QR: no necesita sesión.
  traceability: {
    detail: (token: string) => ['traceability', token] as const,
  },
  fermentation: {
    // Lo que invalida iniciar, corregir el inicio, finalizar o cambiar un volteo.
    all: () => ['fermentation'] as const,
    // Las fermentaciones en curso de un productor, sin paginar y con copia en el dispositivo. La
    // cuenta técnica elige el productor; las demás cuentas pasan `null`.
    list: (producer: string | null) =>
      ['fermentation', 'list', producer ?? ''] as const,
    // Los lotes Generado, listos para iniciar su fermentación: solo con conexión. Cuelga de
    // `fermentation` porque iniciar una los saca de la lista.
    ready: (producer: string | null) =>
      ['fermentation', 'ready', producer ?? ''] as const,
    // La fermentación de un lote, en curso o terminada.
    detail: (lotId: string) => ['fermentation', 'detail', lotId] as const,
    // Los cajones libres y los responsables para iniciar o corregir el inicio: solo con conexión.
    startOptions: (lotId: string) =>
      ['fermentation', 'start-options', lotId] as const,
    // Un volteo que sigue en la cola del dispositivo de esta persona.
    queued: (userId: string, turnId: string) =>
      ['fermentation', 'queued', userId, turnId] as const,
  },
  drying: {
    // Lo que invalida iniciar, corregir el inicio, finalizar o cambiar una bitácora.
    all: () => ['drying'] as const,
    // Los secados en curso de un productor, sin paginar y con copia en el dispositivo. La cuenta
    // técnica elige el productor; las demás cuentas pasan `null`.
    list: (producer: string | null) =>
      ['drying', 'list', producer ?? ''] as const,
    // Los lotes Fermentado, listos para iniciar su secado: solo con conexión. Cuelga de `drying`
    // porque iniciar uno los saca de la lista.
    ready: (producer: string | null) =>
      ['drying', 'ready', producer ?? ''] as const,
    // El secado de un lote, en curso o terminado.
    detail: (lotId: string) => ['drying', 'detail', lotId] as const,
    // Las marquesinas libres y los responsables para iniciar o corregir el inicio: solo con conexión.
    startOptions: (lotId: string) =>
      ['drying', 'start-options', lotId] as const,
    // Una bitácora que sigue en la cola del dispositivo de esta persona.
    queued: (userId: string, logId: string) =>
      ['drying', 'queued', userId, logId] as const,
  },
  quality: {
    // Lo que invalida evaluar, corregir, clasificar o descartar un lote.
    all: () => ['quality'] as const,
    // Una página de una pestaña de Calidad, con sus filtros. La primera de cada pestaña tiene copia
    // en el dispositivo.
    list: (
      view: string,
      filters: QualityFilters,
      closed: QualityClosedFilters,
    ) => ['quality', 'list', view, filters, closed] as const,
    // Las cifras de la franja, con los mismos filtros menos la pestaña y la página.
    summary: (filters: Omit<QualityFilters, 'page'>) =>
      ['quality', 'summary', filters] as const,
    // Lo que dejó el periodo de cierre, con los filtros de la pestaña Cerrados menos la página.
    closedSummary: (
      filters: Omit<QualityFilters, 'page'>,
      closed: QualityClosedFilters,
    ) => ['quality', 'closed-summary', filters, closed] as const,
    // La calidad de un lote seco o posterior, con quién evaluó o clasificó: solo con conexión.
    detail: (lotId: string) => ['quality', 'detail', lotId] as const,
  },
  warehouse: {
    // Lo que invalida cualquier escritura de bodega: una bodega, un ingreso, una salida o su
    // anulación cambian las existencias, los totales y lo que queda por ingresar a la vez.
    all: () => ['warehouse'] as const,
    // Una página de existencias con sus filtros y su orden. La primera tiene copia en el dispositivo.
    stock: (filters: StockFilters) => ['warehouse', 'stock', filters] as const,
    // Los totales de la franja, con los filtros de las existencias menos el orden y la página.
    summary: (filters: Omit<StockFilters, 'ordering' | 'page'>) =>
      ['warehouse', 'summary', filters] as const,
    // Una página de salidas con sus filtros; la primera tiene copia en el dispositivo.
    exits: (filters: ExitFilters) => ['warehouse', 'exits', filters] as const,
    // Lo que salió por motivo, con los filtros de las salidas menos el estado y la página.
    exitSummary: (filters: Omit<ExitFilters, 'state' | 'page'>) =>
      ['warehouse', 'exit-summary', filters] as const,
    pending: (filters: PendingEntryFilters) =>
      ['warehouse', 'pending', filters] as const,
    warehouses: (filters: WarehouseFilters) =>
      ['warehouse', 'warehouses', filters] as const,
    // Las ubicaciones con existencias de una bodega, para sugerirlas al ingresar: solo con conexión.
    locations: (warehouseId: string) =>
      ['warehouse', 'locations', warehouseId] as const,
    // El ingreso, las existencias y las salidas de un lote: solo con conexión.
    lot: (lotId: string) => ['warehouse', 'lot', lotId] as const,
  },
  facilities: {
    // Lo que invalida registrar, editar, activar, desactivar o eliminar un cajón o una marquesina.
    all: () => ['facilities'] as const,
    // Todos los de un productor, sin paginar y con copia en el dispositivo: la finca, los filtros
    // y el orden se aplican en el dispositivo. La cuenta técnica elige el productor; las demás
    // cuentas ven el suyo y pasan `null`.
    list: (producer: string | null) =>
      ['facilities', 'list', producer ?? ''] as const,
  },
  buyers: {
    // Lo que invalida registrar, editar, activar, desactivar o eliminar un comprador.
    all: () => ['buyers'] as const,
    // El directorio completo de un productor, sin paginar y con copia en el dispositivo: la
    // búsqueda, los filtros y el orden se aplican en el dispositivo. La cuenta técnica elige el
    // productor; las demás cuentas ven el suyo y pasan `null`.
    list: (producer: string | null) =>
      ['buyers', 'list', producer ?? ''] as const,
  },
  sales: {
    // Lo que invalida registrar o anular una venta y cambiar su soporte: cambian la lista, la franja
    // y la ficha a la vez.
    all: () => ['sales'] as const,
    // Una página de ventas con sus filtros. La primera tiene copia en el dispositivo.
    list: (filters: SaleFilters) => ['sales', 'list', filters] as const,
    // Las cifras de la franja: solo cuentan las registradas, así que no llevan estado ni página.
    summary: (filters: Omit<SaleFilters, 'status' | 'page'>) =>
      ['sales', 'summary', filters] as const,
    detail: (id: string) => ['sales', 'detail', id] as const,
    // Lo que usa el formulario, solo con conexión: los compradores activos y lo que hay en bodega.
    buyerOptions: (producer: string | null) =>
      ['sales', 'buyer-options', producer ?? ''] as const,
    farmStock: (farmId: string) => ['sales', 'farm-stock', farmId] as const,
  },
  indicators: {
    // Los paneles se calculan al consultar y no tienen copia en el dispositivo.
    all: () => ['indicators'] as const,
    producer: (filters: IndicatorFilters) =>
      ['indicators', 'producer', filters] as const,
    association: (
      filters: Pick<IndicatorFilters, 'from' | 'to' | 'producer'>,
    ) => ['indicators', 'association', filters] as const,
  },
  reports: {
    // Se calculan al pedirlos y no tienen copia en el dispositivo.
    all: () => ['reports'] as const,
    producer: (filters: ReportFilters) =>
      ['reports', 'producer', filters] as const,
    association: (filters: ReportFilters) =>
      ['reports', 'association', filters] as const,
  },
  auditLog: {
    // Se lee siempre en línea y no tiene copia en el dispositivo.
    all: () => ['audit-log'] as const,
    list: (filters: AuditLogFilters) => ['audit-log', 'list', filters] as const,
    options: (producer: string | null) =>
      ['audit-log', 'options', producer ?? ''] as const,
  },
  parameters: {
    // Lo que invalida guardar o restablecer los parámetros. La cuenta técnica elige el productor;
    // las demás cuentas ven el suyo y pasan `null`.
    all: () => ['postharvest-parameters'] as const,
    detail: (producer: string | null) =>
      ['postharvest-parameters', producer ?? ''] as const,
  },
  health: {
    // Lo que invalida registrar un monitoreo, crear un control, decidir que una detección no lo
    // requiere o adjuntar una foto.
    all: () => ['health'] as const,
    // El historial fitosanitario, con sus filtros y su página; con copia en el dispositivo.
    historyAll: () => ['health', 'history'] as const,
    history: (query: object) => ['health', 'history', query] as const,
    // Los monitoreos que siguen sin registrar hasta una fecha; con copia en el dispositivo.
    pendingMonitorings: (producer: string | null, through: string) =>
      ['health', 'pending-monitorings', producer ?? '', through] as const,
    // Los monitoreos programados que todavía no llegan a su fecha; con copia en el dispositivo.
    upcomingMonitorings: (producer: string | null, from: string) =>
      ['health', 'upcoming-monitorings', producer ?? '', from] as const,
    // Las detecciones en que alguien pidió un control y nadie lo ha atendido; con copia en el
    // dispositivo. La cuenta técnica elige el productor; las demás cuentas pasan `null`.
    withoutControl: (producer: string | null) =>
      ['health', 'without-control', producer ?? ''] as const,
    // Las fotos de un monitoreo o de un control, y el archivo de cada una.
    evidence: (activityId: string) =>
      ['health', 'evidence', activityId] as const,
    evidenceFile: (id: string) => ['health', 'evidence-file', id] as const,
    // El resultado de un monitoreo que sigue en la cola del dispositivo de esta persona.
    queued: (userId: string, activityId: string) =>
      ['health', 'queued', userId, activityId] as const,
  },
  notifications: {
    // Lo que invalida leer, eliminar o deshacer una notificación, y cambiar una actividad o una
    // detección: la bandeja muestra cómo está cada una hoy.
    all: () => ['notifications'] as const,
    // La bandeja por páginas; la primera, con copia en el dispositivo.
    list: () => ['notifications', 'list'] as const,
    // El número de la campana; con copia en el dispositivo.
    unreadCount: () => ['notifications', 'unread-count'] as const,
  },
  push: {
    // La llave pública con la que el navegador se suscribe: sin ella, la push está apagada.
    config: () => ['push', 'config'] as const,
    // Si este navegador ya está suscrito y qué permiso tiene.
    subscription: () => ['push', 'subscription'] as const,
  },
  characterizations: {
    // Las de todas las fincas: lo que invalida quien no conoce la finca (la cola solo sabe la
    // parcela).
    allFarms: () => ['characterizations', 'farm'] as const,
    // Las fichas de las parcelas de una finca: el detalle las pide todas juntas.
    byFarm: (farmId: string) => ['characterizations', 'farm', farmId] as const,
    // Las de una lista de parcelas (la página de una pantalla general), y todas esas listas.
    allPlotLists: () => ['characterizations', 'plots'] as const,
    byPlots: (plotIds: readonly string[]) =>
      ['characterizations', 'plots', plotIds] as const,
    // La ficha de una parcela que sigue en la cola del dispositivo de esta persona.
    queued: (userId: string, plotId: string) =>
      ['characterizations', 'queued', userId, plotId] as const,
    // Las versiones de la ficha de una parcela: solo se piden con conexión, sin copia local.
    history: (plotId: string) =>
      ['characterizations', 'history', plotId] as const,
  },
  plots: {
    // Las parcelas de una finca: el detalle de finca siempre las pide por finca.
    byFarm: (farmId: string) => ['plots', 'farm', farmId] as const,
    // Las parcelas de todas las fincas, filtradas y paginadas: la pantalla general.
    lists: () => ['plots', 'list'] as const,
    list: (query: object) => ['plots', 'list', query] as const,
    // Una parcela que todavía está en la cola del dispositivo de esta persona.
    queued: (userId: string, id: string) =>
      ['plots', 'queued', userId, id] as const,
    // Las parcelas, de una finca o de un productor, para elegir una en un formulario de otro
    // dominio.
    options: (farmId: string, producerId: string) =>
      ['plots', 'options', farmId, producerId] as const,
    // Las mismas, con copia en el dispositivo, para un formulario que se usa en campo.
    savedOptions: (farmId: string, producerId: string) =>
      ['plots', 'options', farmId, producerId, 'saved'] as const,
    // Una parcela leída sola, por su id.
    detail: (id: string) => ['plots', 'detail', id] as const,
  },
  farms: {
    all: () => ['farms'] as const,
    lists: () => ['farms', 'list'] as const,
    list: (query: object) => ['farms', 'list', query] as const,
    detail: (id: string) => ['farms', 'detail', id] as const,
    // Las fincas de un productor para elegir una en un filtro.
    options: (producer: string | undefined) =>
      ['farms', 'options', producer ?? ''] as const,
    // Las fincas que calzan con un buscador de finca.
    search: (query: object) => ['farms', 'search', query] as const,
    // Todas las fincas que alcanza la cuenta, guardadas para usarlas sin conexión.
    directory: (producer: string | undefined) =>
      ['farms', 'directory', producer ?? ''] as const,
    // La finca tal como la muestra su pantalla de detalle, con la fecha de la copia si vino del
    // dispositivo. Cuelga de `detail`, así que lo que invalida una finca invalida también esta.
    detailView: (id: string) => ['farms', 'detail', id, 'view'] as const,
    mapCounts: (query: object) => ['farms', 'map', 'counts', query] as const,
    mapPoints: (municipality: string, query: object) =>
      ['farms', 'map', 'points', municipality, query] as const,
    // Una finca que todavía está en la cola del dispositivo de esta persona.
    queued: (userId: string, id: string) =>
      ['farms', 'queued', userId, id] as const,
  },
};
