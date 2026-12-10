import React, { useMemo, useState } from 'react';
import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { SiteHeader } from '@/components/zenith/SiteHeader';
import { Container, Eyebrow, GhostLink } from '@/components/zenith/ui';
import {
  Alert,
  Choice,
  ChoiceButton,
  ErrorText,
  Field,
  Form,
  Hint,
  Honeypot,
  Input,
  Row,
  Submit,
  Textarea,
} from '@/components/zenith/form';
import type { PublicOccurrence, PublicService } from '@/lib/publicCatalog';
import { formatMoney, priceUnitWord } from '@/lib/format';
import { formatHhmm, formatStudioDay, formatStudioTime, studioParts, studioTimeToDate } from '@/lib/time';
import { BUSINESS } from '@/lib/zenith';

interface Props {
  service: PublicService;
  occurrences: PublicOccurrence[];
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params, res }) => {
  const { getServiceBySlug, getUpcomingOccurrences } = await import('@/db/booking');
  const { toPublicOccurrence, toPublicService } = await import('@/lib/publicCatalog');
  const service = await getServiceBySlug(String(params?.slug));
  if (!service || !service.active) return { notFound: true };
  const occurrences = service.bookingMode === 'scheduled' ? await getUpcomingOccurrences([service]) : [];
  res.setHeader('Cache-Control', 'private, no-store');
  return { props: { service: toPublicService(service), occurrences: occurrences.map(toPublicOccurrence) } };
};

/* ---------- layout ---------- */

const Page = styled.main`
  padding: 28px 0 120px;

  @media (min-width: 960px) {
    padding: 48px 0 96px;
  }
`;

const Back = styled(GhostLink)`
  min-height: 40px;
  font-size: 0.72rem;
  margin-bottom: 20px;
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 28px;

  @media (min-width: 960px) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 460px);
    align-items: start;
    gap: 48px;
  }
`;

const Info = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
`;

const Cover = styled.div`
  aspect-ratio: 16 / 10;
  border-radius: 24px;
  overflow: hidden;
  background: radial-gradient(circle at 30% 20%, #3b1640, #120d14);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const Title = styled.h1`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-weight: 400;
  font-size: clamp(2rem, 6vw, 3rem);
  line-height: 1.05;
`;

const Facts = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  span {
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 0.82rem;
    font-weight: 600;
    background: rgba(255, 255, 255, 0.06);
    color: ${({ theme }) => theme.textSecondary};
  }

  span:first-child {
    background: ${({ theme }) => theme.accentMuted};
    color: ${({ theme }) => theme.magentaSoft};
  }
`;

const Description = styled.div<{ $open: boolean }>`
  position: relative;
  white-space: pre-line;
  font-size: 0.95rem;
  line-height: 1.7;
  color: ${({ theme }) => theme.textSecondary};
  max-height: ${({ $open }) => ($open ? 'none' : '220px')};
  overflow: hidden;

  &::after {
    content: '';
    display: ${({ $open }) => ($open ? 'none' : 'block')};
    position: absolute;
    inset: auto 0 0;
    height: 80px;
    background: linear-gradient(transparent, ${({ theme }) => theme.background});
  }
`;

const TextButton = styled.button`
  justify-self: start;
  font-size: 0.85rem;
  font-weight: 700;
  color: ${({ theme }) => theme.magentaSoft};
`;

const Panel = styled.section`
  padding: 22px 18px;
  border-radius: 24px;
  background: ${({ theme }) => theme.surface};
  border: 1px solid rgba(255, 61, 226, 0.25);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);

  @media (min-width: 960px) {
    position: sticky;
    top: 140px;
    padding: 28px;
  }

  h2 {
    font-family: ${({ theme }) => theme.fontHeading};
    font-size: 1.4rem;
    margin-bottom: 4px;
  }
`;

const StepLabel = styled.h3`
  margin: 18px 0 10px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.sunGold};
`;

const Days = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  margin: 0 -18px;
  padding: 2px 18px 8px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: 960px) {
    margin: 0 -28px;
    padding: 2px 28px 8px;
  }
