import React, { useState } from 'react';
import styled from 'styled-components';
import type { InquiryType } from '@/db/schema';
import { BUSINESS, GROUP_PACKAGES, GROUP_THEMES, TEA_DOJO } from '@/lib/zenith';
import { Container, DisplayTitle, Eyebrow, Lede, Section, SectionHead } from './ui';
import { Alert, ErrorText, Field, Form, Honeypot, Input, Row, Select, Submit, Textarea } from './form';

export interface InquiryPreset {
  type: InquiryType;
  packageName?: string;
}

const TYPE_OPTIONS: { value: InquiryType; label: string }[] = [
  { value: 'group', label: 'Private group sound bath (10–20 guests)' },
  { value: 'party', label: 'Tea Dojo birthday or celebration party' },
  { value: 'house_cleansing', label: 'House cleansing (Sacred Space Reset)' },
  { value: 'in_home', label: 'In-home or office sound bath' },
  { value: 'other', label: 'Something else' },
];

const PACKAGE_OPTIONS: Partial<Record<InquiryType, string[]>> = {
  group: GROUP_PACKAGES.flatMap((p) => p.prices.map((price) => `${p.tier} ${p.title} · ${price}`)),
  party: TEA_DOJO.tiers.map((t) => `${t.name} · ${t.price}`),
};

const Card = styled.div`
  max-width: 760px;
  margin: 0 auto;
  padding: 24px 20px;
  border-radius: 24px;
  background: ${({ theme }) => theme.surface};
  border: 1px solid rgba(255, 61, 226, 0.25);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);

  @media (min-width: 640px) {
    padding: 32px;
  }
`;

const Done = styled.div`
  text-align: center;
  display: grid;
  gap: 10px;

  h3 {
    font-family: ${({ theme }) => theme.fontHeading};
    font-size: 1.6rem;
  }

  p {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

interface Props {
  preset: InquiryPreset | null;
}

type Fields = Record<string, string>;

export function InquirySection({ preset }: Props) {
  return (
    <Section id="inquire">
      <Container>
        <SectionHead $center>
          <Eyebrow>Private events &amp; group bookings</Eyebrow>
          <DisplayTitle>Plan something special</DisplayTitle>
          <Lede>
            Tell us about your celebration, retreat or space and we&apos;ll reach out within one business day with
            availability and next steps.
          </Lede>
        </SectionHead>
        <Card>
          <InquiryForm key={preset ? `${preset.type}:${preset.packageName ?? ''}` : 'default'} preset={preset} />
        </Card>
      </Container>
    </Section>
  );
}

function InquiryForm({ preset }: Props) {
  const [type, setType] = useState<InquiryType>(preset?.type ?? 'group');
  const [packageName, setPackageName] = useState(preset?.packageName ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Fields>({});
  const [done, setDone] = useState(false);

  const packages = PACKAGE_OPTIONS[type];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, type, packageName }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || 'Something went wrong. Please try again.');
        setFieldErrors(json.fields || {});
        return;
      }
      setDone(true);
    } catch {
      setError(`We couldn't send that. Please try again or call ${BUSINESS.phoneDisplay}.`);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <Done role="status">
        <span aria-hidden style={{ fontSize: '2.4rem' }}>
          🌙
        </span>
        <h3>Thank you, we&apos;ve got it</h3>
        <p>
          We&apos;ll reach out within one business day. Need us sooner? Call or text{' '}
          <a href={BUSINESS.phoneHref}>{BUSINESS.phoneDisplay}</a>.
        </p>
      </Done>
    );
  }

  return (
    <Form onSubmit={onSubmit} noValidate>
      <Honeypot name="website" tabIndex={-1} autoComplete="off" aria-hidden />
      <Field>
        What are you planning?
        <Select
          value={type}
          onChange={(e) => {
            setType(e.target.value as InquiryType);
            setPackageName('');
          }}
        >
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>
      {packages && (
        <Field>
          Package
          <Select value={packageName} onChange={(e) => setPackageName(e.target.value)}>
            <option value="">Not sure yet</option>
            {packages.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
        </Field>
      )}
      <Row>
        <Field>
          Name
          <Input name="name" autoComplete="name" required $invalid={!!fieldErrors.name} />
          {fieldErrors.name && <ErrorText>{fieldErrors.name}</ErrorText>}
        </Field>
        <Field>
          Email
          <Input name="email" type="email" autoComplete="email" required $invalid={!!fieldErrors.email} />
          {fieldErrors.email && <ErrorText>{fieldErrors.email}</ErrorText>}
        </Field>
      </Row>
      <Row $cols={3}>
        <Field>
          Phone
          <Input name="phone" type="tel" autoComplete="tel" $invalid={!!fieldErrors.phone} />
          {fieldErrors.phone && <ErrorText>{fieldErrors.phone}</ErrorText>}
        </Field>
        <Field>
          Preferred date
          <Input name="preferredDate" type="date" />
        </Field>
        <Field>
          Guests
          <Input name="guestCount" type="number" min={1} max={500} inputMode="numeric" $invalid={!!fieldErrors.guestCount} />
          {fieldErrors.guestCount && <ErrorText>{fieldErrors.guestCount}</ErrorText>}
        </Field>
      </Row>
      {type === 'group' && (
        <Field>
          Theme
          <Select name="theme" defaultValue="">
            <option value="">Help me choose</option>
            {GROUP_THEMES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </Field>
      )}
      <Field>
        Tell us more
        <Textarea name="message" placeholder="The occasion, your intention, timing, any questions…" />
      </Field>
      {error && <Alert $tone="error">{error}</Alert>}
      <Submit type="submit" disabled={submitting}>
        {submitting ? 'Sending…' : 'Send inquiry'}
      </Submit>
    </Form>
  );
}
