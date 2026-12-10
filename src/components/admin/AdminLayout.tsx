import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { Button } from './ui';

const Shell = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.background};
`;

const Top = styled.header`
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(14, 11, 16, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid ${({ theme }) => theme.borderSubtle};
`;

const TopInner = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Brand = styled(Link)`
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: ${({ theme }) => theme.fontHeading};
  font-weight: 700;
  color: ${({ theme }) => theme.text};

  img {
    width: 34px;
    height: 34px;
    border-radius: 50%;
  }

  span small {
    display: block;
    font-family: ${({ theme }) => theme.fontBody};
    font-size: 0.66rem;
    font-weight: 800;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.sunGold};
  }
`;

const Spacer = styled.div`
  flex: 1;
`;

const Who = styled.span`
  display: none;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textMuted};

  @media (min-width: 700px) {
    display: inline;
  }
`;

const Nav = styled.nav`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px 8px;
  display: flex;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const NavLink = styled(Link)<{ $active: boolean }>`
  flex-shrink: 0;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  color: ${({ $active, theme }) => ($active ? '#120310' : theme.textSecondary)};
  background: ${({ $active, theme }) => ($active ? theme.magenta : 'transparent')};
`;

const Main = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 16px 80px;
`;

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/bookings', label: 'Bookings' },
  { href: '/admin/inquiries', label: 'Inquiries' },
  { href: '/admin/services', label: 'Services & schedules' },
];

async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
  localStorage.removeItem('renaissance_app_user');
  window.location.href = '/';
}

interface Props {
  title: string;
  adminName?: string;
  children: React.ReactNode;
}

export function AdminLayout({ title, adminName, children }: Props) {
  const { pathname } = useRouter();
  return (
    <Shell>
      <Head>
        <title>{`${title} · Zenith Admin`}</title>
        <meta name="robots" content="noindex" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Top>
        <TopInner>
          <Brand href="/admin">
            <img src="/zenith-logo.jpg" alt="" />
            <span>
              Zenith
              <small>Studio admin</small>
            </span>
          </Brand>
          <Spacer />
          {adminName && <Who>{adminName}</Who>}
          <Button as={Link} href="/" $small>
            View site
          </Button>
          <Button type="button" $small onClick={logout}>
            Sign out
          </Button>
        </TopInner>
        <Nav aria-label="Admin">
          {NAV.map((n) => (
            <NavLink
              key={n.href}
              href={n.href}
              $active={n.href === '/admin' ? pathname === '/admin' : pathname.startsWith(n.href)}
            >
              {n.label}
            </NavLink>
          ))}
        </Nav>
      </Top>
      <Main>{children}</Main>
    </Shell>
  );
}

const DeniedCard = styled.div`
  max-width: 440px;
  margin: 15vh auto 0;
  padding: 28px;
  border-radius: 20px;
  text-align: center;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};

  h1 {
    font-family: ${({ theme }) => theme.fontHeading};
    font-size: 1.5rem;
    margin-bottom: 8px;
  }

  p {
    color: ${({ theme }) => theme.textSecondary};
    margin-bottom: 18px;
  }

  div {
    display: flex;
    gap: 10px;
    justify-content: center;
  }
`;

export function AdminDenied({ reason }: { reason: 'not_admin' | 'needs_pin' }) {
  const { asPath } = useRouter();
  return (
    <Shell>
      <Head>
        <title>Admin · Zenith</title>
        <meta name="robots" content="noindex" />
      </Head>
      <DeniedCard>
        <h1>{reason === 'needs_pin' ? 'Sign in with your PIN' : 'Admins only'}</h1>
        <p>
          {reason === 'needs_pin'
            ? 'For security, the studio admin requires signing in with your phone number and PIN.'
            : "Your account doesn't have admin access. Ask the studio owner to grant it."}
        </p>
        <div>
          <Button
            type="button"
            $variant="primary"
            onClick={async () => {
              await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
              localStorage.removeItem('renaissance_app_user');
              window.location.href = `/login?redirect=${encodeURIComponent(asPath)}`;
            }}
          >
            Sign in as admin
          </Button>
          <Button as={Link} href="/">
            Back to site
          </Button>
        </div>
      </DeniedCard>
    </Shell>
  );
}
