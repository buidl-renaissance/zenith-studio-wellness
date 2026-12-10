import type { ServiceCategory } from '@/db/schema';

export type ServiceGroup = ServiceCategory;

export const GROUP_LABELS: Record<ServiceGroup, { label: string; blurb: string }> = {
  events: { label: 'Special Events', blurb: 'Silent Disco Cinema nights, holiday gatherings and overnight retreats.' },
  weekly: { label: 'Weekly Sound Baths', blurb: 'Drop-in immersive journeys, qigong and tea rituals every week.' },
  couples: { label: 'Couples & After Dark', blurb: 'Romantic rituals and late-night retreats for lovers and night owls.' },
  private: { label: 'Private Healing', blurb: 'One-on-one Reiki, oracle readings, birth, grief and in-home sessions.' },
  passes: { label: 'Passes & Packs', blurb: 'Unlimited 30-day passes and multi-experience packs.' },
};

/** Client-facing view of a service for cards and the detail sheet. */
export interface Service {
  id: string;
  name: string;
  slug: string;
  description: string;
  summary: string;
  schedule: string | null;
  image: string | null;
  duration: string;
  price: string;
  startsAt: string | null;
  dateLabel: string | null;
  spotsLeft: number | null;
  requestOnly: boolean;
  group: ServiceGroup;
  atYourLocation: boolean;
  bookingUrl: string;
}
