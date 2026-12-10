import React, { useState } from 'react';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { adminFetch } from '@/components/admin/api';
import { INQUIRY_STATUS_LABELS } from '@/components/admin/labels';
import { Badge, Button, Card, Empty, MiniSelect, PageTitle, TitleRow, Toolbar } from '@/components/admin/ui';
import { INQUIRY_STATUSES, type Inquiry, type InquiryStatus } from '@/db/schema';
import { adminPage, serialize, withAdmin, type AdminPageProps, type Serialized } from '@/lib/adminPage';
import { formatStudioDateTime } from '@/lib/time';

type Row = Serialized<Inquiry> & { typeLabel: string };

interface Props {
  rows: Row[];
  status: string;
  focus: string | null;
}

export const getServerSideProps = withAdmin<Props>(async ({ query }) => {
  const { listInquiries } = await import('@/db/inquiries');
  const { inquiryLabel } = await import('@/lib/email');
  const status = typeof query.status === 'string' ? query.status : 'open';
  const all = await listInquiries(INQUIRY_STATUSES.includes(status as InquiryStatus) ? (status as InquiryStatus) : undefined);
  const rows = status === 'open' ? all.filter((i) => i.status === 'new' || i.status === 'contacted') : all;
  return {
    props: {
      rows: serialize(rows).map((r) => ({ ...r, typeLabel: inquiryLabel(r.type) })),
      status,
      focus: typeof query.focus === 'string' ? query.focus : null,
    },
  };
});

const List = styled.div`
  display: grid;
  gap: 12px;
`;

const Item = styled.article<{ $focus: boolean }>`
  display: grid;
  gap: 8px;
  padding: 16px;
  border-radius: 14px;
  background: ${({ $focus }) => ($focus ? 'rgba(255,61,226,0.08)' : 'rgba(255,255,255,0.03)')};
  border: 1px solid ${({ theme, $focus }) => ($focus ? theme.magenta : theme.borderSubtle)};

  header {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
  }

  h3 {
    font-size: 1rem;
  }

  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 4px 12px;
    font-size: 0.88rem;
  }

  dt {
    color: ${({ theme }) => theme.textMuted};
  }

  textarea {
    width: 100%;
    min-height: 60px;
    padding: 8px 10px;
    border-radius: 10px;
    font: inherit;
    font-size: 0.85rem;
    color: ${({ theme }) => theme.text};
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid ${({ theme }) => theme.border};
  }
`;

function InquiryItem({ row, focused }: { row: Row; focused: boolean }) {
  const router = useRouter();
  const [notes, setNotes] = useState(row.adminNotes ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function patch(body: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    try {
      await adminFetch(`/api/admin/inquiries/${row.id}`, 'PATCH', body);
      await router.replace(router.asPath, undefined, { scroll: false });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const facts: [string, React.ReactNode][] = [
    ['Package', row.packageName],
    ['Email', <a key="e" href={`mailto:${row.email}`}>{row.email}</a>],
    ['Phone', row.phone ? <a key="p" href={`tel:${row.phone}`}>{row.phone}</a> : null],
    ['Preferred date', row.preferredDate],
    ['Guests', row.guestCount],
    ['Theme', row.theme],
    ['Message', row.message ? <span style={{ whiteSpace: 'pre-line' }}>{row.message}</span> : null],
  ];

  return (
    <Item $focus={focused}>
      <header>
        <div>
          <h3>
            {row.name} · {row.typeLabel}
          </h3>
          <small>{formatStudioDateTime(row.createdAt)}</small>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Badge $tone={INQUIRY_STATUS_LABELS[row.status].tone}>{INQUIRY_STATUS_LABELS[row.status].label}</Badge>
          <MiniSelect aria-label="Inquiry status" value={row.status} disabled={saving} onChange={(e) => patch({ status: e.target.value })}>
            {INQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {INQUIRY_STATUS_LABELS[s].label}
              </option>
            ))}
          </MiniSelect>
        </div>
      </header>
      <dl>
        {facts
          .filter(([, v]) => v !== null && v !== undefined && v !== '')
          .map(([k, v]) => (
            <React.Fragment key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </React.Fragment>
          ))}
      </dl>
      <textarea aria-label="Studio notes" placeholder="Studio notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div>
        <Button type="button" $small disabled={saving || notes === (row.adminNotes ?? '')} onClick={() => patch({ adminNotes: notes })}>
          Save notes
        </Button>
      </div>
      {error && <small style={{ color: '#ef4444' }}>{error}</small>}
    </Item>
  );
}

function InquiriesPage({ adminName, rows, status, focus }: Props & AdminPageProps) {
  const router = useRouter();
  return (
    <AdminLayout title="Inquiries" adminName={adminName}>
      <TitleRow>
        <PageTitle>Private booking inquiries</PageTitle>
      </TitleRow>
      <Card>
        <Toolbar>
          <MiniSelect
            aria-label="Filter"
            value={status}
            onChange={(e) => router.push({ pathname: '/admin/inquiries', query: { status: e.target.value } })}
          >
            <option value="open">Open (new + contacted)</option>
            <option value="all">All</option>
            {INQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {INQUIRY_STATUS_LABELS[s].label}
              </option>
            ))}
          </MiniSelect>
        </Toolbar>
        {rows.length === 0 ? (
          <Empty>No inquiries here.</Empty>
        ) : (
          <List>
            {rows.map((r) => (
              <InquiryItem key={r.id} row={r} focused={r.id === focus} />
            ))}
          </List>
        )}
      </Card>
    </AdminLayout>
  );
}

export default adminPage<Props>(InquiriesPage);
