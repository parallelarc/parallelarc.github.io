import styled, { keyframes } from "styled-components";

const cardReveal = keyframes`
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const shimmer = keyframes`
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
`;

const lightboxOpen = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const photoEnter = keyframes`
  from {
    opacity: 0;
    transform: scale(0.985);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

export const FoxWrapper = styled.section`
  width: 100%;
  max-width: 820px;
  margin-top: 0.5rem;
  margin-bottom: 1.75rem;
`;

export const FoxMasonry = styled.div<{ $columns: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
  gap: 12px;
  align-items: start;

  @media (min-width: 640px) {
    gap: 15px;
  }

  /* Quiet gallery-wall focus: when resting on one fox, others softly recede */
  @media (hover: hover) {
    &:has(button:hover) button:not(:hover),
    &:has(button:focus-visible) button:not(:focus-visible) {
      opacity: 0.56;
      filter: saturate(0.84);
    }
  }
`;

export const FoxMasonryColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;

  @media (min-width: 640px) {
    gap: 15px;
  }
`;

export const FoxCard = styled.button<{
  $aspectRatio?: string;
  $delay?: number;
  $loaded?: boolean;
}>`
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: ${({ $aspectRatio }) => $aspectRatio || "4 / 3"};
  padding: 0;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 9%, transparent)`};
  background: ${({ theme, $loaded }) =>
    $loaded
      ? `color-mix(in srgb, ${theme.colors?.text[100]} 3%, transparent)`
      : `linear-gradient(90deg, color-mix(in srgb, ${theme.colors?.text[100]} 3%, transparent) 25%, color-mix(in srgb, ${theme.colors?.text[100]} 9%, transparent) 50%, color-mix(in srgb, ${theme.colors?.text[100]} 3%, transparent) 75%)`};
  background-size: 200% 100%;
  animation: ${cardReveal} 0.48s cubic-bezier(0.22, 1, 0.36, 1)
      ${({ $delay = 0 }) => `${Math.min($delay, 420)}ms`} both,
    ${({ $loaded }) => ($loaded ? "none" : shimmer)} 1.6s linear infinite;
  cursor: zoom-in;
  touch-action: manipulation;
  transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.38s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.42s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.42s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease;

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: ${({ $loaded }) => ($loaded ? 1 : 0)};
    filter: ${({ $loaded }) => ($loaded ? "blur(0)" : "blur(6px)")};
    transform: ${({ $loaded }) => ($loaded ? "scale(1)" : "scale(1.03)")};
    transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.45s ease, filter 0.45s ease;
  }

  &:hover {
    opacity: 1;
    filter: none;
    transform: translateY(-4px) scale(1.015);
    border-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 22%, transparent)`};
    box-shadow: 0 20px 38px -18px rgba(0, 0, 0, 0.52);
    z-index: 2;
  }

  &:hover img {
    transform: scale(1.035);
  }

  &:active {
    transform: translateY(-1px) scale(0.995);
  }

  &:focus-visible {
    opacity: 1;
    filter: none;
    outline: 2px solid ${({ theme }) => theme.colors?.secondary};
    outline-offset: 3px;
    z-index: 2;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: opacity 0.15s ease;

    img {
      opacity: 1;
      filter: none;
      transform: none;
      transition: none;
    }

    &:hover,
    &:active {
      transform: none;
    }

    &:hover img {
      transform: none;
    }
  }
`;

export const FoxEmptyGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  @media (min-width: 640px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 15px;
  }
`;

export const FoxPlaceholderCard = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4 / 3;
  border-radius: 10px;
  border: 1px dashed
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.secondary} 28%, transparent)`};
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.text[100]} 3%, transparent)`};

  svg {
    width: 36px;
    height: 36px;
    color: ${({ theme }) => theme.colors?.secondary};
    opacity: 0.65;
  }
`;

/* ===== Pure Immersive Lightbox ===== */

export const FoxLightboxDialog = styled.dialog`
  box-sizing: border-box;
  position: fixed;
  inset: 0;
  margin: 0;
  width: 100%;
  max-width: none;
  height: 100dvh;
  max-height: none;
  padding: max(18px, env(safe-area-inset-top, 0px))
    max(18px, env(safe-area-inset-right, 0px))
    max(18px, env(safe-area-inset-bottom, 0px))
    max(18px, env(safe-area-inset-left, 0px));
  border: 0;
  background: rgba(8, 12, 18, 0.84);
  overflow: hidden;
  isolation: isolate;

  &[open] {
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 14px;
    animation: ${lightboxOpen} 0.24s ease both;
  }

  &::backdrop {
    background: rgba(6, 9, 14, 0.72);
    backdrop-filter: blur(22px);
    -webkit-backdrop-filter: blur(22px);
  }

  @media (prefers-reduced-motion: reduce) {
    &[open] {
      animation: none;
    }
  }
`;

