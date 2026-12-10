import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { BookingsTable, type BookingRowData } from '@/components/admin/BookingsTable';
import { Badge, Card, Empty, Grid, PageTitle, Stat, TitleRow } from '@/components/admin/ui';
import { adminPage, serialize, withAdmin, type AdminPageProps } from '@/lib/adminPage';
import { formatStudioDateTime } from '@/lib/time';

interface UpcomingSession {
  key: string;
  serviceId: string;
  serviceName: string;
  startsAt: string;
  booked: number;
  capacity: number;
  cancelled: boolean;
}

interface Props {
  upcoming: UpcomingSession[];
  requests: BookingRowData[];
  recent: BookingRowData[];
  newInquiries: number;
  guestsThisWeek: number;
}

export const getServerSideProps = withAdmin<Props>(async () => {
  const { listServices, getUpcomingOccurrences, listBookings } = await import('@/db/booking');
  const { listInquiries } = await import('@/db/inquiries');
  const services = await listServices();
  const names = new Map(services.map((s) => [s.id, s.name]));
  const [occurrences, requests, recent, inquiries] = await Promise.all([
    getUpcomingOccurrences(services, 7, { includeCancelled: true }),
    listBookings({ status: 'requested', limit: 50 }),
    listBookings({ limit: 12 }),
    listInquiries('new'),
  ]);
  return {
    props: {
      upcoming: occurrences.map((o) => ({
        key: `${o.serviceId}:${o.startsAt.getTime()}`,
        serviceId: o.serviceId,
        serviceName: names.get(o.serviceId) ?? '',
        startsAt: o.startsAt.toISOString(),
        booked: o.booked,
        capacity: o.capacity,
        cancelled: o.cancelled,
      })),
      requests: serialize(requests),
      recent: serialize(recent),
      newInquiries: inquiries.length,
      guestsThisWeek: occurrences.reduce((n, o) => n + (o.cancelled ? 0 : o.booked), 0),
    },
  };
});

const SessionList = styled.ul`
  list-style: none;
  display: grid;
  gap: 6px;
  max-height: 520px;
  overflow-y: auto;

  li a {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 4px 12px;
    align-items: center;
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.03);
    color: ${({ theme }) => theme.text};
  }

  small {
    color: ${({ theme }) => theme.textMuted};
  }
`;

const Bar = styled.span<{ $pct: number }>`
  grid-column: 1 / -1;
  height: 4px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;

  &::after {
    content: '';
    display: block;
    height: 100%;
    width: ${({ $pct }) => Math.min(100, $pct)}%;
    background: ${({ $pct, theme }) => ($pct >= 100 ? theme.sunOrange : theme.magenta)};
  }
`;

function Dashboard({ adminName, upcoming, requests, recent, newInquiries, guestsThisWeek }: Props & AdminPageProps) {
  const booked = upcoming.filter((o) => o.booked > 0 && !o.cancelled);
  return (
    <AdminLayout title="Dashboard" adminName={adminName}>
      <TitleRow>
        <PageTitle>Studio dashboard</PageTitle>
      </TitleRow>
      <Grid $min={160}>
        <Stat>
          <strong>{guestsThisWeek}</strong>
          <span>Guests booked in the next 7 days</span>
        </Stat>
        <Stat>
          <strong>{booked.length}</strong>
          <span>Sessions with bookings this week</span>
        </Stat>
        <Stat>
          <strong>{requests.length}</strong>
          <span>Requests awaiting confirmation</span>
        </Stat>
        <Stat>
          <strong>{newInquiries}</strong>
          <span>
            <Link href="/admin/inquiries">New inquiries →</Link>
          </span>
        </Stat>
      </Grid>

      <div style={{ height: 18 }} />
      {requests.length > 0 && (
        <Card>
          <h2>Requests to confirm</h2>
          <BookingsTable rows={requests} />
        </Card>
      )}
      <Card>
        <h2>Next 7 days</h2>
        {upcoming.length === 0 ? (
          <Empty>No sessions scheduled this week.</Empty>
        ) : (
          <SessionList>
            {upcoming.map((o) => (
              <li key={o.key}>
                <Link href={`/admin/services/${o.serviceId}?at=${encodeURIComponent(o.startsAt)}`}>
                  <span>
                    {o.serviceName}
                    <br />
                    <small>{formatStudioDateTime(o.startsAt)}</small>
                  </span>
                  {o.cancelled ? <Badge>Cancelled</Badge> : <span>{o.booked} / {o.capacity}</span>}
                  {!o.cancelled && <Bar $pct={(o.booked / o.capacity) * 100} />}
                </Link>
              </li>
            ))}
          </SessionList>
        )}
      </Card>
      <Card>
        <h2>Latest bookings</h2>
        <BookingsTable rows={recent} />
      </Card>
    </AdminLayout>
  );
}

export default adminPage<Props>(Dashboard);
