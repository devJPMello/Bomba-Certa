import {
  formatDistance,
  formatPrice,
  FUEL_LABEL,
  type FuelType,
  type NearbyStation,
} from '@bomba-certa/shared';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';
import { buttonVariants } from '../atoms/Button';
import { Card } from '../atoms/Card';
import { Skeleton } from '../atoms/Skeleton';
import { PriceTag } from '../molecules/PriceTag';

/** Cheapest first; an outdated price only wins when nothing fresh exists, ties go to the nearest. */
export function bestStation(stations: NearbyStation[]): NearbyStation | null {
  const priced = stations.filter((s) => s.price);
  const fresh = priced.filter((s) => !s.price!.stale);
  const sorted = [...(fresh.length ? fresh : priced)].sort(
    (a, b) => a.price!.priceMilli - b.price!.priceMilli || a.distanceMeters - b.distanceMeters,
  );
  return sorted[0] ?? null;
}

/** The answer to "where should I fill up?", with the numbers that put it in context. */
export function BestPrice({
  stations,
  fuelType,
  loading,
  className,
}: {
  stations: NearbyStation[];
  fuelType: FuelType;
  loading?: boolean;
  className?: string;
}) {
  const best = bestStation(stations);
  const prices = stations.flatMap((s) => (s.price ? [s.price.priceMilli] : []));
  const average = prices.length
    ? Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length)
    : null;
  const highest = prices.length ? Math.max(...prices) : null;

  return (
    <Card
      className={cn(
        'flex flex-col justify-between gap-5 border-primary bg-primary-soft p-6',
        className,
      )}
    >
      <h2 className="text-sm font-medium text-foreground">
        {FUEL_LABEL[fuelType]} mais barata perto de você
      </h2>

      {best?.price ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <PriceTag
              price={best.price}
              compact
              className="!items-start [&>span:first-child]:text-5xl"
            />
            <p className="mt-2 truncate text-lg font-semibold">{best.name}</p>
            <p className="text-sm text-foreground">{formatDistance(best.distanceMeters)}</p>
          </div>
          <Link to={`/stations/${best.id}`} className={buttonVariants({ className: 'shrink-0' })}>
            Ver posto
          </Link>
        </div>
      ) : loading ? (
        <Skeleton className="h-24 w-2/3" />
      ) : (
        <p className="text-foreground">Ainda não há preço neste raio.</p>
      )}

      <dl className="grid grid-cols-3 gap-3 border-t border-primary/30 pt-4">
        {[
          ['Média no raio', average === null ? '—' : formatPrice(average)],
          ['Mais caro', highest === null ? '—' : formatPrice(highest)],
          ['Postos', String(stations.length)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-foreground">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
