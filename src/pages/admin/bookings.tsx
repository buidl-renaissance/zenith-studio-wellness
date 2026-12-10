import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { BookingsTable, type BookingRowData } from '@/components/admin/BookingsTable';
import { BOOKING_STATUS_LABELS } from '@/components/admin/labels';
import { Button, Card, MiniSelect, PageTitle, TitleRow, Toolbar } from '@/components/admin/ui';
import { BOOKING_STATUSES, type BookingStatus } from '@/db/schema';
import { adminPage, serialize, withAdmin, type AdminPageProps } from '@/lib/adminPage';

interface Props {
  rows: BookingRowData[];
  services: { id: string; name: string }[];
  filters: { status: string; when: string; service: string; q: string };
  focus: string | null;
}

export const getServerSideProps = withAdmin<Props>(async ({ query }) => {
  const { listBookings, listServices } = await import('@/db/booking');
  const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d);
  const focus = str(query.focus) || null;
  const filters = {
    status: str(query.status, 'all'),
    when: str(query.when, focus ? 'all' : 'upcoming'),
    service: str(query.service),
    q: str(query.q),
  };
  const status = filters.status === 'all' ? undefined : (filters.status as BookingStatus | 'active');
  const [rows, services] = await Promise.all([
    listBookings({
      status,
      when: filters.when as 'upcoming' | 'past' | 'all',
      serviceId: filters.service || undefined,
      search: filters.q || undefined,
      limit: 300,
    }),
    listServices({ includeInactive: true }),
  ]);
  return {
    props: {
      rows: serialize(rows),
      services: services.map((s) => ({ id: s.id, name: s.name })),
      filters,
      focus,
    },
  };
});

function BookingsPage({ adminName, rows, services, filters, focus }: Props & AdminPageProps) {
  const router = useRouter();
  const [q, setQ] = useState(filters.q);
  const go = (patch: Partial<Props['filters']>) => {
    const next = { ...filters, ...patch };
    const query: Record<string, string> = {};
    if (next.status !== 'all') query.status = next.status;
    if (next.when !== 'upcoming') query.when = next.when;
    if (next.service) query.service = next.service;
    if (next.q) query.q = next.q;
    router.push({ pathname: '/admin/bookings', query });
  };
  return (
    <AdminLayout title="Bookings" adminName={adminName}>
      <TitleRow>
        <PageTitle>Bookings</PageTitle>
        <span>{rows.length} shown</span>
      </TitleRow>
      <Card>
        <Toolbar
          as="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            go({ q });
          }}
        >
          <MiniSelect aria-label="When" value={filters.when} onChange={(e) => go({ when: e.target.value })}>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="all">All dates</option>
          </MiniSelect>
          <MiniSelect aria-label="Status" value={filters.status} onChange={(e) => go({ status: e.target.value })}>
            <option value="all">Any status</option>
            <option value="active">Active (holds a spot)</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {BOOKING_STATUS_LABELS[s].label}
              </option>
            ))}
          </MiniSelect>
          <MiniSelect aria-label="Experience" value={filters.service} onChange={(e) => go({ service: e.target.value })}>
            <option value="">All experiences</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </MiniSelect>
          <MiniSelect as="input" type="search" placeholder="Name, email, phone, ref" value={q} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} />
          <Button type="submit" $small>
            Search
          </Button>
        </Toolbar>
        <BookingsTable rows={rows} focusId={focus} emptyText="No bookings match these filters." />
      </Card>
    </AdminLayout>
  );
}

export default adminPage<Props>(BookingsPage);
