import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { GROUP_LABELS, type Service, type ServiceGroup } from '@/lib/services';
import { LINKS } from '@/lib/zenith';
import { ServiceCard } from './ServiceCard';
import { Container, DisplayTitle, Eyebrow, GhostLink, Lede, Section, SectionHead } from './ui';

const TABS: ServiceGroup[] = ['weekly', 'couples', 'private', 'passes'];

const Tabs = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  margin: 0 -20px 12px;
  padding: 4px 20px 8px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: 768px) {
    margin: 0 0 12px;
    padding: 4px 0 8px;
    flex-wrap: wrap;
  }
`;

const Tab = styled.button<{ $active: boolean }>`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 18px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  color: ${({ $active, theme }) => ($active ? '#120310' : theme.textSecondary)};
  background: ${({ $active, theme }) => ($active ? theme.magenta : 'rgba(255,255,255,0.05)')};
  border: 1px solid ${({ $active }) => ($active ? 'transparent' : 'rgba(255,255,255,0.1)')};
  transition: background 0.2s ease, color 0.2s ease;

  small {
    font-size: 0.72rem;
    opacity: 0.75;
  }
`;

const Blurb = styled.p`
  color: ${({ theme }) => theme.textMuted};
  font-size: 0.92rem;
  margin-bottom: 24px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;

  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (min-width: 1000px) {
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }
`;

const More = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 36px;
`;

interface Props {
  services: Service[];
  onOpen: (service: Service) => void;
}

export function ExperiencesSection({ services, onOpen }: Props) {
  const [tab, setTab] = useState<ServiceGroup>('weekly');
  const byGroup = useMemo(() => {
    const map = {} as Record<ServiceGroup, Service[]>;
    for (const g of TABS) map[g] = services.filter((s) => s.group === g);
    return map;
  }, [services]);

  return (
    <Section id="experiences">
      <Container>
        <SectionHead>
          <Eyebrow>Book your experience</Eyebrow>
          <DisplayTitle>Immersive Wellness Experiences</DisplayTitle>
          <Lede>
            Restorative sound baths, qigong, tea rituals, couples experiences and private healing — every session
            curated inside a candlelit, sensory-rich sanctuary.
          </Lede>
        </SectionHead>

        <Tabs role="tablist" aria-label="Experience types">
          {TABS.filter((g) => byGroup[g].length > 0).map((g) => (
            <Tab key={g} role="tab" aria-selected={tab === g} $active={tab === g} onClick={() => setTab(g)}>
              {GROUP_LABELS[g].label}
              <small>{byGroup[g].length}</small>
            </Tab>
          ))}
        </Tabs>
        <Blurb>{GROUP_LABELS[tab].blurb}</Blurb>

        <Grid role="tabpanel">
          {byGroup[tab].map((service) => (
            <ServiceCard key={service.id} service={service} onOpen={onOpen} />
          ))}
        </Grid>

        <More>
          <GhostLink href={LINKS.inquire}>Planning a private event? Send an inquiry</GhostLink>
        </More>
      </Container>
    </Section>
  );
}
