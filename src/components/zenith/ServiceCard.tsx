import React from 'react';
import styled from 'styled-components';
import type { Service } from '@/lib/services';
import { ExternalLink } from './ExternalLink';
import { primaryButton } from './ui';

const Card = styled.article`
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  overflow: hidden;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.borderSubtle};
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;

  @media (hover: hover) {
    &:hover {
      transform: translateY(-4px);
      border-color: rgba(255, 61, 226, 0.45);
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 61, 226, 0.15);
    }
  }
`;

const Media = styled.button`
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: radial-gradient(circle at 30% 20%, #3b1640, #120d14);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s ease;
  }

  @media (hover: hover) {
    &:hover img {
      transform: scale(1.04);
    }
  }
`;

const DateBadge = styled.span`
  position: absolute;
  left: 12px;
  top: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  color: #120310;
  background: ${({ theme }) => theme.sunGold};
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
`;

const SpotsBadge = styled.span<{ $full: boolean }>`
  position: absolute;
  right: 12px;
  top: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #fff;
  background: ${({ $full }) => ($full ? 'rgba(20, 14, 22, 0.85)' : 'rgba(232, 98, 42, 0.92)')};
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 18px 20px;
  flex: 1;
`;

const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  font-size: 0.78rem;
  font-weight: 600;
  color: ${({ theme }) => theme.textMuted};

  b {
    color: ${({ theme }) => theme.magentaSoft};
    font-size: 0.95rem;
  }
`;

const Title = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
`;

const Schedule = styled.p`
  font-size: 0.82rem;
  font-weight: 600;
  color: ${({ theme }) => theme.sunGold};
`;

const Summary = styled.p`
  font-size: 0.92rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.textSecondary};
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Actions = styled.div`
  display: flex;
  gap: 10px;
  margin-top: auto;
  padding-top: 6px;
`;

const Book = styled(ExternalLink)`
  ${primaryButton};
  flex: 1;
  min-height: 44px;
  font-size: 0.75rem;
`;

const Details = styled.button`
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  border: 1.5px solid ${({ theme }) => theme.border};
  transition: border-color 0.2s ease, color 0.2s ease;

  &:hover {
    border-color: ${({ theme }) => theme.magenta};
    color: ${({ theme }) => theme.text};
  }
`;

interface Props {
  service: Service;
  onOpen: (service: Service) => void;
}

export function ServiceCard({ service, onOpen }: Props) {
  return (
    <Card>
      <Media type="button" onClick={() => onOpen(service)} aria-label={`More about ${service.name}`}>
        {service.image && <img src={service.image} alt="" loading="lazy" />}
        {service.dateLabel && <DateBadge>{service.dateLabel}</DateBadge>}
        {service.spotsLeft !== null && service.spotsLeft <= 5 && (
          <SpotsBadge $full={service.spotsLeft === 0}>
            {service.spotsLeft === 0 ? 'Sold out' : `${service.spotsLeft} left`}
          </SpotsBadge>
        )}
      </Media>
      <Body>
        <Meta>
          <b>{service.price}</b>
          {service.duration && <span>{service.duration}</span>}
          {service.atYourLocation && <span>At your location</span>}
        </Meta>
        <Title>{service.name}</Title>
        {service.schedule && <Schedule>{service.schedule}</Schedule>}
        {service.summary && <Summary>{service.summary}</Summary>}
        <Actions>
          <Book href={service.bookingUrl}>{service.requestOnly ? 'Request' : 'Book'}</Book>
          <Details type="button" onClick={() => onOpen(service)}>
            Details
          </Details>
        </Actions>
      </Body>
    </Card>
  );
}
