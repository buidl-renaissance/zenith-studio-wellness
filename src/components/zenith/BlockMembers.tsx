import { useEffect, useState } from 'react';
import styled from 'styled-components';

const REGISTRY_BLOCK_URL =
  'https://registry.builddetroit.xyz/api/registry/blocks/russell-industrial-center';

interface BlockMember {
  slug: string;
  name: string;
  websiteUrl: string;
  logoUrl: string;
}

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

const Icon = styled.span`
  display: block;
  width: 66px;
  height: 66px;
  margin-bottom: 6px;
  border-radius: 14px;
  border: 1px solid #8b5cf6;
  overflow: hidden;
  transition: transform 0.15s ease;

  img {
    display: block;
    width: 66px;
    height: 66px;
    object-fit: cover;
  }
`;

const Name = styled.span`
  font-family: ${({ theme }) => theme.fontBody};
  font-size: 12px;
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
  color: ${({ theme }) => theme.text};
`;

export function BlockMembers({ current }: { current: string }) {
  const [members, setMembers] = useState<BlockMember[]>([]);

  useEffect(() => {
    let cancel = false;
    fetch(REGISTRY_BLOCK_URL)
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data: { block?: { members?: BlockMember[] } }) => {
        if (cancel) return;
        const list = data.block?.members ?? [];
        setMembers(list.filter((member) => member.slug !== current && member.logoUrl));
      })
      .catch(() => {
        if (!cancel) setMembers([]);
      });
    return () => {
      cancel = true;
    };
  }, [current]);

  return (
    <Block>
      <Title>Russell Industrial Center</Title>
      <Kicker>Block Members</Kicker>
      <Row aria-label="Block Members">
        {members.map((member) => (
          <Tile key={member.slug} href={member.websiteUrl}>
            <Icon aria-hidden="true">
              <img src={member.logoUrl} alt="" width={66} height={66} />
            </Icon>
            <Name>{member.name}</Name>
          </Tile>
        ))}
      </Row>
    </Block>
  );
}
