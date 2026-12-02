import { EmptyState } from '@/components/empty-state';
import { ErrorState } from '@/components/error-state';
import { FarmerHat } from '@/components/illustrations/farmer-hat';
import { Pagination } from '@/components/pagination';
import { isApiError } from '@/lib/api/errors';
import { useMissingPageReset } from '@/hooks/use-missing-page-reset';
import { ListViewToolbar } from '@/components/list-view-toolbar';
import { useGroupCollapse } from '@/hooks/use-group-collapse';
import { useAccounts, PAGE_SIZE } from '../api';
import type { useAccountFilters } from '../use-account-filters';
import { AccountGroups, groupAccounts } from './account-groups';
import { AccountTable } from './account-table';

export function AccountList({
  filters,
  open,
  municipalityName,
  showProducer,
  showFarms,
  canGroup,
}: {
  filters: ReturnType<typeof useAccountFilters>;
  open: (id: string) => void;
  municipalityName?: (code: string) => string;
  showProducer?: boolean;
  showFarms?: boolean;
  canGroup?: boolean;
}) {
  const list = useAccounts(filters.query);
  const groups = groupAccounts(list.data?.results ?? []);
  const collapse = useGroupCollapse(groups.map((group) => group.key));
  const missingPage = useMissingPageReset(
    list.error,
    filters.page,
    filters.setPage,
  );
  if (list.isPending || missingPage)
    return <p role="status">Cargando usuarios…</p>;
  if (list.isError)
    return (
      <ErrorState
        message={
          isApiError(list.error) && list.error.status === 403
            ? 'Acceso no disponible'
            : 'No fue posible cargar los usuarios.'
        }
        onRetry={() => {
          void list.refetch();
        }}
      />
    );
  return (
    <>
      <ListViewToolbar
        count={
          list.data.count === 1
            ? '1 usuario encontrado'
            : `${list.data.count} usuarios encontrados`
        }
        view={filters.view}
        onViewChange={canGroup ? filters.setView : undefined}
        groups={collapse}
      />
      {list.data.results.length && filters.view === 'agrupada' ? (
        <AccountGroups groups={groups} collapse={collapse} open={open} />
      ) : list.data.results.length ? (
        <AccountTable
          accounts={list.data.results}
          open={open}
          municipalityName={municipalityName}
          showProducer={showProducer}
          showFarms={showFarms}
        />
      ) : (
        <EmptyState
          illustration={FarmerHat}
          title="No hay usuarios para mostrar"
          description="Ajusta los filtros o crea una cuenta."
        />
      )}
      <Pagination
        page={filters.page}
        pageSize={PAGE_SIZE}
        total={list.data.count}
        label="usuarios"
        onPageChange={filters.setPage}
      />
    </>
  );
}
