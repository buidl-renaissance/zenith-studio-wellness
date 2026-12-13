import React, { useCallback, useState, useSyncExternalStore } from 'react';
import type { GetStaticProps } from 'next';
import Head from 'next/head';
import styled from 'styled-components';
import type { Service } from '@/lib/services';
import { STUDIO_TIME_ZONE } from '@/lib/time';
import {
  BUSINESS,
  FEATURE_VIDEO,
  GROUP_PACKAGES,
  GROUP_THEMES,
  HOURS,
  IMAGES,
  LINKS,
  NEUROARTS,
  SOCIALS,
  TEA_DOJO,
  TESTIMONIALS,
} from '@/lib/zenith';
import { SiteHeader } from '@/components/zenith/SiteHeader';
import { ExperiencesSection } from '@/components/zenith/ExperiencesSection';
import { ServiceCard } from '@/components/zenith/ServiceCard';
import { ServiceSheet } from '@/components/zenith/ServiceSheet';
import { ExternalLink } from '@/components/zenith/ExternalLink';
import { InquirySection, type InquiryPreset } from '@/components/zenith/InquirySection';
import { BlockMembers } from '@/components/zenith/BlockMembers';
import {
  Container,
  DisplayTitle,
  Eyebrow,
  GhostLink,
  Lede,
  Pill,
  PrimaryLink,
  Section,
  SectionHead,
  fadeUp,
} from '@/components/zenith/ui';

interface Props {
  services: Service[];
  events: Service[];
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  try {
    const { loadCatalog } = await import('@/lib/loadCatalog');
    const { services, events } = await loadCatalog();
    return { props: { services, events }, revalidate: 60 };
  } catch (err) {
    console.error('[home] catalog unavailable', err);
    return { props: { services: [], events: [] }, revalidate: 30 };
  }
};

/* ---------- Hero ---------- */

const Hero = styled.section`
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: 56px 0 72px;

  @media (min-width: 900px) {
    padding: 96px 0 112px;
  }
`;

const HeroBg = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 30%;
    opacity: 0.55;
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse at 80% 20%, rgba(255, 61, 226, 0.35), transparent 55%),
      radial-gradient(ellipse at 10% 90%, rgba(107, 63, 214, 0.35), transparent 50%),
      linear-gradient(180deg, rgba(14, 11, 16, 0.35) 0%, rgba(14, 11, 16, 0.75) 60%, #0e0b10 100%);
  }
`;

const HeroGrid = styled.div`
  display: grid;
  gap: 40px;
  align-items: center;

  @media (min-width: 900px) {
    grid-template-columns: 1.25fr 0.75fr;
    gap: 56px;
  }
`;

const HeroCopy = styled.div`
  animation: ${fadeUp} 0.8s ease-out both;
`;

const HeroTitle = styled.h1`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-weight: 400;
  font-size: clamp(2.6rem, 9vw, 4.75rem);
  line-height: 1.02;
  color: ${({ theme }) => theme.text};
  text-shadow: 0 4px 40px rgba(0, 0, 0, 0.6);

  em {
    font-style: normal;
    color: ${({ theme }) => theme.magenta};
  }
`;

const HeroLede = styled(Lede)`
  color: ${({ theme }) => theme.text};
  opacity: 0.88;
  font-size: 1.12rem;
`;

const HeroActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
`;

const HeroFacts = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 24px;
`;

const SunWrap = styled.div`
  display: flex;
  justify-content: center;
  animation: ${fadeUp} 1s ease-out 0.15s both;

  @media (max-width: 899px) {
    order: -1;
    justify-content: flex-start;
  }
`;

const Sun = styled.img`
  width: 112px;
  height: 112px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid ${({ theme }) => theme.sunGold};
  box-shadow: 0 0 0 8px rgba(246, 183, 60, 0.08), 0 0 60px rgba(232, 98, 42, 0.45);

  @media (min-width: 900px) {
    width: min(100%, 380px);
    height: auto;
    aspect-ratio: 1;
    border-width: 4px;
    box-shadow: 0 0 0 14px rgba(246, 183, 60, 0.07), 0 0 120px rgba(232, 98, 42, 0.45);
  }
