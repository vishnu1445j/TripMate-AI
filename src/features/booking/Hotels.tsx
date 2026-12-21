import { BedDouble, Star } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { Trip } from '@/features/trips/data';
import { formatShortDay } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { hotelSellersQuery, hotelsQuery, type Hotel } from './data';
import { PriceList } from './PriceList';
import { SellersDialog } from './SellersDialog';

const count = new Intl.NumberFormat('en-IN');

function Picture({ url }: { url: string | null }) {
  const [broken, setBroken] = useState(false);
  return url && !broken ? (
    <img
      src={url}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className="size-20 shrink-0 rounded-xl object-cover"
    />
  ) : (
    <span className="grid size-20 shrink-0 place-items-center rounded-xl bg-secondary text-muted">
      <BedDouble size={24} aria-hidden="true" />
    </span>
  );
}

type HotelsProps = { trip: Trip; stay: { checkIn: string; checkOut: string; url: string } };

export function Hotels({ trip, stay }: HotelsProps) {
  const [chosen, setChosen] = useState<Hotel | null>(null);

  return (
    <>
      <PriceList
        query={hotelsQuery(trip)}
        loading="Checking hotels and prices…"
        empty="Google knows no free rooms here on these dates."
        note={({ people }) => `Prices are per night for ${people === 1 ? '1 guest' : `${people} guests`}.`}
        items={({ hotels }) =>
          hotels.map((hotel) => (
            <li key={hotel.token} className="flex gap-4 py-4">
              <Picture url={hotel.image} />
              <div className="flex min-w-0 flex-1 flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <div className="min-w-0 basis-40 grow">
                  <p className="font-semibold break-words">{hotel.name}</p>
                  <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted">
                    {hotel.rating !== null && (
                      <>
                        <Star size={14} aria-hidden="true" className="fill-current" />
                        <span>{hotel.rating} of 5{hotel.reviews !== null && ` (${count.format(hotel.reviews)} reviews)`}</span>
                      </>
                    )}
                    {hotel.stars !== null && <span>{hotel.stars}-star hotel</span>}
                  </p>
                  <p className="mt-1 tabular-nums">
                    <span className="text-lg font-semibold">{rupees(hotel.perNight)}</span>
                    {hotel.total !== null && hotel.total !== hotel.perNight && (
                      <span className="text-sm text-muted"> {rupees(hotel.total)} in total</span>
                    )}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  className="min-h-11 px-4"
                  aria-label={`Book ${hotel.name}`}
                  onClick={() => setChosen(hotel)}
                >
                  Book
                </Button>
              </div>
            </li>
          ))
        }
      />
      {chosen && (
        <SellersDialog
          title="Book this hotel"
          query={hotelSellersQuery(trip, chosen.token)}
          priceNote="Prices are per night."
          fallback={{ label: 'See hotels on Booking.com', url: stay.url }}
          onClose={() => setChosen(null)}
        >
          <p className="font-semibold text-text">{chosen.name}</p>
          <p>{formatShortDay(stay.checkIn)} to {formatShortDay(stay.checkOut)}</p>
        </SellersDialog>
      )}
    </>
  );
}
