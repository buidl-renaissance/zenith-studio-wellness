import React, { useState } from 'react';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import type { BookingRow } from '@/db/booking';
import { BOOKING_STATUSES, PAYMENT_STATUSES, type BookingStatus, type PaymentStatus } from '@/db/schema';
import type { Serialized } from '@/lib/adminPage';
import { formatMoney, priceUnitWord } from '@/lib/format';
import { formatStudioDateTime, studioParts, studioTimeToDate } from '@/lib/time';
import { adminFetch } from './api';
import { BOOKING_STATUS_LABELS, PAYMENT_STATUS_LABELS } from './labels';
import { Badge, Button, Empty, MiniSelect, Table, TableWrap } from './ui';

export type BookingRowData = Serialized<BookingRow>;

const Details = styled.div`
  display: grid;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);

  textarea,
  input {
    width: 100%;
    padding: 8px 10px;
    border-radius: 10px;
    font: inherit;
    font-size: 0.85rem;
    color: ${({ theme }) => theme.text};
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid ${({ theme }) => theme.border};
    color-scheme: dark;
  }

  textarea {
    min-height: 70px;
  }

  label {
    display: grid;
    gap: 4px;
    font-size: 0.75rem;
    font-weight: 700;
    color: ${({ theme }) => theme.textMuted};
  }
`;

const Flag = styled.span`
  color: ${({ theme }) => theme.sunGold};
  font-weight: 700;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: end;
`;

const ErrorLine = styled.p`
  color: ${({ theme }) => theme.danger};
  font-size: 0.8rem;
`;

function parseAnswers(raw: string | null): { pacemaker?: boolean; firstVisit?: boolean } {
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const p = studioParts(new Date(iso));
  return `${p.ymd}T${p.hhmm}`;
}

interface Props {
  rows: BookingRowData[];
  focusId?: string | null;
  showService?: boolean;
  emptyText?: string;
}

export function BookingsTable({ rows, focusId, showService = true, emptyText = 'No bookings yet.' }: Props) {
  const [open, setOpen] = useState<string | null>(focusId ?? null);
  if (!rows.length) return <Empty>{emptyText}</Empty>;
  return (
    <TableWrap>
      <Table>
        <thead>
          <tr>
            <th>When</th>
            <th>Guest</th>
            {showService && <th>Experience</th>}
            <th>Party</th>
            <th>Status</th>
            <th>Payment</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <BookingTableRow
              key={row.booking.id}
              row={row}
              showService={showService}
              focused={row.booking.id === focusId}
              open={open === row.booking.id}
              onToggle={() => setOpen(open === row.booking.id ? null : row.booking.id)}
            />
          ))}
        </tbody>
      </Table>
    </TableWrap>
  );
}

interface RowProps {
  row: BookingRowData;
  showService: boolean;
  focused: boolean;
  open: boolean;
  onToggle: () => void;
}

function BookingTableRow({ row, showService, focused, open, onToggle }: RowProps) {
  const router = useRouter();
  const { booking, service } = row;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState(booking.adminNotes ?? '');
  const [when, setWhen] = useState(toLocalInput(booking.startsAt));
  const answers = parseAnswers(booking.answers);
  const colSpan = showService ? 7 : 6;

  async function patch(body: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    try {
      await adminFetch(`/api/admin/bookings/${booking.id}`, 'PATCH', body);
      await router.replace(router.asPath, undefined, { scroll: false });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function onStatus(next: BookingStatus) {
    if (next === booking.status) return;
    if (next === 'cancelled' && !window.confirm(`Cancel ${booking.name}'s booking and email them?`)) return;
    patch({ status: next });
  }

  return (
    <>
      <tr data-focus={focused}>
        <td>
          {booking.startsAt ? formatStudioDateTime(booking.startsAt) : <em>No time yet</em>}
          <small>{booking.reference}</small>
        </td>
        <td>
          {booking.name} {answers.pacemaker && <Flag title="Reported a pacemaker">⚠</Flag>}
          <small>
            <a href={`mailto:${booking.email}`}>{booking.email}</a>
          </small>
          <small>
            <a href={`tel:${booking.phone}`}>{booking.phone}</a>
          </small>
        </td>
        {showService && <td>{service.name}</td>}
        <td>
          {booking.partySize} {priceUnitWord(service.priceUnit, booking.partySize)}
          {booking.amountCents != null && <small>{formatMoney(booking.amountCents)}</small>}
        </td>
        <td>
          <MiniSelect
            aria-label="Booking status"
            value={booking.status}
            disabled={saving}
            onChange={(e) => onStatus(e.target.value as BookingStatus)}
          >
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {BOOKING_STATUS_LABELS[s].label}
              </option>
            ))}
          </MiniSelect>
        </td>
        <td>
          <MiniSelect
            aria-label="Payment status"
            value={booking.paymentStatus}
            disabled={saving}
            onChange={(e) => patch({ paymentStatus: e.target.value as PaymentStatus })}
          >
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {PAYMENT_STATUS_LABELS[s]}
              </option>
            ))}
          </MiniSelect>
        </td>
        <td>
          <Button type="button" $small onClick={onToggle} aria-expanded={open}>
            {open ? 'Close' : 'Details'}
          </Button>
        </td>
      </tr>
      {(open || error) && (
        <tr>
          <td colSpan={colSpan}>
            <Details>
              {error && <ErrorLine>{error}</ErrorLine>}
              {open && (
                <>
                  <div>
                    <Badge $tone={BOOKING_STATUS_LABELS[booking.status].tone}>{BOOKING_STATUS_LABELS[booking.status].label}</Badge>{' '}
                    Pacemaker: <b>{answers.pacemaker === undefined ? '—' : answers.pacemaker ? 'Yes' : 'No'}</b> · First visit:{' '}
                    <b>{answers.firstVisit === undefined ? '—' : answers.firstVisit ? 'Yes' : 'No'}</b> · Booked{' '}
                    {formatStudioDateTime(booking.createdAt)}
                  </div>
                  {booking.address && <div>Address: {booking.address}</div>}
                  {booking.notes && <div style={{ whiteSpace: 'pre-line' }}>Guest notes: {booking.notes}</div>}
                  {service.bookingMode === 'request' && (
                    <Row>
                      <label style={{ flex: '1 1 220px' }}>
                        Confirmed time (Detroit)
                        <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
                      </label>
                      <Button
                        type="button"
                        $small
                        disabled={saving}
                        onClick={() => {
                          const [d, t] = when.split('T');
                          patch({ startsAt: d && t ? studioTimeToDate(d, t).toISOString() : null });
                        }}
                      >
                        Save time
                      </Button>
                      {booking.status === 'requested' && (
                        <Button type="button" $small $variant="primary" disabled={saving} onClick={() => {
                          const [d, t] = when.split('T');
                          patch({ status: 'confirmed', ...(d && t ? { startsAt: studioTimeToDate(d, t).toISOString() } : {}) });
                        }}>
                          Confirm &amp; email guest
                        </Button>
                      )}
                    </Row>
                  )}
                  <label>
                    Studio notes
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
                  </label>
                  <Row>
                    <Button type="button" $small disabled={saving || notes === (booking.adminNotes ?? '')} onClick={() => patch({ adminNotes: notes })}>
                      Save notes
                    </Button>
                  </Row>
                </>
              )}
            </Details>
          </td>
        </tr>
      )}
    </>
  );
}