`;

const Day = styled.button<{ $active: boolean; $soldOut: boolean }>`
  flex-shrink: 0;
  display: grid;
  gap: 2px;
  min-width: 68px;
  padding: 10px 8px;
  border-radius: 14px;
  text-align: center;
  color: ${({ $active, theme }) => ($active ? '#120310' : theme.text)};
  background: ${({ $active, theme }) => ($active ? theme.magenta : 'rgba(255,255,255,0.05)')};
  border: 1.5px solid ${({ $active, theme }) => ($active ? 'transparent' : theme.border)};
  opacity: ${({ $soldOut, $active }) => ($soldOut && !$active ? 0.45 : 1)};

  small {
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  strong {
    font-size: 1.3rem;
    line-height: 1.1;
  }
`;

const Times = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
  gap: 8px;
`;

const Time = styled.button<{ $active: boolean }>`
  display: grid;
  gap: 2px;
  padding: 10px 12px;
  border-radius: 14px;
  text-align: left;
  color: ${({ $active, theme }) => ($active ? '#120310' : theme.text)};
  background: ${({ $active, theme }) => ($active ? theme.magenta : 'rgba(255,255,255,0.05)')};
  border: 1.5px solid ${({ $active, theme }) => ($active ? 'transparent' : theme.border)};

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  strong {
    font-size: 1rem;
  }

  span {
    font-size: 0.75rem;
    font-weight: 600;
    opacity: 0.85;
  }
`;

const Stepper = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  border: 1.5px solid ${({ theme }) => theme.border};

  button {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    font-size: 1.3rem;
    color: ${({ theme }) => theme.text};
    background: rgba(255, 255, 255, 0.06);

    &:disabled {
      opacity: 0.35;
    }
  }

  output {
    min-width: 92px;
    text-align: center;
    font-weight: 700;
  }
`;

const Total = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 14px 0 4px;
  border-top: 1px solid ${({ theme }) => theme.borderSubtle};
  font-weight: 700;

  strong {
    font-family: ${({ theme }) => theme.fontDisplay};
    font-weight: 400;
    font-size: 1.8rem;
    color: ${({ theme }) => theme.magenta};
  }
`;

const Fine = styled.p`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textMuted};
  text-align: center;
`;

/* ---------- helpers ---------- */

interface DayGroup {
  ymd: string;
  date: Date;
  slots: PublicOccurrence[];
  open: number;
}

function groupByDay(occurrences: PublicOccurrence[]): DayGroup[] {
  const map = new Map<string, DayGroup>();
  for (const o of occurrences) {
    const ymd = studioParts(new Date(o.startsAt)).ymd;
    const g = map.get(ymd) ?? { ymd, date: new Date(o.startsAt), slots: [], open: 0 };
    g.slots.push(o);
    if (o.remaining > 0) g.open++;
    map.set(ymd, g);
  }
  return [...map.values()];
}

type Fields = Record<string, string>;

/* ---------- page ---------- */

export default function BookPage({ service, occurrences }: Props) {
  const router = useRouter();
  const scheduled = service.bookingMode === 'scheduled';
  const days = useMemo(() => groupByDay(occurrences), [occurrences]);
  const firstOpen = days.find((d) => d.open > 0) ?? days[0];

  const [dayYmd, setDayYmd] = useState<string | null>(firstOpen?.ymd ?? null);
  const [slot, setSlot] = useState<string | null>(null);
  const [partySize, setPartySize] = useState(1);
  const [pacemaker, setPacemaker] = useState<boolean | null>(null);
  const [firstVisit, setFirstVisit] = useState<boolean | null>(null);
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [descOpen, setDescOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Fields>({});

  const day = days.find((d) => d.ymd === dayYmd) ?? null;
  const chosen = occurrences.find((o) => o.startsAt === slot) ?? null;
  const maxParty = Math.max(1, Math.min(service.maxPartySize, chosen ? chosen.remaining : service.maxPartySize));
  const party = Math.min(partySize, maxParty);
  const unit = priceUnitWord(service.priceUnit, party);
  const total =
    service.priceCents == null ? null : service.priceUnit === 'session' ? service.priceCents : service.priceCents * party;
  const longDescription = service.description.length > 420;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const errors: Fields = {};
    if (scheduled && !chosen) errors.startsAt = 'Choose a time above';
    if (pacemaker === null) errors.pacemaker = 'Please answer';
    if (firstVisit === null) errors.firstVisit = 'Please answer';
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      setError('Please complete the highlighted fields.');
      return;
    }
    let startsAt: string | null = chosen?.startsAt ?? null;
    if (!scheduled && preferredDate) startsAt = studioTimeToDate(preferredDate, preferredTime || '12:00').toISOString();

    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          slug: service.slug,
          startsAt,
          partySize: party,
          pacemaker,
          firstVisit,
          notes: [data.notes, !scheduled && preferredDate && !preferredTime ? 'Any time that day works.' : '']
            .filter(Boolean)
            .join('\n'),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || 'Something went wrong. Please try again.');
        setFieldErrors(json.fields || {});
        if (res.status === 409) router.replace(router.asPath, undefined, { scroll: false });
        return;
      }
      router.push(`/bookings/${json.reference}?t=${json.token}&new=1`);
    } catch {
      setError(`We couldn't reach the studio. Please try again or call ${BUSINESS.phoneDisplay}.`);
    } finally {
      setSubmitting(false);
    }
  }

  const today = studioParts(new Date()).ymd;

  return (
    <>
      <Head>
        <title>{`Book ${service.name} · Zenith Wellness Studio`}</title>
        <meta name="description" content={service.summary || `Book ${service.name} at Zenith Wellness Studio in Detroit.`} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        {service.image && <meta property="og:image" content={service.image} />}
      </Head>
      <SiteHeader />
      <Page>
        <Container>
          <Back href="/#experiences">← All experiences</Back>
          <Layout>
            <Info>
              {service.image && (
                <Cover>
                  <img src={service.image} alt="" />
                </Cover>
              )}
              <Eyebrow>{scheduled ? 'Reserve your spot' : 'Request a session'}</Eyebrow>
              <Title>{service.name}</Title>
              <Facts>
                <span>{service.price}</span>
                {service.duration && <span>{service.duration}</span>}
                {scheduled && <span>Up to {service.capacity} {priceUnitWord(service.priceUnit, service.capacity)}</span>}
                {service.atYourLocation ? <span>We come to you</span> : <span>{BUSINESS.venue}</span>}
              </Facts>
              <Description $open={descOpen || !longDescription}>{service.description}</Description>
              {longDescription && (
                <TextButton type="button" onClick={() => setDescOpen((v) => !v)}>
                  {descOpen ? 'Show less' : 'Read more'}
                </TextButton>
              )}
            </Info>

            <Panel aria-labelledby="book-heading">
              <h2 id="book-heading">{scheduled ? 'Book your experience' : 'Request your session'}</h2>
              <Hint>
                {scheduled
                  ? 'Reserve now and pay at the studio.'
                  : "Tell us when works best and we'll confirm within one business day."}
              </Hint>

              <Form onSubmit={onSubmit} noValidate>
                <Honeypot name="website" tabIndex={-1} autoComplete="off" aria-hidden />

                {scheduled ? (
                  days.length === 0 ? (
                    <Alert>
                      No upcoming dates are open right now. Call {BUSINESS.phoneDisplay} or check back soon.
                    </Alert>
                  ) : (
                    <div>
                      <StepLabel>1 · Choose a date</StepLabel>
                      <Days role="listbox" aria-label="Dates">
                        {days.map((d) => {
                          const label = formatStudioDay(d.date).split(', ');
                          return (
                            <Day
                              key={d.ymd}
                              type="button"
                              role="option"
                              aria-selected={d.ymd === dayYmd}
                              $active={d.ymd === dayYmd}
                              $soldOut={d.open === 0}
                              onClick={() => {
                                setDayYmd(d.ymd);
                                setSlot(d.slots.length === 1 && d.slots[0].remaining > 0 ? d.slots[0].startsAt : null);
                              }}
                            >
                              <small>{label[0]}</small>
                              <strong>{label[1]?.split(' ')[1]}</strong>
                              <small>{label[1]?.split(' ')[0]}</small>
                            </Day>
                          );
                        })}
                      </Days>
                      {day && (
                        <>
                          <StepLabel>2 · Choose a time</StepLabel>
                          <Times>
                            {day.slots.map((o) => (
                              <Time
                                key={o.startsAt}
                                type="button"
                                $active={slot === o.startsAt}
                                disabled={o.remaining === 0}
                                aria-pressed={slot === o.startsAt}
                                onClick={() => setSlot(o.startsAt)}
                              >
                                <strong>{formatStudioTime(o.startsAt)}</strong>
                                <span>{o.remaining === 0 ? 'Sold out' : `${o.remaining} of ${o.capacity} open`}</span>
                              </Time>
                            ))}
                          </Times>
                        </>
                      )}
                      {fieldErrors.startsAt && <ErrorText>{fieldErrors.startsAt}</ErrorText>}
                    </div>
                  )
                ) : (
                  <div>
                    <StepLabel>1 · Preferred time</StepLabel>
                    <Row>
                      <Field>
                        Date
                        <Input type="date" min={today} value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} />
                      </Field>
                      <Field>
                        Time
                        <Input type="time" step={900} value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} />
                        {preferredTime && <Hint>{formatHhmm(preferredTime)} Detroit time</Hint>}
                      </Field>
                    </Row>
                  </div>
                )}

                <div>
                  <StepLabel>{scheduled ? '3' : '2'} · Who&apos;s coming</StepLabel>
                  {service.maxPartySize > 1 ? (
                    <Stepper>
                      <button type="button" aria-label="Fewer" disabled={party <= 1} onClick={() => setPartySize(party - 1)}>
                        −
                      </button>
                      <output aria-live="polite">
                        {party} {unit}
                      </output>
                      <button type="button" aria-label="More" disabled={party >= maxParty} onClick={() => setPartySize(party + 1)}>
                        +
                      </button>
                    </Stepper>
                  ) : (
                    <Hint>Booking for 1 {priceUnitWord(service.priceUnit)}</Hint>
                  )}
                  {fieldErrors.partySize && <ErrorText>{fieldErrors.partySize}</ErrorText>}
                </div>

                <Field>
                  Full name
                  <Input name="name" autoComplete="name" required $invalid={!!fieldErrors.name} />
                  {fieldErrors.name && <ErrorText>{fieldErrors.name}</ErrorText>}
                </Field>
                <Row>
                  <Field>
                    Email
                    <Input name="email" type="email" autoComplete="email" required $invalid={!!fieldErrors.email} />
                    {fieldErrors.email && <ErrorText>{fieldErrors.email}</ErrorText>}
                  </Field>
                  <Field>
                    Phone
                    <Input name="phone" type="tel" autoComplete="tel" required $invalid={!!fieldErrors.phone} />
                    {fieldErrors.phone && <ErrorText>{fieldErrors.phone}</ErrorText>}
                  </Field>
                </Row>
                {service.atYourLocation && (
                  <Field>
                    Address
                    <Input name="address" autoComplete="street-address" required $invalid={!!fieldErrors.address} />
                    {fieldErrors.address && <ErrorText>{fieldErrors.address}</ErrorText>}
                  </Field>
                )}

                <Field as="div">
                  Do you have a pacemaker?
                  <Choice role="radiogroup" aria-label="Do you have a pacemaker?">
                    <ChoiceButton type="button" role="radio" aria-checked={pacemaker === false} $active={pacemaker === false} onClick={() => setPacemaker(false)}>
                      No
                    </ChoiceButton>
                    <ChoiceButton type="button" role="radio" aria-checked={pacemaker === true} $active={pacemaker === true} onClick={() => setPacemaker(true)}>
                      Yes
                    </ChoiceButton>
                  </Choice>
                  {pacemaker && <Hint>Thanks for telling us. Sound frequencies can affect pacemakers, so we&apos;ll reach out before your visit.</Hint>}
                  {fieldErrors.pacemaker && <ErrorText>{fieldErrors.pacemaker}</ErrorText>}
                </Field>
                <Field as="div">
                  Is this your first time visiting?
                  <Choice role="radiogroup" aria-label="Is this your first time visiting?">
                    <ChoiceButton type="button" role="radio" aria-checked={firstVisit === true} $active={firstVisit === true} onClick={() => setFirstVisit(true)}>
                      Yes
                    </ChoiceButton>
                    <ChoiceButton type="button" role="radio" aria-checked={firstVisit === false} $active={firstVisit === false} onClick={() => setFirstVisit(false)}>
                      No
                    </ChoiceButton>
                  </Choice>
                  {fieldErrors.firstVisit && <ErrorText>{fieldErrors.firstVisit}</ErrorText>}
                </Field>
                <Field>
                  Notes <Hint>Optional: intentions, celebrations, accessibility needs</Hint>
                  <Textarea name="notes" rows={3} />
                </Field>

                {(total != null || chosen) && (
                  <Total>
                    <span>
                      {chosen ? `${formatStudioDay(chosen.startsAt)} · ${formatStudioTime(chosen.startsAt)}` : 'Estimated total'}
                    </span>
                    <strong>{total != null ? formatMoney(total) : service.price}</strong>
                  </Total>
                )}
                {error && <Alert $tone="error">{error}</Alert>}
                <Submit type="submit" disabled={submitting || (scheduled && days.length === 0)}>
                  {submitting ? 'Booking…' : scheduled ? 'Reserve my spot' : 'Send request'}
                </Submit>
                <Fine>No payment is taken online. You&apos;ll pay at the studio.</Fine>
              </Form>
            </Panel>
          </Layout>
        </Container>
      </Page>
    </>
  );
}
