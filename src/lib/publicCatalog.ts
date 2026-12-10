import type { Service } from '@/db/schema';
import type { Occurrence } from '@/db/booking';
import { formatDuration, formatPrice } from './format';

export interface PublicService {
  id: string;
  slug: string;
  name: string;
  category: Service['category'];
  summary: string;
  description: string;
  price: string;
  priceCents: number | null;
  priceUnit: Service['priceUnit'];
  duration: string;
  durationMinutes: number;
  capacity: number;
  maxPartySize: number;
  bookingMode: Service['bookingMode'];
  atYourLocation: boolean;
  image: string | null;
}

export interface PublicOccurrence {
  startsAt: string;
  remaining: number;
  capacity: number;
}

export function toPublicService(s: Service): PublicService {
  return {
    id: s.id,
    slug: s.slug,
    name: s.name,
    category: s.category,
    summary: s.summary || '',
    description: s.description,
    price: formatPrice(s),
    priceCents: s.priceCents,
    priceUnit: s.priceUnit,
    duration: formatDuration(s.durationMinutes),
    durationMinutes: s.durationMinutes,
    capacity: s.capacity,
    maxPartySize: s.maxPartySize,
    bookingMode: s.bookingMode,
    atYourLocation: s.locationType === 'customer',
    image: s.imageUrl,
  };
}

export function toPublicOccurrence(o: Occurrence): PublicOccurrence {
  return { startsAt: o.startsAt.toISOString(), remaining: o.remaining, capacity: o.capacity };
}
