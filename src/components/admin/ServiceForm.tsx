import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { Alert, ErrorText, Field, Form, Hint, Input, Row, Select, Textarea } from '@/components/zenith/form';
import { BOOKING_MODES, LOCATION_TYPES, PRICE_UNITS, SERVICE_CATEGORIES, type Service } from '@/db/schema';
import type { Serialized } from '@/lib/adminPage';
import { GROUP_LABELS } from '@/lib/services';
import { adminFetch, AdminApiError } from './api';
import { ImageUpload } from './ImageUpload';
import { Button } from './ui';

const MODE_LABELS = { scheduled: 'Scheduled: guests pick a session', request: 'Request: guests propose a time' };
const LOCATION_LABELS = { studio: 'At the studio', customer: "At the guest's location" };
const UNIT_LABELS = { person: 'Per person', couple: 'Per couple', session: 'Per session (flat)' };

type FormState = {
  name: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  price: string;
  priceLabel: string;
  priceUnit: string;
  durationMinutes: string;
  capacity: string;
  maxPartySize: string;
  bookingMode: string;
  locationType: string;
  imageUrl: string;
  active: boolean;
  sortOrder: string;
};

function initial(service?: Serialized<Service>): FormState {
  return {
    name: service?.name ?? '',
    slug: service?.slug ?? '',
    category: service?.category ?? 'weekly',
    summary: service?.summary ?? '',
    description: service?.description ?? '',
    price: service?.priceCents != null ? String(service.priceCents / 100) : '',
    priceLabel: service?.priceLabel ?? '',
    priceUnit: service?.priceUnit ?? 'person',
    durationMinutes: String(service?.durationMinutes ?? 60),
    capacity: String(service?.capacity ?? 18),
    maxPartySize: String(service?.maxPartySize ?? 6),
    bookingMode: service?.bookingMode ?? 'scheduled',
    locationType: service?.locationType ?? 'studio',
    imageUrl: service?.imageUrl ?? '',
    active: service?.active ?? true,
    sortOrder: String(service?.sortOrder ?? 100),
  };
}

export function ServiceForm({ service }: { service?: Serialized<Service> }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => initial(service));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});

  const set = <K extends keyof FormState>(key: K) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    setFields({});
    try {
      if (service) {
        await adminFetch(`/api/admin/services/${service.id}`, 'PUT', form);
        await router.replace(router.asPath, undefined, { scroll: false });
        setSaved(true);
      } else {
        const { service: created } = await adminFetch<{ service: Service }>('/api/admin/services', 'POST', form);
        router.push(`/admin/services/${created.id}`);
      }
    } catch (err) {
      setError((err as Error).message);
      if (err instanceof AdminApiError) setFields(err.fields);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!service || !window.confirm(`Remove "${service.name}"? Services with bookings are archived instead of deleted.`)) return;
    try {
      const { result } = await adminFetch<{ result: string }>(`/api/admin/services/${service.id}`, 'DELETE');
      if (result === 'deleted') {
        router.push('/admin/services');
      } else {
        setForm((f) => ({ ...f, active: false }));
        router.replace(router.asPath, undefined, { scroll: false });
      }
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const err = (k: string) => fields[k] && <ErrorText>{fields[k]}</ErrorText>;

  return (
    <Form onSubmit={onSubmit} noValidate>
      <Row>
        <Field>
          Name
          <Input value={form.name} onChange={set('name')} required $invalid={!!fields.name} />
          {err('name')}
        </Field>
        <Field>
          URL slug <Hint>/book/{form.slug || '…'}</Hint>
          <Input value={form.slug} onChange={set('slug')} placeholder="auto from name" $invalid={!!fields.slug} />
          {err('slug')}
        </Field>
      </Row>
      <Row $cols={3}>
        <Field>
          Category
          <Select value={form.category} onChange={set('category')}>
            {SERVICE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {GROUP_LABELS[c].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field>
          Booking
          <Select value={form.bookingMode} onChange={set('bookingMode')}>
            {BOOKING_MODES.map((m) => (
              <option key={m} value={m}>
                {MODE_LABELS[m]}
              </option>
            ))}
          </Select>
        </Field>
        <Field>
          Location
          <Select value={form.locationType} onChange={set('locationType')}>
            {LOCATION_TYPES.map((l) => (
              <option key={l} value={l}>
                {LOCATION_LABELS[l]}
              </option>
            ))}
          </Select>
        </Field>
      </Row>
      <Field as="div">
        Image
        <ImageUpload value={form.imageUrl} onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))} />
        {err('imageUrl')}
      </Field>
      <Field>
        Short summary <Hint>Shown on cards</Hint>
        <Textarea value={form.summary} onChange={set('summary')} rows={2} style={{ minHeight: 70 }} />
      </Field>
      <Field>
        Full description
        <Textarea value={form.description} onChange={set('description')} rows={10} style={{ minHeight: 220 }} />
      </Field>
      <Row $cols={3}>
        <Field>
          Price ($)
          <Input value={form.price} onChange={set('price')} inputMode="decimal" placeholder="e.g. 40" $invalid={!!fields.price} />
          {err('price')}
        </Field>
        <Field>
          Price applies
          <Select value={form.priceUnit} onChange={set('priceUnit')}>
            {PRICE_UNITS.map((u) => (
              <option key={u} value={u}>
                {UNIT_LABELS[u]}
              </option>
            ))}
          </Select>
        </Field>
        <Field>
          Price text <Hint>Overrides the price, e.g. &ldquo;Call for pricing&rdquo;</Hint>
          <Input value={form.priceLabel} onChange={set('priceLabel')} />
        </Field>
      </Row>
      <Row $cols={4}>
        <Field>
          Minutes
          <Input value={form.durationMinutes} onChange={set('durationMinutes')} inputMode="numeric" $invalid={!!fields.durationMinutes} />
          {err('durationMinutes')}
        </Field>
        <Field>
          Capacity
          <Input value={form.capacity} onChange={set('capacity')} inputMode="numeric" $invalid={!!fields.capacity} />
          {err('capacity')}
        </Field>
        <Field>
          Max per booking
          <Input value={form.maxPartySize} onChange={set('maxPartySize')} inputMode="numeric" $invalid={!!fields.maxPartySize} />
          {err('maxPartySize')}
        </Field>
        <Field>
          Sort order
          <Input value={form.sortOrder} onChange={set('sortOrder')} inputMode="numeric" />
        </Field>
      </Row>
      <Field as="div">
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 600 }}>
          <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
          Visible and bookable on the site
        </label>
      </Field>
      {error && <Alert $tone="error">{error}</Alert>}
      {saved && <Alert $tone="success">Saved. The public site updates within a minute.</Alert>}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Button type="submit" $variant="primary" disabled={saving}>
          {saving ? 'Saving…' : service ? 'Save changes' : 'Create service'}
        </Button>
        {service && (
          <Button type="button" $variant="danger" onClick={onDelete}>
            {service.active ? 'Delete or archive' : 'Delete'}
          </Button>
        )}
      </div>
    </Form>
  );
}
