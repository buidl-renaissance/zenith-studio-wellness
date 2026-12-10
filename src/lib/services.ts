import snapshot from '@/data/services-snapshot.json';
import { LINKS } from './zenith';

const ACCOUNT_ID = '62d9a5d0-2e4d-499b-a1ab-01cc9f02499a';
const SERVICES_API = `https://api.ola.godaddy.com/v3/accounts/${ACCOUNT_ID}/services?per_page=80&with_category_ids=true`;
export const STUDIO_TIME_ZONE = 'America/Detroit';

export type ServiceGroup = 'events' | 'weekly' | 'couples' | 'private' | 'passes';

export const GROUP_LABELS: Record<ServiceGroup, { label: string; blurb: string }> = {
  events: { label: 'Special Events', blurb: 'Silent Disco Cinema nights, holiday gatherings and overnight retreats.' },
  weekly: { label: 'Weekly Sound Baths', blurb: 'Drop-in immersive journeys, qigong and tea rituals every week.' },
  couples: { label: 'Couples & After Dark', blurb: 'Romantic rituals and late-night retreats for lovers and night owls.' },
  private: { label: 'Private Healing', blurb: 'One-on-one Reiki, oracle readings, birth, grief and in-home sessions.' },
  passes: { label: 'Passes & Packs', blurb: 'Unlimited 30-day passes and multi-experience packs.' },
};

interface RawService {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  recurrence_type: string;
  start_time: string;
  duration: string;
  cost: string;
  cost_type: string;
  location_type: string;
}

export interface Service {
  id: number;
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
  group: ServiceGroup;
  atYourLocation: boolean;
  bookingUrl: string;
}

const GROUP_BY_SLUG: Record<string, ServiceGroup> = {
  'spirited-away-after-dark-retreat-1': 'couples',
  'paprika-after-dark-retreat-lucid-dreaming-third-eye-experience': 'couples',
  'alluring-after-dark': 'couples',
  'love-galore-fridays-smoke-free': 'couples',
  'love-galore-saturdays-fall-winter': 'couples',
  'sacred-connections': 'couples',
  '30-days-qigong-pass-unlimited': 'passes',
  'pack-of-5-immersive-sound-bath': 'passes',
  'golden-couples-pass-5-experience-pack': 'passes',
  'zenith-gold-pass-30-days-of-unlimited-wellness': 'passes',
};

// The booking API omits the free-text price shown for "custom_text" services.
const CUSTOM_PRICE_BY_SLUG: Record<string, string> = {
  'sacred-sound-birth-journey': 'Pricing varies',
  'love-letter-light-private-family-grief-relief-retreat': 'Pricing by package',
  'serene-sound-journey-for-seniors': 'Call for pricing',
};

const DAY_WORDS = /(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays|every|nightly|daily|weekday)/i;
const TIME_WORDS = /(\d{1,2}(:\d{2})?\s?(am|pm)|noon|midnight)/i;

function formatDuration(iso: string): string {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?$/.exec(iso);
  if (!m) return '';
  const h = Number(m[1] || 0);
  const min = Number(m[2] || 0);
  const parts = [];
  if (h) parts.push(`${h} hr${h > 1 ? 's' : ''}`);
  if (min) parts.push(`${min} min`);
  return parts.join(' ');
}

