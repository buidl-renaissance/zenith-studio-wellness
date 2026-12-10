import React from 'react';
import type { GetServerSideProps, GetServerSidePropsContext, GetServerSidePropsResult } from 'next';
import type { User } from '@/db/user';
import { AdminDenied } from '@/components/admin/AdminLayout';

export type AdminDeniedReason = 'not_admin' | 'needs_pin';
export interface AdminPageProps {
  adminName: string;
}
type Denied = { denied: AdminDeniedReason };

/** Converts Dates to ISO strings so rows can be passed as page props. */
export type Serialized<T> = T extends Date
  ? string
  : T extends (infer U)[]
    ? Serialized<U>[]
    : T extends object
      ? { [K in keyof T]: Serialized<T[K]> }
      : T;

export function serialize<T>(value: T): Serialized<T> {
  return JSON.parse(JSON.stringify(value));
}

export function withAdmin<P extends object>(
  handler: (ctx: GetServerSidePropsContext, admin: User) => Promise<GetServerSidePropsResult<P>>,
): GetServerSideProps<(P & AdminPageProps) | Denied> {
  return async (ctx) => {
    const { getSessionUser } = await import('./session');
    ctx.res.setHeader('Cache-Control', 'private, no-store');
    const session = await getSessionUser(ctx.req);
    if (!session) {
      return { redirect: { destination: `/login?redirect=${encodeURIComponent(ctx.resolvedUrl)}`, permanent: false } };
    }
    if (session.user.role !== 'admin') return { props: { denied: 'not_admin' } };
    if (session.method !== 'pin') return { props: { denied: 'needs_pin' } };
    const result = await handler(ctx, session.user);
    if (!('props' in result)) return result;
    const props = await result.props;
    const adminName = session.user.displayName || session.user.username || session.user.phone || 'Admin';
    return { ...result, props: { ...props, adminName } };
  };
}

export function adminPage<P extends object>(Component: React.ComponentType<P & AdminPageProps>) {
  function AdminPage(props: (P & AdminPageProps) | Denied) {
    if ('denied' in props) return <AdminDenied reason={props.denied} />;
    return <Component {...props} />;
  }
  return AdminPage;
}