`;

/* ---------- Upcoming events ---------- */

const Rail = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 82%;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  margin: 0 -20px;
  padding: 4px 20px 16px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  & > * {
    scroll-snap-align: start;
  }

  @media (min-width: 640px) {
    grid-auto-columns: 46%;
  }

  @media (min-width: 1000px) {
    grid-auto-flow: row;
    grid-template-columns: repeat(3, 1fr);
    margin: 0;
    padding: 4px 0 0;
    gap: 24px;
  }
`;

const EmptyNote = styled.p`
  color: ${({ theme }) => theme.textSecondary};
`;

/* ---------- Welcome / NeuroArts ---------- */

const WelcomeGrid = styled.div`
  display: grid;
  gap: 40px;

  @media (min-width: 960px) {
    grid-template-columns: 1fr 1fr;
    gap: 64px;
    align-items: start;
  }
`;

const Prose = styled.div`
  p {
    color: ${({ theme }) => theme.textSecondary};
    line-height: 1.75;
    margin-top: 16px;
  }

  blockquote {
    margin-top: 24px;
    padding-left: 18px;
    border-left: 3px solid ${({ theme }) => theme.magenta};
    font-family: ${({ theme }) => theme.fontHeading};
    font-style: italic;
    font-size: 1.25rem;
    color: ${({ theme }) => theme.text};
  }
`;

const Modalities = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;

  @media (min-width: 560px) {
    grid-template-columns: 1fr 1fr;
  }

  li {
    padding: 18px;
    border-radius: 16px;
    background: ${({ theme }) => theme.surface};
    border: 1px solid ${({ theme }) => theme.borderSubtle};
  }

  span {
    font-size: 1.5rem;
  }

  h3 {
    margin: 8px 0 4px;
    font-size: 1.05rem;
  }

  p {
    font-size: 0.88rem;
    line-height: 1.55;
    color: ${({ theme }) => theme.textMuted};
  }
`;

const Gallery = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 48px;

  @media (min-width: 800px) {
    grid-template-columns: repeat(6, 1fr);
    gap: 14px;
  }

  img {
    width: 100%;
    aspect-ratio: 3 / 4;
    object-fit: cover;
    border-radius: 14px;
  }
`;

/* ---------- Groups ---------- */

const Packages = styled.div`
  display: grid;
  gap: 18px;

  @media (min-width: 900px) {
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }
`;

const Package = styled.article<{ $featured?: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 26px 22px;
  border-radius: 22px;
  background: ${({ $featured, theme }) =>
    $featured ? `linear-gradient(160deg, rgba(255,61,226,0.16), ${theme.surface} 55%)` : theme.surface};
  border: 1px solid ${({ $featured }) => ($featured ? 'rgba(255, 61, 226, 0.5)' : 'rgba(255,255,255,0.08)')};

  h3 {
    font-size: 1.35rem;
    margin-top: 4px;
  }

  ul {
    list-style: none;
    margin: 16px 0;
    display: grid;
    gap: 8px;
  }

  li {
    position: relative;
    padding-left: 22px;
    font-size: 0.92rem;
    color: ${({ theme }) => theme.textSecondary};

    &::before {
      content: '✦';
      position: absolute;
      left: 0;
      color: ${({ theme }) => theme.magenta};
    }
  }
`;

const Tier = styled.span`
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.sunGold};
`;

const Prices = styled.div`
  display: grid;
  gap: 4px;
  margin-top: 12px;
  font-weight: 700;
  color: ${({ theme }) => theme.magentaSoft};
`;

const Note = styled.p`
  margin-top: auto;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.textMuted};
`;

const PackageCta = styled(GhostLink)`
  margin-top: 16px;
  min-height: 44px;
  font-size: 0.72rem;
`;

const Themes = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 28px;
`;

