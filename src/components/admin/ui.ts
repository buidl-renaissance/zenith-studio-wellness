import styled, { css } from 'styled-components';

export const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.fontHeading};
  font-size: clamp(1.5rem, 4vw, 2rem);
`;

export const TitleRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
`;

export const Card = styled.section`
  padding: 18px;
  border-radius: 18px;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.borderSubtle};

  & + & {
    margin-top: 18px;
  }

  h2 {
    font-size: 1.05rem;
    margin-bottom: 12px;
  }

  @media (min-width: 760px) {
    padding: 22px;
  }
`;

export const Grid = styled.div<{ $min?: number }>`
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fill, minmax(${({ $min = 180 }) => $min}px, 1fr));
`;

export const Stat = styled.div`
  padding: 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid ${({ theme }) => theme.borderSubtle};

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fontDisplay};
    font-weight: 400;
    font-size: 2rem;
    color: ${({ theme }) => theme.magenta};
  }

  span {
    font-size: 0.8rem;
    color: ${({ theme }) => theme.textMuted};
  }
`;

export const TableWrap = styled.div`
  overflow-x: auto;
  margin: 0 -18px;
  padding: 0 18px;

  @media (min-width: 760px) {
    margin: 0;
    padding: 0;
  }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;

  th {
    text-align: left;
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textMuted};
    padding: 8px 10px;
    border-bottom: 1px solid ${({ theme }) => theme.border};
    white-space: nowrap;
  }

  td {
    padding: 10px;
    border-bottom: 1px solid ${({ theme }) => theme.borderSubtle};
    vertical-align: top;
  }

  tr[data-focus='true'] td {
    background: rgba(255, 61, 226, 0.08);
  }

  small {
    display: block;
    color: ${({ theme }) => theme.textMuted};
  }
`;

const TONES = {
  good: css`
    color: #0d2b1a;
    background: #4ade80;
  `,
  warn: css`
    color: #2b1d05;
    background: ${({ theme }) => theme.sunGold};
  `,
  bad: css`
    color: #fff;
    background: #b91c1c;
  `,
  info: css`
    color: #120310;
    background: ${({ theme }) => theme.magentaSoft};
  `,
  muted: css`
    color: ${({ theme }) => theme.textSecondary};
    background: rgba(255, 255, 255, 0.1);
  `,
};
export type Tone = keyof typeof TONES;

export const Badge = styled.span<{ $tone?: Tone }>`
  display: inline-block;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
  ${({ $tone = 'muted' }) => TONES[$tone]};
`;

export const Button = styled.button<{ $variant?: 'primary' | 'ghost' | 'danger'; $small?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: ${({ $small }) => ($small ? '34px' : '42px')};
  padding: 0 ${({ $small }) => ($small ? '12px' : '18px')};
  border-radius: 999px;
  font-size: ${({ $small }) => ($small ? '0.78rem' : '0.85rem')};
  font-weight: 700;
  white-space: nowrap;
  transition: background 0.2s ease, border-color 0.2s ease;
  ${({ $variant = 'ghost', theme }) =>
    $variant === 'primary'
      ? css`
          color: #120310;
          background: ${theme.magenta};
          &:hover {
            background: ${theme.accentHover};
          }
        `
      : $variant === 'danger'
        ? css`
            color: #ffb4bf;
            border: 1.5px solid rgba(239, 68, 68, 0.5);
            &:hover {
              background: rgba(239, 68, 68, 0.12);
            }
          `
        : css`
            color: ${theme.text};
            border: 1.5px solid ${theme.border};
            &:hover {
              border-color: ${theme.magenta};
            }
          `}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 16px;
`;

export const MiniSelect = styled.select`
  min-height: 34px;
  padding: 0 10px;
  border-radius: 10px;
  font: inherit;
  font-size: 0.82rem;
  color: ${({ theme }) => theme.text};
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid ${({ theme }) => theme.border};
  color-scheme: dark;
`;

export const Empty = styled.p`
  padding: 24px 0;
  text-align: center;
  color: ${({ theme }) => theme.textMuted};
`;
