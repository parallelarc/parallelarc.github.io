import styled, { keyframes } from "styled-components";

const trophySheen = keyframes`
  0%, 72% {
    transform: translateX(-160%) rotate(28deg);
    opacity: 0;
  }

  78% {
    opacity: 0.85;
  }

  94% {
    transform: translateX(180%) rotate(28deg);
    opacity: 0;
  }

  100% {
    transform: translateX(180%) rotate(28deg);
    opacity: 0;
  }
`;

const trophyGlow = keyframes`
  0%, 100% {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.65),
      0 0 8px rgba(251, 191, 36, 0.22);
  }

  50% {
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.65),
      0 0 14px rgba(251, 191, 36, 0.44);
  }
`;

const trophyHeroEnter = keyframes`
  0% {
    opacity: 0;
    transform: scale(0.55) rotate(-14deg);
  }

  65% {
    opacity: 1;
    transform: scale(1.08) rotate(3deg);
  }

  100% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
`;

export const SteamMosaicSection = styled.div`
  margin-top: 0.75rem;
  margin-bottom: 0.35rem;
  width: 100%;
  max-width: 720px;
`;

export const SteamWallFrame = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 3px;
  background: #0c1117;
  border-radius: 10px;
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 14%, transparent)`};
  overflow: hidden;

  /* Spotlight effect: softly dim sibling covers while hovering a specific game. */
  @media (hover: hover) {
    &:hover button {
      filter: brightness(0.68) saturate(0.85);
    }

    &:hover button:hover,
    &:hover button:focus-visible {
      filter: brightness(1.06) saturate(1.06);
    }
  }
`;

export const SteamCascadeRow = styled.div<{ $columns: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
  gap: 3px;
  width: 100%;

  @media (max-width: 479px) {
    grid-template-columns: repeat(
      ${({ $columns }) => Math.min($columns, 3)},
      minmax(0, 1fr)
    );
  }
`;

export const PerfectCornerBadge = styled.span`
  position: absolute;
  top: 5px;
  right: 5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: linear-gradient(
    145deg,
    rgba(28, 22, 10, 0.88),
    rgba(12, 17, 23, 0.9)
  );
  border: 1px solid rgba(251, 191, 36, 0.78);
  color: #fbbf24;
  overflow: hidden;
  pointer-events: none;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
  animation: ${trophyGlow} 4.2s ease-in-out infinite;

  &::after {
    content: "";
    position: absolute;
    inset: -6px;
    width: 45%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(254, 243, 199, 0.7),
      transparent
    );
    animation: ${trophySheen} 5.6s ease-in-out infinite;
    pointer-events: none;
  }

  svg {
    position: relative;
    z-index: 1;
    width: 11px;
    height: 11px;
    display: block;
    filter: drop-shadow(0 0 2px rgba(251, 191, 36, 0.55));
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    animation: none;

    &::after {
      display: none;
    }
  }
`;

export const SteamTileButton = styled.button`
  position: relative;
  width: 100%;
  aspect-ratio: 460 / 215;
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 4px;
  background: #111827;
  color: ${({ theme }) => theme.colors?.text[100]};
  font-size: 0.7rem;
  cursor: pointer;
  overflow: hidden;
  display: block;
  z-index: 1;
  transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.22s ease;

  img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
  }

  &:hover {
    z-index: 4;
    transform: scale(1.04);
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.6);

    ${PerfectCornerBadge} {
      transform: scale(1.12) rotate(-6deg);
    }
  }

  &:focus-visible {
    z-index: 4;
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: -2px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover {
      transform: none;

      ${PerfectCornerBadge} {
        transform: none;
      }
    }
  }
`;

export const SteamFooter = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem 0.75rem;
  margin-top: 0.5rem;
  font-size: 0.82rem;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors?.text[300]};
`;

export const SteamToggleButton = styled.button`
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0.15rem 0.45rem;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: ${({ theme }) => theme.colors?.text[200]};
  font-family: inherit;
  font-size: 0.82rem;
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors?.primary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    min-height: 44px;
  }
`;

