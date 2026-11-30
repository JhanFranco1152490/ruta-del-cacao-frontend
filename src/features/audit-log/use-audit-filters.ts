'use client';

import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import { useCallback } from 'react';

import { parseAsIsoDate } from '@/lib/navigation/iso-date-parser';

import type { AuditRecordType } from './api';
import { type ActionChoice, AUDIT_ACTION_GROUPS } from './audit-action-choice';
import { AUDIT_RECORD_TYPES } from './audit-record-types';
import { type AuditFilterValues, hasAuditFilters } from './audit-request';

// Un tipo o una fecha malformados (?tipo=zzz, ?desde=2026-02-30) cuentan como no puestos; un vacío
// (?usuario=), como ningún filtro.
const parsers = {
  producer: parseAsString,
  actor: parseAsString,
  recordType: parseAsStringLiteral(AUDIT_RECORD_TYPES),
  recordId: parseAsString,
  actionGroup: parseAsStringLiteral(AUDIT_ACTION_GROUPS),
  action: parseAsString,
  from: parseAsIsoDate,
  to: parseAsIsoDate,
  page: parseAsInteger.withDefault(1),
};

const urlKeys = {
  producer: 'productor',
  actor: 'usuario',
  recordType: 'tipo',
  recordId: 'registro',
  actionGroup: 'grupo',
  action: 'accion',
  from: 'desde',
  to: 'hasta',
  page: 'pagina',
};

// Los filtros y la página de la bitácora viven en la URL: el enlace se comparte y el botón atrás
// los respeta. Van en un solo estado para que cambiar un filtro y volver a la primera página sea
// una sola escritura.
export function useAuditFilters() {
  const [params, setParams] = useQueryStates(parsers, {
    urlKeys,
    clearOnDefault: true,
  });
  const values: AuditFilterValues = {
    producer: params.producer || null,
    actor: params.actor || null,
    recordType: params.recordType,
    recordId: params.recordType ? params.recordId || null : null,
    actionGroup: params.actionGroup,
    action: params.recordType ? params.action || null : null,
    from: params.from,
    to: params.to,
    page: Math.max(1, params.page),
  };
  // Estable entre renders: la vuelta a la primera página la usa en un efecto.
  const setPage = useCallback(
    (page: number) => setParams({ page }),
    [setParams],
  );

  return {
    values,
    hasFilters: hasAuditFilters(values),
    setActor: (actor: string | null) => setParams({ actor, page: null }),
    // El registro y la acción exacta eran del tipo anterior.
    setRecordType: (recordType: AuditRecordType | null) =>
      setParams({ recordType, recordId: null, action: null, page: null }),
    setActionChoice: (choice: ActionChoice) =>
      setParams({ ...choice, page: null }),
    setPeriod: ({ from, to }: { from: string; to: string }) =>
      setParams({ from, to, page: null }),
    // El historial de un registro es completo: quita lo que escondería parte. Deja un paso en el
    // historial del navegador para volver a lo que se estaba mirando, y sube a ver qué se muestra.
    showRecord: (recordType: AuditRecordType, recordId: string) =>
      setParams(
        {
          recordType,
          recordId,
          actor: null,
          actionGroup: null,
          action: null,
          from: null,
          to: null,
          page: null,
        },
        { history: 'push', scroll: true },
      ),
    clearRecord: () =>
      setParams({ recordType: null, recordId: null, action: null, page: null }),
    // El campo de fecha vacío llega como texto vacío.
    setFrom: (from: string) => setParams({ from: from || null, page: null }),
    setTo: (to: string) => setParams({ to: to || null, page: null }),
    setPage,
    // Las cuentas y los registros del productor anterior no son de este.
    setProducer: (producer: string | null) =>
      setParams({ producer, actor: null, recordId: null, page: null }),
    // Limpiar deja el productor: es a quién se mira, no un filtro.
    clear: () =>
      setParams({
        actor: null,
        recordType: null,
        recordId: null,
        actionGroup: null,
        action: null,
        from: null,
        to: null,
        page: null,
      }),
  };
}
