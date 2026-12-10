import React, { useState } from 'react';
import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { SiteHeader } from '@/components/zenith/SiteHeader';
import { Container, Eyebrow, GhostLink, PrimaryLink } from '@/components/zenith/ui';
import { Alert } from '@/components/zenith/form';
import { formatMoney, priceUnitWord } from '@/lib/format';
import { formatStudioLong } from '@/lib/time';
import { BUSINESS } from '@/lib/zenith';
import type { BookingStatus, PriceUnit } from '@/db/schema';

interface Props {
  reference: string;
  token: string;
  isNew: boolean;
  canCancel: boolean;
  booking: {
    status: BookingStatus;
    name: string;
    partySize: number;
    startsAt: string | null;
    endsAt: string | null;
    amountCents: number | null;
    address: string | null;
  };
  service: { name: string; slug: string; image: string | null; priceLabel: string | null; priceUnit: PriceUnit; atYourLocation: boolean };
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params, query, res }) => {
  const { getBookingByReference, canGuestCancel } = await import('@/db/booking');
  const { verifyBookingToken } = await import('@/lib/bookingLinks');
  const reference = String(params?.reference);
  const token = typeof query.t === 'string' ? query.t : '';
  if (!verifyBookingToken(reference, token)) return { notFound: true };
  const found = await getBookingByReference(reference);
  if (!found) return { notFound: true };
  const { booking, service } = found;
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  return {
    props: {
      reference,
      token,
      isNew: query.new === '1',
      canCancel: canGuestCancel(booking),
      booking: {
        status: booking.status,
        name: booking.name,
        partySize: booking.partySize,
        startsAt: booking.startsAt ? booking.startsAt.toISOString() : null,
        endsAt: booking.startsAt ? new Date(booking.startsAt.getTime() + service.durationMinutes * 60_000).toISOString() : null,
        amountCents: booking.amountCents,
        address: booking.address,
      },
      service: {
        name: service.name,
        slug: service.slug,
        image: service.imageUrl,
        priceLabel: service.priceLabel,
        priceUnit: service.priceUnit,
        atYourLocation: service.locationType === 'customer',
      },
    },
  };
};

const Page = styled.main`
  padding: 32px 0 96px;
`;

const Card = styled.div`
  max-width: 620px;
  margin: 0 auto;
  border-radius: 24px;
  overflow: hidden;
  background: ${({ theme }) => theme.surface};
  border: 1px solid rgba(255, 61, 226, 0.25);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
`;

const Cover = styled.div`
  aspect-ratio: 16 / 7;
  background: radial-gradient(circle at 30% 20%, #3b1640, #120d14);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const Body = styled.div`
  display: grid;
  gap: 16px;
  padding: 24px 20px 28px;

  @media (min-width: 640px) {
    padding: 28px 32px 32px;
  }

  h1 {
    font-family: ${({ theme }) => theme.fontDisplay};
    font-weight: 400;
    font-size: clamp(1.8rem, 5vw, 2.4rem);
    line-height: 1.1;
  }
`;

const Status = styled.span<{ $tone: 'good' | 'pending' | 'muted' }>`
  justify-self: start;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ $tone }) => ($tone === 'good' ? '#0d2b1a' : $tone === 'pending' ? '#2b1d05' : '#ddd')};
  background: ${({ $tone, theme }) => ($tone === 'good' ? '#4ade80' : $tone === 'pending' ? theme.sunGold : 'rgba(255,255,255,0.12)')};
`;

const Facts = styled.dl`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px 16px;
  font-size: 0.95rem;

  dt {
    color: ${({ theme }) => theme.textMuted};
  }

  dd {
    font-weight: 600;
  }
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const DangerButton = styled.button`
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #ffb4bf;
  border: 1.5px solid rgba(239, 68, 68, 0.5);

  &:disabled {
    opacity: 0.6;
  }
`;