const DojoCard = styled.div`
  display: grid;
  gap: 24px;
  margin-top: 40px;
  padding: 28px 22px;
  border-radius: 24px;
  background:
    radial-gradient(ellipse at 100% 0%, rgba(107, 63, 214, 0.35), transparent 60%),
    ${({ theme }) => theme.surface};
  border: 1px solid rgba(255, 255, 255, 0.08);

  @media (min-width: 900px) {
    grid-template-columns: 1fr 1.1fr;
    padding: 36px;
    align-items: center;
  }

  h3 {
    font-family: ${({ theme }) => theme.fontDisplay};
    font-weight: 400;
    font-size: clamp(1.6rem, 4vw, 2.2rem);
    color: ${({ theme }) => theme.text};
  }
`;

const DojoTiers = styled.div`
  display: grid;
  gap: 12px;

  @media (min-width: 560px) {
    grid-template-columns: 1fr 1fr;
  }

  & > div {
    display: flex;
    flex-direction: column;
    padding: 18px;
    border-radius: 16px;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.07);
  }

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fontDisplay};
    font-weight: 400;
    font-size: 2rem;
    color: ${({ theme }) => theme.magenta};
  }

  b {
    display: block;
    margin: 2px 0 6px;
  }

  p {
    font-size: 0.88rem;
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const CtaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
`;

const Extras = styled.div`
  display: grid;
  gap: 18px;
  margin-top: 48px;

  @media (min-width: 760px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Extra = styled(ExternalLink)`
  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: 240px;
  padding: 22px;
  border-radius: 22px;
  overflow: hidden;
  isolation: isolate;

  img {
    position: absolute;
    inset: 0;
    z-index: -2;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s ease;
  }

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: linear-gradient(to top, rgba(10, 6, 12, 0.95) 10%, rgba(10, 6, 12, 0.2) 70%);
  }

  @media (hover: hover) {
    &:hover img {
      transform: scale(1.05);
    }
  }

  h3 {
    font-size: 1.35rem;
  }

  p {
    margin-top: 6px;
    font-size: 0.9rem;
    color: ${({ theme }) => theme.textSecondary};
  }

  span {
    display: inline-block;
    margin-top: 12px;
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.magenta};
  }
`;

/* ---------- About ---------- */

const HostGrid = styled.div`
  display: grid;
  gap: 36px;
  align-items: center;

  @media (min-width: 900px) {
    grid-template-columns: 0.95fr 1.05fr;
    gap: 64px;
  }
`;

const HostPhoto = styled.div`
  position: relative;

  img {
    width: 100%;
    aspect-ratio: 4 / 5;
    object-fit: cover;
    object-position: 45% center;
    border-radius: 28px;
  }

  &::before {
    content: '';
    position: absolute;
    inset: -10px 10px 10px -10px;
    border-radius: 32px;
    border: 2px solid rgba(255, 61, 226, 0.4);
    z-index: -1;
  }
`;

const ScienceCard = styled.div`
  margin-top: 28px;
  padding: 22px;
  border-radius: 18px;
  background: rgba(255, 61, 226, 0.07);
  border: 1px solid rgba(255, 61, 226, 0.22);

  h3 {
    font-size: 1.15rem;
    color: ${({ theme }) => theme.magentaSoft};
  }

  p {
    margin-top: 8px;
    font-size: 0.93rem;
    line-height: 1.7;
    color: ${({ theme }) => theme.textSecondary};
  }