function formatPrice(s: RawService): string {
  if (s.cost_type === 'custom_text' || Number(s.cost) === 0) {
    return CUSTOM_PRICE_BY_SLUG[s.slug] || 'Pricing varies';
  }
  const n = Number(s.cost);
  return `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
}

function cleanLine(line: string): string {
  return line
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2B50}\u{2B06}\u{2194}-\u{21FF}]/gu, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s•|:–—-]+|[\s•|:–—-]+$/g, '')
    .trim();
}

function extractSchedule(description: string): string | null {
  const lines = description.split('\n').map(cleanLine).filter(Boolean);
  const hit =
    lines.find((l) => l.length < 90 && DAY_WORDS.test(l) && TIME_WORDS.test(l)) ||
    lines.find((l) => l.length < 48 && DAY_WORDS.test(l) && /\d/.test(l));
  if (!hit) return null;
  return hit.replace(/\s*[•|]\s*\$\d.*$/, '').replace(/\s*—\s*/g, ' — ').trim();
}

function displayName(name: string): string {
  const clean = name.replace(/\s+/g, ' ').trim();
  if (clean !== clean.toUpperCase()) return clean;
  const small = new Set(['a', 'an', 'and', 'of', 'the', 'to', 'for', 'at']);
  return clean
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

function extractSummary(description: string, name: string): string {
  const lines = description.split('\n').map(cleanLine).filter(Boolean);
  const nameKey = name.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12);
  const body = lines.filter((l) => {
    const key = l.toLowerCase().replace(/[^a-z]/g, '');
    if (nameKey && key.startsWith(nameKey)) return false;
    if (l === l.toUpperCase() && l.length < 80) return false;
    if (/^\$|price|per person|per couple/i.test(l) && l.length < 60) return false;
    if (DAY_WORDS.test(l) && TIME_WORDS.test(l) && l.length < 90) return false;
    return l.length > 40;
  });
  const text = body.slice(0, 2).join(' ');
  return text.length > 220 ? `${text.slice(0, 217).replace(/\s+\S*$/, '')}…` : text;
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: STUDIO_TIME_ZONE,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

function durationMs(iso: string): number {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?$/.exec(iso);
  if (!m) return 0;
  return (Number(m[1] || 0) * 60 + Number(m[2] || 0)) * 60_000;
}

function normalize(s: RawService, now: number): Service | null {
  const isOneTime = s.recurrence_type === 'none';
  if (isOneTime && new Date(s.start_time).getTime() + durationMs(s.duration) < now) return null;

  let group: ServiceGroup = GROUP_BY_SLUG[s.slug] || 'weekly';
  if (!GROUP_BY_SLUG[s.slug]) {
    if (isOneTime) group = 'events';
    else if (s.recurrence_type === 'business_hours') group = 'private';
  }

  const image = s.image_url ? `https:${s.image_url.replace(/^https?:/, '')}/:/rs=w:900,m` : null;

  return {
    id: s.id,
    name: displayName(s.name),
    slug: s.slug,
    description: s.description || '',
    summary: extractSummary(s.description || '', s.name),
    schedule: isOneTime ? null : extractSchedule(s.description || ''),
    image,
    duration: formatDuration(s.duration),
    price: formatPrice(s),
    startsAt: isOneTime ? s.start_time : null,
    dateLabel: isOneTime ? formatDate(s.start_time) : null,
    group,
    atYourLocation: s.location_type === 'customer',
    bookingUrl: LINKS.service(s.slug),
  };
}

export function normalizeServices(raw: RawService[], now = Date.now()): Service[] {
  return raw.map((s) => normalize(s, now)).filter((s): s is Service => s !== null);
}

export function upcomingEvents(services: Service[]): Service[] {
  return services
    .filter((s) => s.group === 'events' && s.startsAt)
    .sort((a, b) => (a.startsAt as string).localeCompare(b.startsAt as string));
}

export async function loadServices(): Promise<{ services: Service[]; source: 'live' | 'snapshot' }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(SERVICES_API, { signal: controller.signal, headers: { accept: 'application/json' } });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`Booking API responded ${res.status}`);
    const json = (await res.json()) as { results?: RawService[] };
    if (!json.results?.length) throw new Error('Booking API returned no services');
    return { services: normalizeServices(json.results), source: 'live' };
  } catch (err) {
    console.warn('[zenith] falling back to services snapshot:', (err as Error).message);
    return { services: normalizeServices(snapshot.services as RawService[]), source: 'snapshot' };
  }
}