export const GameDetailDialog = styled.dialog`
  margin: auto;
  padding: 0;
  width: min(560px, calc(100vw - 2rem));
  max-height: calc(100dvh - 2rem);
  border-radius: 12px;
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 18%, transparent)`};
  background: ${({ theme }) => theme.colors?.bg};
  color: ${({ theme }) => theme.colors?.text[100]};
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
  overflow: hidden;
  will-change: transform, opacity;
  transform-origin: center center;

  &::backdrop {
    background: rgba(8, 12, 18, 0.74);
    backdrop-filter: blur(10px);
    opacity: 0;
    transition: opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1);
  }

  &[data-phase="open"]::backdrop {
    opacity: 1;
  }

  &[data-phase="closing"]::backdrop {
    opacity: 0;
    transition: opacity 0.2s cubic-bezier(0.4, 0, 1, 1);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none !important;

    &::backdrop {
      transition: none !important;
      opacity: 1;
    }
  }
`;

export const GameDetailContent = styled.div`
  display: flex;
  flex-direction: column;
  animation: gameDetailFade 0.22s cubic-bezier(0.22, 1, 0.36, 1);

  @keyframes gameDetailFade {
    from {
      opacity: 0.45;
      transform: translateY(4px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const GameDetailHero = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 460 / 215;
  background: #0c1117;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
  }
`;

export const PerfectHeroBadge = styled.span`
  position: absolute;
  top: 12px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: linear-gradient(
    145deg,
    rgba(36, 28, 12, 0.92),
    rgba(12, 17, 23, 0.92)
  );
  border: 1.5px solid rgba(251, 191, 36, 0.85);
  color: #fbbf24;
  pointer-events: none;
  animation: ${trophyHeroEnter} 0.48s cubic-bezier(0.22, 1, 0.36, 1) both,
    ${trophyGlow} 4.2s ease-in-out 0.5s infinite;

  svg {
    position: relative;
    z-index: 1;
    width: 16px;
    height: 16px;
    display: block;
    filter: drop-shadow(0 0 4px rgba(251, 191, 36, 0.6));
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const PerfectHeroSheen = styled.span`
  position: absolute;
  inset: 0;
  border-radius: 999px;
  overflow: hidden;
  pointer-events: none;

  &::after {
    content: "";
    position: absolute;
    inset: -8px;
    width: 45%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(254, 243, 199, 0.75),
      transparent
    );
    animation: ${trophySheen} 5.2s ease-in-out 0.6s infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;

export const GameDetailBody = styled.div`
  padding: 1.1rem 1.25rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;

export const GameDetailHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;

  h2 {
    margin: 0;
    font-size: 1.15rem;
    line-height: 1.35;
    color: ${({ theme }) => theme.colors?.text[100]};
  }
`;

export const GameDetailMetaList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
`;

export const GameDetailTag = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.22rem 0.55rem;
  border-radius: 6px;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors?.text[200]};
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.text[100]} 8%, transparent)`};
`;

export const PerfectDetailTag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.22rem 0.6rem;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #fbbf24;
  border: 1px solid rgba(251, 191, 36, 0.48);
  background: linear-gradient(
    135deg,
    rgba(251, 191, 36, 0.16),
    rgba(245, 158, 11, 0.06)
  );

  svg {
    width: 12px;
    height: 12px;
    display: block;
  }
`;

export const GameDetailActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  padding-top: 0.25rem;
`;

export const SteamActionLink = styled.a`
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0.3rem 0.85rem;
  border-radius: 6px;
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 55%, transparent)`};
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.primary} 12%, transparent)`};
  color: ${({ theme }) => theme.colors?.primary};
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 500;
  white-space: nowrap;

  &:hover {
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 22%, transparent)`};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    min-height: 44px;
  }
`;

export const GameDetailButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0.25rem 0.65rem;
  border-radius: 6px;
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 18%, transparent)`};
  background: transparent;
  color: ${({ theme }) => theme.colors?.text[200]};
  font-family: inherit;
  font-size: 0.8rem;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    border-color: ${({ theme }) => theme.colors?.primary};
    color: ${({ theme }) => theme.colors?.primary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    min-height: 44px;
  }
`;