const STATUS_COPY: Record<BookingStatus, { label: string; tone: 'good' | 'pending' | 'muted' }> = {
  confirmed: { label: 'Confirmed', tone: 'good' },
  requested: { label: 'Request received', tone: 'pending' },
  checked_in: { label: 'Checked in', tone: 'good' },
  completed: { label: 'Completed', tone: 'muted' },
  no_show: { label: 'Missed', tone: 'muted' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
};

function googleCalendarUrl(title: string, start: string, end: string): string {
  const fmt = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${title} · Zenith Wellness Studio`,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: `${BUSINESS.name}, ${BUSINESS.street}, ${BUSINESS.suite}, ${BUSINESS.cityLine}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export default function BookingPage({ reference, token, isNew, canCancel, booking, service }: Props) {
  const router = useRouter();
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const status = STATUS_COPY[booking.status];

  async function cancel() {
    if (!window.confirm('Cancel this booking? Your spot will be released.')) return;
    setCancelling(true);
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${reference}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || 'Could not cancel. Please call the studio.');
        return;
      }
      router.replace(`/bookings/${reference}?t=${token}`);
    } finally {
      setCancelling(false);
    }
  }

  const heading =
    booking.status === 'cancelled'
      ? 'This booking is cancelled'
      : booking.status === 'requested'
        ? isNew
          ? 'Request sent!'
          : 'Your request'
        : isNew
          ? "You're booked!"
          : 'Your booking';

  return (
    <>
      <Head>
        <title>{`${heading} · Zenith Wellness Studio`}</title>
        <meta name="robots" content="noindex" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      <SiteHeader />
      <Page>
        <Container>
          <Card>
            {service.image && (
              <Cover>
                <img src={service.image} alt="" />
              </Cover>
            )}
            <Body>
              <Status $tone={status.tone}>{status.label}</Status>
              <div>
                <Eyebrow>{service.name}</Eyebrow>
                <h1>{heading}</h1>
              </div>
              {isNew && booking.status === 'confirmed' && (
                <Alert $tone="success">
                  A confirmation is on its way to your inbox. Please arrive 10–15 minutes early, dress comfortably, and
                  bring water.
                </Alert>
              )}
              {isNew && booking.status === 'requested' && (
                <Alert $tone="success">We&apos;ll reach out within one business day to confirm your time.</Alert>
              )}
              <Facts>
                <dt>When</dt>
                <dd>
                  {booking.startsAt
                    ? `${formatStudioLong(booking.startsAt)}${booking.status === 'requested' ? ' (requested)' : ''}`
                    : 'To be confirmed'}
                </dd>
                <dt>Party</dt>
                <dd>
                  {booking.partySize} {priceUnitWord(service.priceUnit, booking.partySize)}
                </dd>
                <dt>Total</dt>
                <dd>
                  {booking.amountCents != null ? `${formatMoney(booking.amountCents)} · pay at the studio` : service.priceLabel || 'Pay at the studio'}
                </dd>
                <dt>Where</dt>
                <dd>
                  {service.atYourLocation
                    ? booking.address || 'Your location'
                    : `${BUSINESS.venue}, ${BUSINESS.street}, ${BUSINESS.suite}`}
                </dd>
                <dt>Reference</dt>
                <dd>{reference}</dd>
              </Facts>
              {error && <Alert $tone="error">{error}</Alert>}
              <Actions>
                {booking.status === 'confirmed' && booking.startsAt && booking.endsAt && (
                  <PrimaryLink href={googleCalendarUrl(service.name, booking.startsAt, booking.endsAt)}>Add to calendar</PrimaryLink>
                )}
                {!service.atYourLocation && booking.status !== 'cancelled' && (
                  <GhostLink href={BUSINESS.mapsUrl}>Directions</GhostLink>
                )}
                {booking.status === 'cancelled' && <PrimaryLink href={`/book/${service.slug}`}>Book again</PrimaryLink>}
                {canCancel && (
                  <DangerButton type="button" onClick={cancel} disabled={cancelling}>
                    {cancelling ? 'Cancelling…' : 'Cancel booking'}
                  </DangerButton>
                )}
              </Actions>
              <Alert>
                Questions or changes? Call or text <a href={BUSINESS.phoneHref}>{BUSINESS.phoneDisplay}</a>.
              </Alert>
            </Body>
          </Card>
        </Container>
      </Page>
    </>
  );
}
