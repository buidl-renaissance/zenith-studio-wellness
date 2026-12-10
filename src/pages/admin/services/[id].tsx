import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { adminFetch } from '@/components/admin/api';
import { BookingsTable, type BookingRowData } from '@/components/admin/BookingsTable';
import { ServiceForm } from '@/components/admin/ServiceForm';
import { Badge, Button, Card, Empty, PageTitle, TitleRow } from '@/components/admin/ui';
import type { Service } from '@/db/schema';
import { adminPage, serialize, withAdmin, type AdminPageProps, type Serialized } from '@/lib/adminPage';
import { DAY_NAMES, formatStudioDateTime, studioParts } from '@/lib/time';

interface ScheduleRow {
  id: string;
  days: number[];
  startTime: string;
  capacity: number | null;
  startsOn: string | null;
  endsOn: string | null;
  active: boolean;
}

interface OccurrenceRow {
  key: string;
  startsAt: string;
  sessionId: string | null;
  capacity: number;
  booked: number;
  cancelled: boolean;
  fromSchedule: boolean;
  note: string | null;
}

interface Props {
  service: Serialized<Service>;
  schedules: ScheduleRow[];
  occurrences: OccurrenceRow[];
  bookings: BookingRowData[];
  focusAt: string | null;
}

export const getServerSideProps = withAdmin<Props>(async ({ params, query }) => {
  const { getServiceById, listSchedules, parseDays, getUpcomingOccurrences, listBookings, BOOKING_HORIZON_DAYS } = await import('@/db/booking');
  const service = await getServiceById(String(params?.id));
  if (!service) return { notFound: true };
  const [rules, occurrences, bookings] = await Promise.all([
    listSchedules([service.id]),
    getUpcomingOccurrences([{ ...service, active: true }], BOOKING_HORIZON_DAYS, { includeCancelled: true }),
    listBookings({ serviceId: service.id, when: 'upcoming', limit: 500 }),
  ]);
  return {
    props: {
      service: serialize(service),
      schedules: rules.map((r) => ({
        id: r.id,
        days: parseDays(r),
        startTime: r.startTime,
        capacity: r.capacity,
        startsOn: r.startsOn,
        endsOn: r.endsOn,
        active: r.active,
      })),
      occurrences: occurrences.map((o) => ({
        key: String(o.startsAt.getTime()),
        startsAt: o.startsAt.toISOString(),
        sessionId: o.sessionId,
        capacity: o.capacity,
        booked: o.booked,
        cancelled: o.cancelled,
        fromSchedule: o.fromSchedule,
        note: o.note,
      })),
      bookings: serialize(bookings),
      focusAt: typeof query.at === 'string' ? query.at : null,
    },
  };
});

/* ---------- styles ---------- */

const Two = styled.div`
  display: grid;
  gap: 18px;

  @media (min-width: 1100px) {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    align-items: start;
  }

  & > div > section + section {
    margin-top: 18px;
  }
`;

const RuleForm = styled.form`
  display: grid;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid ${({ theme }) => theme.borderSubtle};

  & + & {
    margin-top: 10px;
  }

  input {
    min-height: 36px;
    padding: 6px 8px;
    border-radius: 8px;
    font: inherit;
    font-size: 0.85rem;
    color: ${({ theme }) => theme.text};
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid ${({ theme }) => theme.border};
    color-scheme: dark;
  }

  label {
    display: grid;
    gap: 3px;
    font-size: 0.72rem;
    font-weight: 700;
    color: ${({ theme }) => theme.textMuted};
  }
`;

const Inline = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: end;
`;

const DayToggle = styled.button<{ $on: boolean }>`
  width: 42px;
  height: 34px;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 800;
  color: ${({ $on, theme }) => ($on ? '#120310' : theme.textSecondary)};
  background: ${({ $on, theme }) => ($on ? theme.magenta : 'rgba(255,255,255,0.05)')};
  border: 1px solid ${({ $on, theme }) => ($on ? 'transparent' : theme.border)};
`;

const Occ = styled.li<{ $focus: boolean; $cancelled: boolean }>`
  list-style: none;
  padding: 10px 12px;
  border-radius: 12px;
  background: ${({ $focus }) => ($focus ? 'rgba(255,61,226,0.1)' : 'rgba(255,255,255,0.03)')};
  border: 1px solid ${({ $focus, theme }) => ($focus ? theme.magenta : 'transparent')};
  opacity: ${({ $cancelled }) => ($cancelled ? 0.65 : 1)};

  & + & {
    margin-top: 6px;
  }

  header {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
  }

  strong {
    font-size: 0.92rem;
  }
`;

const ErrorLine = styled.p`
  color: ${({ theme }) => theme.danger};
  font-size: 0.82rem;
  margin-bottom: 8px;
