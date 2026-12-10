import styled, { css } from 'styled-components';
import { primaryButton } from './ui';

export const Form = styled.form`
  display: grid;
  gap: 16px;
`;

export const Row = styled.div<{ $cols?: number }>`
  display: grid;
  gap: 16px;

  @media (min-width: 640px) {
    grid-template-columns: repeat(${({ $cols = 2 }) => $cols}, minmax(0, 1fr));
  }
`;

export const Field = styled.label`
  display: grid;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  color: ${({ theme }) => theme.textSecondary};
`;

export const Hint = styled.span`
  font-size: 0.78rem;
  font-weight: 500;
  color: ${({ theme }) => theme.textMuted};
`;

const control = css<{ $invalid?: boolean }>`
  width: 100%;
  min-height: 48px;
  padding: 12px 14px;
  border-radius: 12px;
  font: inherit;
  font-size: 1rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  background: rgba(255, 255, 255, 0.04);
  border: 1.5px solid ${({ $invalid, theme }) => ($invalid ? theme.danger : theme.border)};
  transition: border-color 0.2s ease, background 0.2s ease;
  color-scheme: dark;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.magenta};
    background: rgba(255, 61, 226, 0.06);
  }

  &::placeholder {
    color: ${({ theme }) => theme.textMuted};
  }
`;

export const Input = styled.input<{ $invalid?: boolean }>`
  ${control};
`;

export const Select = styled.select<{ $invalid?: boolean }>`
  ${control};
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, currentColor 50%),
    linear-gradient(135deg, currentColor 50%, transparent 50%);
  background-position: calc(100% - 20px) 50%, calc(100% - 15px) 50%;
  background-size: 5px 5px;
  background-repeat: no-repeat;
  padding-right: 36px;

  option {
    background: #1a1420;
  }
`;

export const Textarea = styled.textarea<{ $invalid?: boolean }>`
  ${control};
  min-height: 110px;
  resize: vertical;
`;

export const ErrorText = styled.span`
  font-size: 0.78rem;
  font-weight: 600;
  color: ${({ theme }) => theme.danger};
`;

export const Choice = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

export const ChoiceButton = styled.button<{ $active: boolean }>`
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 700;
  color: ${({ $active, theme }) => ($active ? '#120310' : theme.textSecondary)};
  background: ${({ $active, theme }) => ($active ? theme.magenta : 'rgba(255,255,255,0.05)')};
  border: 1.5px solid ${({ $active, theme }) => ($active ? 'transparent' : theme.border)};
  transition: background 0.2s ease, color 0.2s ease;
`;

export const Submit = styled.button`
  ${primaryButton};
  width: 100%;
  min-height: 52px;

  &:disabled {
    opacity: 0.6;
    cursor: progress;
  }
`;

export const Alert = styled.div<{ $tone?: 'error' | 'success' | 'info' }>`
  padding: 14px 16px;
  border-radius: 14px;
  font-size: 0.92rem;
  line-height: 1.5;
  ${({ $tone = 'info', theme }) =>
    $tone === 'error'
      ? css`
          color: #ffd6dc;
          background: rgba(239, 68, 68, 0.12);
          border: 1px solid rgba(239, 68, 68, 0.4);
        `
      : $tone === 'success'
        ? css`
            color: #d8ffe9;
            background: rgba(34, 197, 94, 0.12);
            border: 1px solid rgba(34, 197, 94, 0.4);
          `
        : css`
            color: ${theme.textSecondary};
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid ${theme.border};
          `}
`;

/** Visually hidden honeypot field for bots. */
export const Honeypot = styled.input`
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  opacity: 0;
`;
