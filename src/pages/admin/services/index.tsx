import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Badge, Button, Card, PageTitle, Table, TableWrap, TitleRow } from '@/components/admin/ui';
import { adminPage, withAdmin, type AdminPageProps } from '@/lib/adminPage';
import { GROUP_LABELS, type ServiceGroup } from '@/lib/services';
import { formatDuration, formatPrice } from '@/lib/format';
import { describeDays, formatHhmm } from '@/lib/time';

interface Row {
  id: string;
  name: string;
  category: ServiceGroup;
  image: string | null;
  price: string;
  duration: string;
  capacity: number;
  bookingMode: 'scheduled' | 'request';
  active: boolean;
  schedule: string;
  upcomingDates: number;
}

interface Props {
  rows: Row[];
}

export const getServerSideProps = withAdmin<Props>(async () => {
  const { listServices, listSchedules, getUpcomingOccurrences, parseDays } = await import('@/db/booking');
  const services = await listServices({ includeInactive: true });
  const [rules, occurrences] = await Promise.all([listSchedules(), getUpcomingOccurrences(services.filter((s) => s.active))]);
  return {
    props: {
      rows: services.map((s) => {
        const mine = rules.filter((r) => r.serviceId === s.id && r.active);
        return {
          id: s.id,
          name: s.name,
          category: s.category,
          image: s.imageUrl,
          price: formatPrice(s),
          duration: formatDuration(s.durationMinutes),
          capacity: s.capacity,
          bookingMode: s.bookingMode,
          active: s.active,
          schedule: mine.map((r) => `${describeDays(parseDays(r))} ${formatHhmm(r.startTime)}`).join(', '),
          upcomingDates: occurrences.filter((o) => o.serviceId === s.id).length,
        };
      }),
    },
  };
});

const Thumb = styled.img`
  width: 56px;
  height: 42px;
  border-radius: 8px;
  object-fit: cover;
  background: #241a26;
`;

const GROUP_ORDER: ServiceGroup[] = ['events', 'weekly', 'couples', 'private', 'passes'];

function ServicesPage({ adminName, rows }: Props & AdminPageProps) {
  return (
    <AdminLayout title="Services" adminName={adminName}>
      <TitleRow>
        <PageTitle>Services &amp; schedules</PageTitle>
        <Button as={Link} href="/admin/services/new" $variant="primary">
          + New service
        </Button>
      </TitleRow>
      {GROUP_ORDER.map((group) => {
        const items = rows.filter((r) => r.category === group);
        if (!items.length) return null;
        return (
          <Card key={group}>
            <h2>{GROUP_LABELS[group].label}</h2>
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <th />
                    <th>Experience</th>
                    <th>Price</th>
                    <th>When</th>
                    <th>Capacity</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {items.map((r) => (
                    <tr key={r.id}>
                      <td>{r.image ? <Thumb src={r.image} alt="" /> : <Thumb as="span" />}</td>
                      <td>
                        <Link href={`/admin/services/${r.id}`}>{r.name}</Link>
                        <small>
                          {r.duration} {!r.active && <Badge>Hidden</Badge>}
                        </small>
                      </td>
                      <td>{r.price}</td>
                      <td>
                        {r.bookingMode === 'request' ? (
                          <Badge $tone="info">On request</Badge>
                        ) : (
                          <>
                            {r.schedule || 'Dated sessions'}
                            <small>{r.upcomingDates} upcoming</small>
                          </>
                        )}
                      </td>
                      <td>{r.bookingMode === 'request' ? '—' : r.capacity}</td>
                      <td>
                        <Button as={Link} href={`/admin/services/${r.id}`} $small>
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          </Card>
        );
      })}
    </AdminLayout>
  );
}

export default adminPage<Props>(ServicesPage);
