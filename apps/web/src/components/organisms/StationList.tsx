import { formatDistance, type NearbyStation, type PriceBand } from '@bomba-certa/shared';
import { MapPin, MapPinOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../atoms/Card';
import { Skeleton } from '../atoms/Skeleton';
import { BandBadge } from '../molecules/BandBadge';
import { EmptyState } from '../molecules/EmptyState';
import { PriceTag } from '../molecules/PriceTag';

interface Props {
  stations: NearbyStation[];
  bands: PriceBand[];
}

const GRID = 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

/** One station; the whole card opens it (the title link is stretched over the card). */
export function StationCard({ station: s, band }: { station: NearbyStation; band: PriceBand }) {
  return (
    <Card className="relative flex h-full flex-col gap-3 p-4 transition hover:border-primary hover:shadow-float focus-within:border-primary">
      <div className="flex items-center justify-between gap-2">
        <PriceTag price={s.price} compact emptyLabel="—" className="!items-start" />
        <BandBadge band={band} />
      </div>
      <div className="min-w-0">
        <h3 className="truncate font-semibold">
          <Link to={`/stations/${s.id}`} className="after:absolute after:inset-0">
            {s.name}
          </Link>
        </h3>
        <p className="truncate text-sm text-muted-foreground">{s.address}</p>
      </div>
      <p className="mt-auto flex items-center gap-1 text-xs text-muted-foreground">
        <MapPin aria-hidden className="h-3.5 w-3.5" />
        {formatDistance(s.distanceMeters)}
      </p>
    </Card>
  );
}

/** Stations as a responsive grid of cards. */
export function StationList({ stations, bands }: Props) {
  if (stations.length === 0) {
    return (
      <EmptyState
        icon={MapPinOff}
        title="Nenhum posto neste raio"
        description="Aumente o raio de busca ou troque o combustível."
      />
    );
  }

  return (
    <ul className={GRID}>
      {stations.map((s, i) => (
        <li key={s.id}>
          <StationCard station={s} band={bands[i] ?? 'none'} />
        </li>
      ))}
    </ul>
  );
}

export function StationListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Carregando postos" className={GRID}>
      {Array.from({ length: rows }, (_, i) => (
        <Card key={i} className="space-y-3 p-4">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-1/4" />
        </Card>
      ))}
    </div>
  );
}