export const FoxLightboxAura = styled.img`
  position: fixed;
  inset: -40px;
  width: calc(100% + 80px);
  height: calc(100% + 80px);
  object-fit: cover;
  filter: blur(64px) saturate(1.4);
  opacity: 0.24;
  pointer-events: none;
  z-index: -1;
  transition: opacity 0.4s ease;
`;

export const FoxLightboxStage = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: 0;
  padding: 8px 44px;
  touch-action: pan-y pinch-zoom;
  user-select: none;

  @media (max-width: 639px) {
    padding: 8px 4px;
  }

  img[data-lightbox-photo] {
    display: block;
    max-width: 100%;
    max-height: 100%;
    width: auto;
    height: auto;
    object-fit: contain;
    border-radius: 10px;
    box-shadow: 0 28px 72px -12px rgba(0, 0, 0, 0.65),
      0 0 0 1px rgba(255, 255, 255, 0.08);
    animation: ${photoEnter} 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
    cursor: default;
  }

  @media (prefers-reduced-motion: reduce) {
    img[data-lightbox-photo] {
      animation: none;
    }
  }
`;

const floatingGlassBtn = `
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(15, 23, 34, 0.42);
  color: rgba(248, 250, 252, 0.78);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color 0.2s ease, color 0.2s ease,
    border-color 0.2s ease, transform 0.2s ease, opacity 0.2s ease;

  &:hover {
    background: rgba(15, 23, 34, 0.72);
    border-color: rgba(255, 255, 255, 0.32);
    color: #ffffff;
    transform: scale(1.06);
  }

  &:active {
    transform: scale(0.96);
  }

  &:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    width: 44px;
    height: 44px;
  }
`;

export const FoxLightboxClose = styled.button`
  ${floatingGlassBtn}
  position: fixed;
  top: max(18px, env(safe-area-inset-top, 0px));
  right: max(18px, env(safe-area-inset-right, 0px));
  z-index: 10;
`;

export const FoxLightboxNavBtn = styled.button<{ $side: "prev" | "next" }>`
  ${floatingGlassBtn}
  position: absolute;
  top: 50%;
  ${({ $side }) => ($side === "prev" ? "left: 0;" : "right: 0;")}
  transform: translateY(-50%);
  z-index: 5;

  &:hover {
    transform: translateY(-50%) scale(1.06);
  }

  &:active {
    transform: translateY(-50%) scale(0.96);
  }

  @media (max-width: 639px) {
    width: 40px;
    height: 40px;
    opacity: 0.8;
  }

  @media (pointer: coarse) {
    width: 44px;
    height: 44px;
  }
`;

export const FoxLightboxStrip = styled.div`
  display: flex;
  align-items: center;
  justify-content: safe center;
  gap: 7px;
  min-width: 0;
  overflow-x: auto;
  padding: 4px 8px;
  overscroll-behavior-x: contain;
`;

export const FoxLightboxThumb = styled.button<{ $active?: boolean }>`
  flex: 0 0 auto;
  width: ${({ $active }) => ($active ? "48px" : "38px")};
  height: ${({ $active }) => ($active ? "48px" : "38px")};
  padding: 0;
  border-radius: 7px;
  overflow: hidden;
  border: 1.5px solid
    ${({ $active }) =>
      $active ? "rgba(255, 255, 255, 0.9)" : "rgba(255, 255, 255, 0.14)"};
  background: rgba(255, 255, 255, 0.06);
  opacity: ${({ $active }) => ($active ? 1 : 0.44)};
  cursor: pointer;
  touch-action: manipulation;
  transition: width 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    height 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease,
    border-color 0.2s ease, transform 0.2s ease;

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &:hover {
    opacity: 0.92;
    border-color: rgba(255, 255, 255, 0.5);
  }

  &:focus-visible {
    opacity: 1;
    outline: 2px solid #ffffff;
    outline-offset: 2px;
  }
`;
