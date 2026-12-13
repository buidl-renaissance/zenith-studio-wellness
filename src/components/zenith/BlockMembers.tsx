import styled from 'styled-components';

/**
 * Russell Industrial Center members with published sites.
 * Zenith is the only `russell-industrial-center` row in the renaissance-registry seed.
 * Detroit Media Vault and Easy Day Boxing Gym are the other published Russell sites.
 * Colors and the Zenith glyph follow the registry accent and the Renaissance mini-app tiles.
 */
export const RUSSELL_MEMBERS = [
  {
    id: 'zenith-studio-wellness',
    name: 'Zenith Studio Wellness',
    href: 'https://zenith-studio-wellness.vercel.app/',
    emoji: '🔔',
    color: '#FF3DE2',
  },
  {
    id: 'detroit-media-vault',
    name: 'Detroit Media Vault',
    href: 'https://detroit-media-vault.vercel.app/',
    emoji: '📚',
    color: '#FC7854',
  },
  {
    id: 'easy-day-boxing-gym',
    name: 'Easy Day Boxing Gym',
    href: 'https://easy-day-boxing-gym.vercel.app/',
    emoji: '🥊',
    color: '#F5C518',
  },
] as const;

export type RussellMemberId = (typeof RUSSELL_MEMBERS)[number]['id'];

const Block = styled.section`
  margin-top: 36px;
  padding-top: 28px;
  border-top: 1px solid ${({ theme }) => theme.borderSubtle};
`;

const Title = styled.h2`
  margin: 0;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-weight: 400;
  font-size: clamp(1.55rem, 3vw, 2.05rem);
  line-height: 1.1;
  color: ${({ theme }) => theme.magenta};
`;

const Kicker = styled.span`
  display: block;
  margin-top: 10px;
  font-family: ${({ theme }) => theme.fontBody};
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.sunGold};
`;

const Row = styled.nav`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 22px 28px;
  margin-top: 18px;
`;

const Tile = styled.a`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 104px;
  text-decoration: none;
  color: ${({ theme }) => theme.text};

  &:hover span:first-of-type {
    transform: translateY(-2px);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.magenta};
    outline-offset: 4px;
    border-radius: 16px;
  }
`;

const Icon = styled.span<{ $color: string }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 66px;
  height: 66px;
  margin-bottom: 6px;
  border-radius: 14px;
  border: 1px solid #8b5cf6;
  background: ${({ $color }) => $color};
  font-size: 30px;
  line-height: 1;
  overflow: hidden;
  transition: transform 0.15s ease;
`;

const Name = styled.span`
  font-family: ${({ theme }) => theme.fontBody};
  font-size: 12px;
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
  color: ${({ theme }) => theme.text};
`;

export function BlockMembers({ current }: { current: RussellMemberId }) {
  const members = RUSSELL_MEMBERS.filter((member) => member.id !== current);

  return (
    <Block>
      <Title>Russell Industrial Center</Title>
      <Kicker>Block Members</Kicker>
      <Row aria-label="Block Members">
        {members.map((member) => (
          <Tile key={member.id} href={member.href}>
            <Icon $color={member.color} aria-hidden="true">
              {member.emoji}
            </Icon>
            <Name>{member.name}</Name>
          </Tile>
        ))}
      </Row>
    </Block>
  );
}