`;

/* ---------- Stories ---------- */

const VideoGrid = styled.div`
  display: grid;
  gap: 18px;

  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (min-width: 1000px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const VideoCard = styled.figure`
  border-radius: 18px;
  overflow: hidden;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.borderSubtle};

  figcaption {
    padding: 14px 16px 18px;
  }

  h3 {
    font-size: 1.02rem;
  }

  p {
    margin-top: 4px;
    font-size: 0.86rem;
    color: ${({ theme }) => theme.textMuted};
  }
`;

const VideoFrame = styled.div`
  position: relative;
  aspect-ratio: 16 / 9;
  background: #000;

  iframe,
  button,
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }

  img {
    object-fit: cover;
    opacity: 0.85;
  }

  button::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 64px;
    height: 64px;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background:
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8 5v14l11-7z' fill='%23120310'/%3E%3C/svg%3E")
        center / 30px no-repeat,
      ${({ theme }) => theme.magenta};
    box-shadow: 0 8px 30px rgba(255, 61, 226, 0.55);
  }
`;

const FeatureVideo = styled.div`
  margin-bottom: 28px;
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid rgba(255, 61, 226, 0.3);
`;

function LiteYouTube({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <VideoFrame>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play: ${title}`}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
        </button>
      )}
    </VideoFrame>
  );
}

/* ---------- Visit ---------- */

const VisitGrid = styled.div`
  display: grid;
  gap: 24px;

  @media (min-width: 900px) {
    grid-template-columns: 1fr 1fr;
    gap: 32px;
  }
`;

const InfoCard = styled.div`
  padding: 24px;
  border-radius: 22px;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.borderSubtle};

  h3 {
    font-size: 1.15rem;
    margin-bottom: 12px;
    color: ${({ theme }) => theme.magentaSoft};
  }

  address {
    font-style: normal;
    line-height: 1.7;
    color: ${({ theme }) => theme.textSecondary};

    strong {
      color: ${({ theme }) => theme.text};
    }
  }
`;

const ContactList = styled.div`
  display: grid;
  gap: 10px;
  margin-top: 20px;

  a {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 0 14px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
    font-weight: 600;
    word-break: break-all;

    &:hover {
      background: ${({ theme }) => theme.accentMuted};
    }
  }
`;

const HoursTable = styled.dl`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 2px 0;

  dt,
  dd {
    padding: 9px 12px;
    font-size: 0.95rem;
  }

  dt {
    font-weight: 700;
    border-radius: 10px 0 0 10px;
  }

  dd {
    text-align: right;
    color: ${({ theme }) => theme.textSecondary};
    border-radius: 0 10px 10px 0;
  }

  .today {
    background: ${({ theme }) => theme.accentMuted};
    color: ${({ theme }) => theme.magentaSoft};
  }
`;

const MapFrame = styled.iframe`
  width: 100%;
  height: 300px;
  margin-top: 24px;
  border: 0;
  border-radius: 22px;
  filter: invert(0.9) hue-rotate(180deg) saturate(0.7);
`;

/* ---------- Footer & mobile bar ---------- */

const Footer = styled.footer`
  padding: 48px 0 calc(110px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid ${({ theme }) => theme.borderSubtle};
  text-align: center;

  @media (min-width: 760px) {
    padding-bottom: 48px;
  }

  img {
    width: 72px;
    height: 72px;
    margin: 0 auto 14px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid ${({ theme }) => theme.sunGold};
  }

  p {
    font-size: 0.85rem;
    color: ${({ theme }) => theme.textMuted};
  }
`;

const Socials = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0 20px;

  a {
    padding: 8px 16px;
    border-radius: 999px;
    font-size: 0.82rem;
    font-weight: 600;
    background: rgba(255, 255, 255, 0.06);

    &:hover {
      background: ${({ theme }) => theme.accentMuted};
      color: ${({ theme }) => theme.magentaSoft};
    }
  }
`;

const MobileBar = styled.div`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 60;
  display: flex;
  gap: 10px;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px));
  background: rgba(14, 11, 16, 0.92);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-top: 1px solid rgba(255, 61, 226, 0.2);

  @media (min-width: 760px) {
    display: none;
  }

  & > a:first-child {
    flex: 1;
  }
`;

const CallButton = styled(GhostLink)`
  padding: 0 18px;
`;

const noopSubscribe = () => () => {};
const studioWeekday = () =>
  new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: STUDIO_TIME_ZONE }).format(new Date());

export default function Home({ services, events }: Props) {
  const [active, setActive] = useState<Service | null>(null);
  const [inquiry, setInquiry] = useState<InquiryPreset | null>(null);
  const today = useSyncExternalStore(noopSubscribe, studioWeekday, () => null);
  const close = useCallback(() => setActive(null), []);

  const description =
    "Zenith Wellness Studio — Michigan's first fully immersive sound bath & rest therapy spa, inside the Russell Industrial Center in Detroit. Book sound baths, qigong, couples experiences and private healing.";

  return (
    <>
      <Head>
        <title>Zenith Wellness Studio · Immersive Sound Baths in Detroit</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="description" content={description} />
        <meta property="og:title" content="Zenith Wellness Studio · Immersive Sound Baths in Detroit" />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={IMAGES.hero} />
        <meta property="og:type" content="website" />
      </Head>

      <SiteHeader />

      <main id="top">
        <Hero>
          <HeroBg>
            <img src={IMAGES.hero} alt="" fetchPriority="high" />
          </HeroBg>
          <Container>
            <HeroGrid>
              <HeroCopy>
                <Eyebrow>
                  {BUSINESS.venue} · {BUSINESS.street}, {BUSINESS.suite}
                </Eyebrow>
                <HeroTitle>
                  Immersive sound baths &amp; <em>rest therapy</em> in Detroit
                </HeroTitle>
                <HeroLede>
                  {BUSINESS.heroLine} Sound, color, scent and visual art meet neuroscience in Michigan&apos;s first
                  fully immersive wellness spa.
                </HeroLede>
                <HeroActions>
                  <PrimaryLink href={LINKS.bookAll}>Book an experience</PrimaryLink>
                  <GhostLink href={BUSINESS.phoneHref}>Call {BUSINESS.phoneDisplay}</GhostLink>
                </HeroActions>
                <HeroFacts>
                  <Pill>🔔 Sound baths from $40</Pill>
                  <Pill>🌿 Qigong drop-in $25</Pill>
                  <Pill>💜 30-day unlimited $99</Pill>
                </HeroFacts>
              </HeroCopy>
              <SunWrap>
                <Sun src={IMAGES.logo} alt="Zenith Wellness Studio sun and elephant logo" />
              </SunWrap>
            </HeroGrid>
          </Container>
        </Hero>

        <Section id="events" $alt>
          <Container>
            <SectionHead>
              <Eyebrow>Coming up</Eyebrow>
              <DisplayTitle>Special Events</DisplayTitle>
              <Lede>
                Silent Disco Cinema nights with dinner, a movie and a Reiki-infused sound bath — plus overnight
                retreats to carry you into the new year.
              </Lede>
            </SectionHead>
            {events.length > 0 ? (
              <Rail>
                {events.map((s) => (
                  <ServiceCard key={s.id} service={s} onOpen={setActive} />
                ))}
              </Rail>
            ) : (
              <EmptyNote>
                New dates drop often — browse the weekly experiences below or{' '}
                <ExternalLink href={LINKS.inquire}>plan a private event</ExternalLink>.
              </EmptyNote>
            )}
          </Container>
        </Section>

        <Section>
          <Container>
            <WelcomeGrid>
              <Prose>
                <Eyebrow>Welcome to Zenith</Eyebrow>
                <DisplayTitle>Healing that feels like coming home</DisplayTitle>
                <p>
                  At Zenith Wellness Studio, healing has always been about creating experiences that help people feel
                  safe enough to soften, rest, release, and reconnect with themselves. What began as immersive sound
                  baths has evolved into something even deeper.
                </p>
                <p>
                  Our NeuroArts experiences — where art, sound, and sensory healing meet neuroscience — are
                  intentionally designed to engage the senses and support nervous system restoration. Every detail is
                  curated with intention, from the lighting and frequencies to the visuals, scents and atmosphere.
                </p>
                <blockquote>Come as you are. Leave aligned.</blockquote>
              </Prose>
              <Modalities>
                {NEUROARTS.map((m) => (
                  <li key={m.title}>
                    <span aria-hidden>{m.icon}</span>
                    <h3>{m.title}</h3>
                    <p>{m.text}</p>
                  </li>
                ))}
              </Modalities>
            </WelcomeGrid>
            <Gallery>
              {IMAGES.gallery.map((g) => (
                <img key={g.src} src={g.src} alt={g.alt} loading="lazy" />
              ))}
            </Gallery>
          </Container>
        </Section>

        <ExperiencesSection services={services} onOpen={setActive} />

        <Section id="groups" $alt>
          <Container>
            <SectionHead>
              <Eyebrow>Private group events · 10–20 guests</Eyebrow>
              <DisplayTitle>Gather your people</DisplayTitle>
              <Lede>
                Celebrations, couples gatherings, team retreats or intentional wellness days — each package is
                curated to support rest, connection and elevated vibes, and can be customized to your group&apos;s
                intention.
              </Lede>
            </SectionHead>
            <Packages>
              {GROUP_PACKAGES.map((p) => (
                <Package key={p.tier} $featured={p.featured}>
                  <Tier>{p.tier} · {p.duration}</Tier>
                  <h3>{p.title}</h3>
                  <Prices>
                    {p.prices.map((price) => (
                      <span key={price}>{price}</span>
                    ))}
                  </Prices>
                  <ul>
                    {p.includes.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                  <Note>{p.note}</Note>
                  <PackageCta href={LINKS.inquire} onClick={() => setInquiry({ type: 'group', packageName: `${p.tier} ${p.title} · ${p.prices[0]}` })}>
                    Inquire about {p.tier}
                  </PackageCta>
                </Package>
              ))}
            </Packages>
            <Themes>
              {GROUP_THEMES.map((t) => (
                <Pill key={t}>{t}</Pill>
              ))}
            </Themes>

            <DojoCard>
              <div>
                <Eyebrow>🎉 {TEA_DOJO.subtitle}</Eyebrow>
                <h3>{TEA_DOJO.title}</h3>
                <Lede>
                  Host your birthday, anniversary or promotion inside Detroit&apos;s most unique late-night tea
                  lounge — silent disco headphones, herbal tea and cozy candlelit vibes.
                </Lede>
                <HeroFacts>
                  <Pill>🕘 {TEA_DOJO.when}</Pill>
                  <Pill>🎧 {TEA_DOJO.capacity}</Pill>
                </HeroFacts>
              </div>
              <DojoTiers>
                {TEA_DOJO.tiers.map((t) => (
                  <div key={t.name}>
                    <strong>{t.price}</strong>
                    <b>{t.name}</b>
                    <p>{t.detail}</p>
                    <PackageCta href={LINKS.inquire} onClick={() => setInquiry({ type: 'party', packageName: `${t.name} · ${t.price}` })}>
                      Request a date
                    </PackageCta>
                  </div>
                ))}
              </DojoTiers>
            </DojoCard>

            <CtaRow>
              <PrimaryLink href={LINKS.inquire} onClick={() => setInquiry({ type: 'group' })}>
                Plan your event
              </PrimaryLink>
              <GhostLink href={BUSINESS.phoneHref}>Call {BUSINESS.phoneDisplay}</GhostLink>
            </CtaRow>

            <Extras>
              <Extra href={LINKS.inquire} onClick={() => setInquiry({ type: 'house_cleansing' })}>
                <img src={IMAGES.cleansing} alt="" loading="lazy" />
                <div>
                  <h3>Sacred Space Reset: Clear &amp; Protect</h3>
                  <p>
                    Intentional home energy cleansing with sage, healing instruments and shamanic tools. Starting at
                    $150.
                  </p>
                  <span>Request a cleansing →</span>
                </div>
              </Extra>
              <Extra href={LINKS.giftCard}>
                <img src={IMAGES.giftCard} alt="" loading="lazy" />
                <div>
                  <h3>Give the gift of peace</h3>
                  <p>Gift cards redeemable for any of our classes or services.</p>
                  <span>Buy a gift card →</span>
                </div>
              </Extra>
            </Extras>
          </Container>
        </Section>

        <InquirySection preset={inquiry} />

        <Section id="about">
          <Container>
            <HostGrid>
              <HostPhoto>
                <img src={IMAGES.host} alt={`${BUSINESS.host} playing crystal singing bowls`} loading="lazy" />
              </HostPhoto>
              <Prose>
                <Eyebrow>Meet your host</Eyebrow>
                <DisplayTitle>{BUSINESS.host}</DisplayTitle>
                <p>
                  Our founder Day Oshee Maatin is a renowned Tai Chi and Qigong instructor, sound therapist, and
                  metaphysical scholar. With years of experience and a deep understanding of Eastern philosophies, Day
                  guides our community toward profound personal growth and well-being.
                </p>
                <p>
                  Detroit&apos;s first NeuroArt Wellness Meditation Studio offers sound bathing meditation, mindful
                  movement, medical qigong, breathwork, Zen tea ceremonies and teachings rooted in Eastern philosophy —
                  each crafted to help you recharge and reach your peace goals.
                </p>
                <ScienceCard>
                  <h3>NeuroArts healing therapy, backed by science</h3>
                  <p>
                    NeuroArts — the fusion of neuroscience and the arts — is shown to enhance mental health, reduce
                    stress, and foster emotional balance. Each session is designed to rewire the brain for healing,
                    creativity and harmony.
                  </p>
                </ScienceCard>
              </Prose>
            </HostGrid>
          </Container>
        </Section>

        <Section id="stories" $alt>
          <Container>
            <SectionHead>
              <Eyebrow>Live testimonials</Eyebrow>
              <DisplayTitle>Hear it from our guests</DisplayTitle>
              <Lede>Real reactions, recorded right after their first time at Zenith.</Lede>
            </SectionHead>
            <FeatureVideo>
              <LiteYouTube id={FEATURE_VIDEO.id} title={FEATURE_VIDEO.title} />
            </FeatureVideo>
            <VideoGrid>
              {TESTIMONIALS.map((t) => (
                <VideoCard key={t.id}>
                  <LiteYouTube id={t.id} title={t.title} />
                  <figcaption>
                    <h3>{t.title}</h3>
                    <p>{t.quote}</p>
                  </figcaption>
                </VideoCard>
              ))}
            </VideoGrid>
          </Container>
        </Section>

        <Section id="visit">
          <Container>
            <SectionHead>
              <Eyebrow>Better yet, see us in person</Eyebrow>
              <DisplayTitle>Visit the studio</DisplayTitle>
            </SectionHead>
            <VisitGrid>
              <InfoCard>
                <h3>Find us</h3>
                <address>
                  <strong>{BUSINESS.name}</strong>
                  <br />
                  {BUSINESS.venue}
                  <br />
                  {BUSINESS.street}, {BUSINESS.suite}
                  <br />
                  {BUSINESS.cityLine}
                </address>
                <ContactList>
                  <ExternalLink href={BUSINESS.mapsUrl}>📍 Get directions</ExternalLink>
                  <ExternalLink href={BUSINESS.phoneHref}>📞 {BUSINESS.phoneDisplay}</ExternalLink>
                  <ExternalLink href={`mailto:${BUSINESS.email}`}>✉️ {BUSINESS.email}</ExternalLink>
                </ContactList>
              </InfoCard>
              <InfoCard>
                <h3>Hours</h3>
                <HoursTable>
                  {HOURS.map((h) => (
                    <React.Fragment key={h.day}>
                      <dt className={today === h.day ? 'today' : undefined}>{h.day}</dt>
                      <dd className={today === h.day ? 'today' : undefined}>{h.hours}</dd>
                    </React.Fragment>
                  ))}
                </HoursTable>
              </InfoCard>
            </VisitGrid>
            <MapFrame
              title="Map to Zenith Wellness Studio"
              loading="lazy"
              src="https://www.google.com/maps?q=1600+Clay+St,+Detroit,+MI+48211&z=15&output=embed"
            />
          </Container>
        </Section>
      </main>

      <Footer>
        <Container>
          <img src={IMAGES.logo} alt="" />
          <p>
            {BUSINESS.name} · {BUSINESS.street}, {BUSINESS.suite}, {BUSINESS.cityLine}
          </p>
          <Socials>
            {SOCIALS.map((s) => (
              <ExternalLink key={s.label} href={s.href}>
                {s.label}
              </ExternalLink>
            ))}
          </Socials>
          <p>Reserve online and pay at the studio. Your confirmation email has a link to view or cancel your booking.</p>
          <BlockMembers current="zenith-studio-wellness" />
        </Container>
      </Footer>

      <MobileBar>
        <PrimaryLink href={LINKS.bookAll}>Book an experience</PrimaryLink>
        <CallButton href={BUSINESS.phoneHref} aria-label={`Call ${BUSINESS.phoneDisplay}`}>
          Call
        </CallButton>
      </MobileBar>

      <ServiceSheet service={active} onClose={close} />
    </>
  );
}
