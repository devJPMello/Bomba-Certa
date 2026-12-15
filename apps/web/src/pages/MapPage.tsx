import { computeBands, type FuelType, type SortBy } from '@bomba-certa/shared';
import { List, Map as MapIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Card } from '../components/atoms/Card';
import { Chip } from '../components/atoms/Chip';
import { AsyncStateView } from '../components/molecules/AsyncStateView';
import { FuelChips } from '../components/molecules/FuelChips';
import { BestPrice } from '../components/organisms/BestPrice';
import { MapFilters } from '../components/organisms/MapFilters';
import { MapLegend } from '../components/organisms/MapLegend';
import { StationCard, StationList, StationListSkeleton } from '../components/organisms/StationList';
import { StationMap } from '../components/organisms/StationMap';
import { useNearby } from '../hooks/queries';
import { useGeolocation } from '../hooks/useGeolocation';

type View = 'list' | 'map';

/** Home: the best price and the search side by side, then every station (list, or map). */
export function MapPage() {
  const { position, status, locate } = useGeolocation();
  const [fuelType, setFuelType] = useState<FuelType>('GASOLINE_COMMON');
  const [radiusMeters, setRadiusMeters] = useState(5000);
  const [sortBy, setSortBy] = useState<SortBy>('price');
  const [view, setView] = useState<View>('list');
  const [activeId, setActiveId] = useState<string | null>(null);

  const query = useNearby({ ...position, radiusMeters, fuelType, sortBy, page: 1 });
  const stations = useMemo(() => query.data?.items ?? [], [query.data]);
  const bands = useMemo(
    () => computeBands(stations.map((s) => s.price?.priceMilli ?? null)),
    [stations],
  );
  const activeIndex = stations.findIndex((s) => s.id === activeId);
  // Next to the map: the picked station, or the first ones of the current ordering.
  const beside = activeIndex >= 0 ? [activeIndex] : stations.slice(0, 3).map((_, i) => i);

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Onde abastecer em Palmas</h1>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[3fr_2fr]">
          <BestPrice stations={stations} fuelType={fuelType} loading={query.isPending} />
          <Card className="flex min-w-0 flex-col justify-between gap-4 p-4 sm:p-6">
            <h2 className="text-sm font-medium">Sua busca</h2>
            <FuelChips value={fuelType} onChange={setFuelType} className="flex-wrap" />
            <MapFilters
              radiusMeters={radiusMeters}
              onRadiusChange={setRadiusMeters}
              sortBy={sortBy}
              onSortChange={setSortBy}
              geoStatus={status}
              onLocate={locate}
            />
          </Card>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {query.isPending ? 'Buscando postos…' : `${stations.length} postos no raio`}
            </h2>
            <div role="group" aria-label="Forma de ver" className="flex gap-2">
              <Chip selected={view === 'list'} onClick={() => setView('list')} className="gap-1.5">
                <List aria-hidden className="h-3.5 w-3.5" />
                Lista
              </Chip>
              <Chip selected={view === 'map'} onClick={() => setView('map')} className="gap-1.5">
                <MapIcon aria-hidden className="h-3.5 w-3.5" />
                Mapa
              </Chip>
            </div>
          </div>

          {view === 'list' ? (
            <AsyncStateView
              query={query}
              loading={<StationListSkeleton />}
              errorMessage={() =>
                'Não foi possível carregar os postos. A API pode estar acordando: tente de novo.'
              }
            >
              {() => <StationList stations={stations} bands={bands} />}
            </AsyncStateView>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
              <StationMap
                className="isolate h-[60vh] min-h-96 w-full overflow-hidden rounded-lg border border-border"
                stations={stations}
                bands={bands}
                center={position}
                radiusMeters={radiusMeters}
                activeId={activeId}
                onSelect={setActiveId}
              />
              <div className="flex flex-col gap-3">
                {beside.map((i) => (
                  <StationCard
                    key={stations[i]!.id}
                    station={stations[i]!}
                    band={bands[i] ?? 'none'}
                  />
                ))}
                <MapLegend className="w-fit lg:w-full" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
