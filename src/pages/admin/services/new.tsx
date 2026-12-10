import React from 'react';
import Link from 'next/link';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { ServiceForm } from '@/components/admin/ServiceForm';
import { Button, Card, PageTitle, TitleRow } from '@/components/admin/ui';
import { adminPage, withAdmin, type AdminPageProps } from '@/lib/adminPage';

export const getServerSideProps = withAdmin<Record<string, never>>(async () => ({ props: {} }));

function NewServicePage({ adminName }: AdminPageProps) {
  return (
    <AdminLayout title="New service" adminName={adminName}>
      <TitleRow>
        <PageTitle>New service</PageTitle>
        <Button as={Link} href="/admin/services" $small>
          ← Services
        </Button>
      </TitleRow>
      <Card>
        <ServiceForm />
      </Card>
    </AdminLayout>
  );
}

export default adminPage<Record<string, never>>(NewServicePage);
