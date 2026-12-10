import styled, { css, keyframes } from 'styled-components';
import { ExternalLink } from './ExternalLink';

export const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const Container = styled.div`
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 20px;

  @media (min-width: 768px) {
    padding: 0 32px;
  }
`;

export const Section = styled.section<{ $alt?: boolean }>`
  position: relative;
  padding: 64px 0;
  background: ${({ $alt, theme }) => ($alt ? theme.backgroundAlt : 'transparent')};

  @media (min-width: 900px) {
    padding: 96px 0;
  }
`;

export const Eyebrow = styled.p`
  font-family: ${({ theme }) => theme.fontBody};
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.sunGold};
  margin-bottom: 12px;
`;

export const DisplayTitle = styled.h2`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-weight: 400;
  font-size: clamp(2rem, 6vw, 3.25rem);
  line-height: 1.08;
  color: ${({ theme }) => theme.magenta};
  letter-spacing: 0.005em;
`;

export const Lede = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.05rem;
  line-height: 1.7;
  max-width: 640px;
  margin-top: 16px;
`;

export const SectionHead = styled.div<{ $center?: boolean }>`
  margin-bottom: 36px;
  ${({ $center }) =>
    $center &&
    css`
      text-align: center;
      ${Lede} {
        margin-left: auto;
        margin-right: auto;
      }
    `}
`;

const buttonBase = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 24px;
  border-radius: 999px;
  font-family: ${({ theme }) => theme.fontBody};
  font-weight: 700;
  font-size: 0.85rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  transition: transform 0.15s ease, background 0.2s ease, box-shadow 0.2s ease, color 0.2s ease;

  &:active {
    transform: scale(0.97);
  }
`;

export const primaryButton = css`
  ${buttonBase};
  background: ${({ theme }) => theme.magenta};
  color: #000;
  box-shadow: 0 8px 28px rgba(255, 61, 226, 0.35);

  &:hover {
    background: ${({ theme }) => theme.accentHover};
    box-shadow: 0 10px 36px rgba(255, 61, 226, 0.5);
  }
`;

export const ghostButton = css`
  ${buttonBase};
  color: ${({ theme }) => theme.text};
  border: 1.5px solid rgba(255, 255, 255, 0.28);
  background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(6px);

  &:hover {
    border-color: ${({ theme }) => theme.magenta};
    color: ${({ theme }) => theme.magentaSoft};
  }
`;

export const PrimaryLink = styled(ExternalLink)`
  ${primaryButton};
`;

export const GhostLink = styled(ExternalLink)`
  ${ghostButton};
`;

export const Pill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: ${({ theme }) => theme.textSecondary};
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
`;