`;

/* ---------- schedules ---------- */

function ScheduleForm({ serviceId, rule }: { serviceId: string; rule?: ScheduleRow }) {
  const router = useRouter();
  const [days, setDays] = useState<number[]>(rule?.days ?? []);
  const [startTime, setStartTime] = useState(rule?.startTime ?? '19:00');
  const [capacity, setCapacity] = useState(rule?.capacity != null ? String(rule.capacity) : '');
  const [startsOn, setStartsOn] = useState(rule?.startsOn ?? '');
  const [endsOn, setEndsOn] = useState(rule?.endsOn ?? '');
  const [active, setActive] = useState(rule?.active ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = { daysOfWeek: days, startTime, capacity, startsOn, endsOn, active };
      if (rule) await adminFetch(`/api/admin/schedules/${rule.id}`, 'PUT', body);
      else await adminFetch(`/api/admin/services/${serviceId}/schedules`, 'POST', body);
      if (!rule) setDays([]);
      await router.replace(router.asPath, undefined, { scroll: false });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!rule || !window.confirm('Delete this weekly schedule? Existing bookings are kept.')) return;
    setBusy(true);
    try {
      await adminFetch(`/api/admin/schedules/${rule.id}`, 'DELETE');
      await router.replace(router.asPath, undefined, { scroll: false });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <RuleForm onSubmit={save}>
      {error && <ErrorLine>{error}</ErrorLine>}
      <Inline role="group" aria-label="Days of week">
        {DAY_NAMES.map((d, i) => (
          <DayToggle
            key={d}
            type="button"
            $on={days.includes(i)}
            aria-pressed={days.includes(i)}
            onClick={() => setDays((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]))}
          >
            {d}
          </DayToggle>
        ))}
      </Inline>
      <Inline>
        <label>
          Starts at
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
        </label>
        <label>
          Capacity
          <input type="number" min={1} value={capacity} placeholder="Default" onChange={(e) => setCapacity(e.target.value)} style={{ width: 90 }} />
        </label>
        <label>
          From
          <input type="date" value={startsOn} onChange={(e) => setStartsOn(e.target.value)} />
        </label>
        <label>
          Until
          <input type="date" value={endsOn} onChange={(e) => setEndsOn(e.target.value)} />
        </label>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', minHeight: 36 }}>
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} style={{ minHeight: 0 }} />
          Active
        </label>
      </Inline>
      <Inline>
        <Button type="submit" $small $variant={rule ? 'ghost' : 'primary'} disabled={busy || !days.length}>
          {rule ? 'Save schedule' : 'Add weekly schedule'}
        </Button>
        {rule && (
          <Button type="button" $small $variant="danger" disabled={busy} onClick={remove}>
            Delete
          </Button>
        )}
      </Inline>
    </RuleForm>
  );
}

/* ---------- sessions ---------- */

function AddSessionForm({ serviceId, defaultCapacity }: { serviceId: string; defaultCapacity: number }) {
  const router = useRouter();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('20:00');
  const [capacity, setCapacity] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await adminFetch('/api/admin/sessions', 'POST', { serviceId, date, time, capacity, note });
      setDate('');
      setNote('');
      await router.replace(router.asPath, undefined, { scroll: false });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <RuleForm onSubmit={add}>
      {error && <ErrorLine>{error}</ErrorLine>}
      <Inline>
        <label>
          Date
          <input type="date" value={date} min={studioParts(new Date()).ymd} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label>
          Time
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
        </label>
        <label>
          Capacity
          <input type="number" min={1} value={capacity} placeholder={String(defaultCapacity)} onChange={(e) => setCapacity(e.target.value)} style={{ width: 90 }} />
        </label>
        <label style={{ flex: '1 1 160px' }}>
          Note
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional, e.g. film title" />
        </label>
        <Button type="submit" $small $variant="primary" disabled={busy || !date}>
          Add date
        </Button>
      </Inline>
    </RuleForm>
  );
}

function OccurrenceItem({
  serviceId,
  occ,
  roster,
  focused,
}: {
  serviceId: string;
  occ: OccurrenceRow;
  roster: BookingRowData[];
  focused: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(focused);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function override(body: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      await adminFetch('/api/admin/sessions/override', 'POST', { serviceId, startsAt: occ.startsAt, ...body });
      await router.replace(router.asPath, undefined, { scroll: false });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function changeCapacity() {
    const value = window.prompt('Capacity for this session', String(occ.capacity));
    if (value === null) return;
    override({ capacity: value.trim() === '' ? null : Number(value) });
  }

  function cancel() {
    const active = roster.filter((r) => r.booking.status !== 'cancelled').length;
    if (!window.confirm(`Cancel ${formatStudioDateTime(occ.startsAt)}? It will disappear from the booking page.`)) return;
    const cancelBookings = active > 0 && window.confirm(`Also cancel the ${active} booking(s) for this session and email those guests?`);
    override({ status: 'cancelled', cancelBookings });
  }

  async function remove() {
    if (!occ.sessionId || !window.confirm('Remove this date?')) return;
    setBusy(true);
    try {
      await adminFetch(`/api/admin/sessions/${occ.sessionId}`, 'DELETE');
      await router.replace(router.asPath, undefined, { scroll: false });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Occ $focus={focused} $cancelled={occ.cancelled}>
      <header>
        <div>
          <strong>{formatStudioDateTime(occ.startsAt)}</strong>{' '}
          {occ.cancelled ? <Badge>Cancelled</Badge> : <Badge $tone={occ.booked >= occ.capacity ? 'warn' : 'muted'}>{occ.booked} / {occ.capacity}</Badge>}{' '}
          {!occ.fromSchedule && <Badge $tone="info">Dated</Badge>}
          {occ.note && <small style={{ display: 'block' }}>{occ.note}</small>}
        </div>
        <Inline>
          <Button type="button" $small onClick={() => setOpen((v) => !v)} aria-expanded={open}>
            Guests ({roster.length})
          </Button>
          {!occ.cancelled && (
            <Button type="button" $small disabled={busy} onClick={changeCapacity}>
              Capacity
            </Button>
          )}
          {occ.cancelled ? (
            <Button type="button" $small disabled={busy} onClick={() => override({ status: 'scheduled' })}>
              Restore
            </Button>
          ) : (
            <Button type="button" $small $variant="danger" disabled={busy} onClick={cancel}>
              Cancel
            </Button>
          )}
          {!occ.fromSchedule && occ.sessionId && roster.length === 0 && (
            <Button type="button" $small $variant="danger" disabled={busy} onClick={remove}>
              Remove
            </Button>
          )}
        </Inline>
      </header>
      {error && <ErrorLine>{error}</ErrorLine>}
      {open && <BookingsTable rows={roster} showService={false} emptyText="No guests yet." />}
    </Occ>
  );
}

/* ---------- page ---------- */

function ServiceDetailPage({ adminName, service, schedules, occurrences, bookings, focusAt }: Props & AdminPageProps) {
  const [showAll, setShowAll] = useState(false);
  const bySession = new Map<string, BookingRowData[]>();
  for (const b of bookings) {
    if (!b.booking.sessionId) continue;
    bySession.set(b.booking.sessionId, [...(bySession.get(b.booking.sessionId) ?? []), b]);
  }
  const requests = bookings.filter((b) => !b.booking.sessionId);
  const visible = showAll ? occurrences : occurrences.slice(0, 14);
  const focusKey = focusAt ? String(new Date(focusAt).getTime()) : null;

  return (
    <AdminLayout title={service.name} adminName={adminName}>
      <TitleRow>
        <div>
          <PageTitle>{service.name}</PageTitle>
          {!service.active && <Badge>Hidden from site</Badge>}
        </div>
        <Inline>
          <Button as={Link} href="/admin/services" $small>
            ← Services
          </Button>
          {service.active && (
            <Button as={Link} href={`/book/${service.slug}`} $small>
              View booking page
            </Button>
          )}
        </Inline>
      </TitleRow>
      <Two>
        <div>
          <Card>
            <h2>Details</h2>
            <ServiceForm key={service.id} service={service} />
          </Card>
        </div>
        <div>
          {service.bookingMode === 'scheduled' ? (
            <>
              <Card>
                <h2>Weekly schedule</h2>
                {schedules.map((r) => (
                  <ScheduleForm key={`${r.id}:${r.days.join()}:${r.startTime}:${r.active}`} serviceId={service.id} rule={r} />
                ))}
                <ScheduleForm key={`new:${schedules.length}`} serviceId={service.id} />
              </Card>
              <Card>
                <h2>Upcoming dates</h2>
                <AddSessionForm serviceId={service.id} defaultCapacity={service.capacity} />
                <div style={{ height: 12 }} />
                {occurrences.length === 0 ? (
                  <Empty>No upcoming dates. Add a weekly schedule or a date above.</Empty>
                ) : (
                  <ul>
                    {visible.map((o) => (
                      <OccurrenceItem
                        key={o.key}
                        serviceId={service.id}
                        occ={o}
                        roster={o.sessionId ? bySession.get(o.sessionId) ?? [] : []}
                        focused={o.key === focusKey}
                      />
                    ))}
                  </ul>
                )}
                {occurrences.length > visible.length && (
                  <div style={{ marginTop: 10 }}>
                    <Button type="button" $small onClick={() => setShowAll(true)}>
                      Show all {occurrences.length} dates
                    </Button>
                  </div>
                )}
              </Card>
            </>
          ) : (
            <Card>
              <h2>Requests</h2>
              <BookingsTable rows={requests} showService={false} emptyText="No open requests." />
            </Card>
          )}
        </div>
      </Two>
    </AdminLayout>
  );
}

export default adminPage<Props>(ServiceDetailPage);
