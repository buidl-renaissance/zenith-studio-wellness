import React, { useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import type { Service } from '@/lib/services';
import { ExternalLink } from './ExternalLink';
import { primaryButton } from './ui';

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideUp = keyframes`
  from { transform: translateY(40px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(6, 4, 8, 0.78);
  backdrop-filter: blur(6px);
  animation: ${fadeIn} 0.2s ease;

  @media (min-width: 760px) {
    align-items: center;
    padding: 32px;
  }
`;

const Panel = styled.div`
  position: relative;
  width: 100%;
  max-width: 640px;
  max-height: 92dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 24px 24px 0 0;
  background: ${({ theme }) => theme.surface};
  border: 1px solid rgba(255, 61, 226, 0.25);
  box-shadow: 0 -20px 60px rgba(0, 0, 0, 0.6);
  animation: ${slideUp} 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);

  @media (min-width: 760px) {
    border-radius: 24px;
  }
`;

const Scroll = styled.div`
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
`;

const Hero = styled.div`
  position: relative;
  aspect-ratio: 16 / 10;
  background: #1a1019;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, ${({ theme }) => theme.surface} 0%, transparent 55%);
  }
`;

const Close = styled.button`
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-size: 1.4rem;
  line-height: 1;
  color: #fff;
  background: rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const Content = styled.div`
  padding: 4px 22px 24px;
`;

const Title = styled.h3`
  font-family: ${({ theme }) => theme.fontHeading};
  font-size: 1.6rem;
  color: ${({ theme }) => theme.text};
`;

const Facts = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0 18px;

  span {
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
    background: rgba(255, 255, 255, 0.06);
    color: ${({ theme }) => theme.textSecondary};
  }

  span:first-child {
    background: ${({ theme }) => theme.accentMuted};
    color: ${({ theme }) => theme.magentaSoft};
  }
`;

const Description = styled.div`
  white-space: pre-line;
  font-size: 0.95rem;
  line-height: 1.7;
  color: ${({ theme }) => theme.textSecondary};
`;

const Footer = styled.div`
  display: flex;
  gap: 12px;
  padding: 14px 22px;
  padding-bottom: calc(14px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid ${({ theme }) => theme.borderSubtle};
  background: ${({ theme }) => theme.surface};
`;

const Book = styled(ExternalLink)`
  ${primaryButton};
  flex: 1;
`;

interface Props {
  service: Service | null;
  onClose: () => void;
}

export function ServiceSheet({ service, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!service) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [service, onClose]);

  if (!service) return null;

  return (
    <Backdrop onClick={onClose}>
      <Panel role="dialog" aria-modal="true" aria-label={service.name} onClick={(e) => e.stopPropagation()}>
        <Close ref={closeRef} type="button" onClick={onClose} aria-label="Close">
          ×
        </Close>
        <Scroll>
          <Hero>{service.image && <img src={service.image} alt="" />}</Hero>
          <Content>
            <Title>{service.name}</Title>
            <Facts>
              <span>{service.price}</span>
              {service.dateLabel && <span>{service.dateLabel}</span>}
              {service.duration && <span>{service.duration}</span>}
              {service.schedule && <span>{service.schedule}</span>}
              {service.atYourLocation && <span>We come to you</span>}
            </Facts>
            <Description>{service.description}</Description>
          </Content>
        </Scroll>
        <Footer>
          <Book href={service.bookingUrl}>{service.requestOnly ? 'Request this experience' : 'Book this experience'}</Book>
        </Footer>
      </Panel>
    </Backdrop>
  );
}
