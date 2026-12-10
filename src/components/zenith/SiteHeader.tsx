import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { BUSINESS, IMAGES, LINKS } from '@/lib/zenith';
import { Container, PrimaryLink } from './ui';

export const NAV_ITEMS = [
  { id: 'events', label: 'Events' },
  { id: 'experiences', label: 'Experiences' },
  { id: 'groups', label: 'Private Groups' },
  { id: 'about', label: 'About' },
  { id: 'stories', label: 'Stories' },
  { id: 'visit', label: 'Visit' },
];

const Announcement = styled.a`
  display: block;
  padding: 8px 16px;
  padding-top: calc(8px + env(safe-area-inset-top, 0px));
  text-align: center;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #120310;
  background: linear-gradient(90deg, ${({ theme }) => theme.magentaDeep}, ${({ theme }) => theme.magenta}, ${({ theme }) => theme.magentaDeep});
`;

const Bar = styled.header<{ $scrolled: boolean }>`
  position: sticky;
  top: 0;
  z-index: 50;
  background: ${({ $scrolled }) => ($scrolled ? 'rgba(14, 11, 16, 0.88)' : 'rgba(14, 11, 16, 0.6)')};
  backdrop-filter: blur(14px) saturate(140%);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  border-bottom: 1px solid ${({ $scrolled }) => ($scrolled ? 'rgba(255, 61, 226, 0.18)' : 'transparent')};
  transition: background 0.25s ease, border-color 0.25s ease;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 68px;
`;

const Brand = styled.a`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
`;

const Logo = styled.img`
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center 35%;
  border: 2px solid ${({ theme }) => theme.sunGold};
  box-shadow: 0 0 18px rgba(246, 183, 60, 0.35);
  flex-shrink: 0;
`;

const Wordmark = styled.span`
  display: flex;
  flex-direction: column;
  line-height: 1;
  min-width: 0;

  strong {
    font-family: ${({ theme }) => theme.fontDisplay};
    font-weight: 400;
    font-size: 1.35rem;
    color: ${({ theme }) => theme.magenta};
    letter-spacing: 0.02em;
  }

  small {
    margin-top: 4px;
    font-size: 0.62rem;
    font-weight: 700;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textMuted};
    white-space: nowrap;
  }
`;

const DesktopNav = styled.nav`
  display: none;
  gap: 4px;

  @media (min-width: 980px) {
    display: flex;
  }

  a {
    padding: 8px 14px;
    border-radius: 999px;
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
    transition: color 0.15s ease, background 0.15s ease;

    &:hover {
      color: ${({ theme }) => theme.text};
      background: rgba(255, 255, 255, 0.06);
    }
  }
`;

const BookButton = styled(PrimaryLink)`
  min-height: 42px;
  padding: 0 18px;
  font-size: 0.75rem;
`;

const ChipNav = styled.nav`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 0 20px 12px;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: 980px) {
    display: none;
  }

  a {
    flex-shrink: 0;
    padding: 7px 14px;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
    color: ${({ theme }) => theme.textSecondary};
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.08);

    &:active {
      background: ${({ theme }) => theme.accentMuted};
      color: ${({ theme }) => theme.magentaSoft};
    }
  }
`;

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <Announcement href="/#events">{BUSINESS.tagline}</Announcement>
      <Bar $scrolled={scrolled}>
        <Container>
          <Row>
            <Brand href="/#top" aria-label={`${BUSINESS.name} home`}>
              <Logo src={IMAGES.logo} alt="Zenith sun logo" width={44} height={44} />
              <Wordmark>
                <strong>Zenith</strong>
                <small>Wellness Studio · Detroit</small>
              </Wordmark>
            </Brand>
            <DesktopNav aria-label="Primary">
              {NAV_ITEMS.map((item) => (
                <a key={item.id} href={`/#${item.id}`}>
                  {item.label}
                </a>
              ))}
            </DesktopNav>
            <BookButton href={LINKS.bookAll}>Book</BookButton>
          </Row>
        </Container>
        <ChipNav aria-label="Sections">
          {NAV_ITEMS.map((item) => (
            <a key={item.id} href={`/#${item.id}`}>
              {item.label}
            </a>
          ))}
        </ChipNav>
      </Bar>
    </>
  );
}
