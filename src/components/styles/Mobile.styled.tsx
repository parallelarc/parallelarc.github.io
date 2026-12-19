import styled, { css, keyframes } from "styled-components";
import {
  AboutWrapper,
  ContactGallery,
  ProjectDesc,
  ProjectLayout,
  ProjectsIntro,
  ProjectTitle,
  TextPanel,
} from "./Commands.styled";

const SANS_FONT =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif';
const SERIF_FONT =
  'Georgia, "Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "SimSun", serif';
export const LIST_TITLE_FONT =
  '"Iowan Old Style", "Palatino Linotype", Palatino, Baskerville, "Times New Roman", "Songti SC", "Noto Serif SC", "Source Han Serif SC", SimSun, serif';
const MONO_FONT =
  '"IBM Plex Mono", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", monospace';

const pageEnter = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const crumbEnter = keyframes`
  from {
    opacity: 0;
    transform: translateY(-3px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const themeSunEnter = keyframes`
  from {
    opacity: 0;
    transform: rotate(-42deg) scale(0.68);
  }
  to {
    opacity: 1;
    transform: rotate(0deg) scale(1);
  }
`;

const themeMoonEnter = keyframes`
  from {
    opacity: 0;
    transform: rotate(42deg) scale(0.68);
  }
  to {
    opacity: 1;
    transform: rotate(0deg) scale(1);
  }
`;

const themeButtonRipple = keyframes`
  from {
    opacity: 0.45;
    transform: scale(0.92);
  }
  to {
    opacity: 0;
    transform: scale(2.05);
  }
`;

const localeInkReveal = keyframes`
  from {
    opacity: 0.35;
    -webkit-mask-position: 100% 0;
    mask-position: 100% 0;
  }
  to {
    opacity: 1;
    -webkit-mask-position: 0% 0;
    mask-position: 0% 0;
  }
`;

export const BrowseShell = styled.div<{
  $terminal: boolean;
  $compact?: boolean;
  $tabCount: number;
}>`
  --browse-tab-count: ${({ $tabCount }) => $tabCount};
  box-sizing: border-box;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  ${({ $terminal }) => !$terminal && `font-family: ${MONO_FONT};`}
  padding-bottom: ${({ $terminal, $compact }) =>
    $terminal
      ? "env(safe-area-inset-bottom, 0px)"
      : $compact
      ? "calc(60px + env(safe-area-inset-bottom, 0px))"
      : "0"};
  background: ${({ theme, $terminal }) =>
    $terminal
      ? theme.colors?.body
      : `radial-gradient(circle at 12% -10%, color-mix(in srgb, ${theme.colors?.primary} 7%, transparent), transparent 42%), ${theme.colors?.body}`};
  ${({ $terminal }) => $terminal && `height: 100dvh; overflow: hidden;`}
`;

export const BrowseHeader = styled.header<{ $terminal?: boolean }>`
  position: sticky;
  top: 0;
  z-index: 20;
  flex-shrink: 0;
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.body} 86%, transparent)`};
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 12%, transparent)`};

  > div {
    max-width: ${({ $terminal }) => ($terminal ? "none" : "800px")};
    min-height: ${({ $terminal }) => ($terminal ? "48px" : "60px")};
    margin: 0 auto;
    padding: 0 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  > div > span {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    font-size: 14px;
    color: ${({ theme }) => theme.colors?.primary};
  }

  > div > span > span[data-vt="header-crumb"] {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  a,
  button {
    flex-shrink: 0;
  }

  @media (max-width: 379px) {
    > div {
      box-sizing: border-box;
      padding: 6px 10px;
      gap: 4px;
      flex-wrap: wrap;
    }

    > div > span {
      flex: 1 0 auto;
      max-width: 100%;
      font-size: 12px;
    }
  }
`;

export const BrowseHeaderNav = styled.nav`
  position: relative;
  display: inline-grid;
  grid-template-columns: repeat(var(--browse-tab-count), 66px);
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 10%, transparent)`};
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.text[100]} 3.5%, transparent)`};

  a {
    position: relative;
    z-index: 1;
    box-sizing: border-box;
    width: 100%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 30px;
    padding: 4px 0;
    border-radius: 999px;
    font-size: 12.5px;
    white-space: nowrap;
    color: ${({ theme }) => theme.colors?.text[200]};
    text-decoration: none;
    transition: color 0.24s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
  }

  a:hover {
    color: ${({ theme }) => theme.colors?.text[100]};
  }

  a:active {
    transform: scale(0.96);
  }

  a[aria-current="page"] {
    color: ${({ theme }) => theme.colors?.primary};
  }

  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }
`;

export const NavIndicator = styled.span<{
  $left: number;
  $width: number;
  $visible: boolean;
}>`
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 0;
  z-index: 0;
  border-radius: 999px;
  pointer-events: none;
  width: ${({ $width }) => `${$width}px`};
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transform: translateX(${({ $left }) => `${$left}px`});
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.primary} 14%, transparent)`};
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 24%, transparent)`};
  box-shadow: 0 2px 10px -4px ${({ theme }) => `color-mix(in srgb, ${theme.colors?.primary} 30%, transparent)`};
  transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    width 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const PathCrumb = styled.span<{ $animate?: boolean }>`
  display: inline-block;
  ${({ $animate = true }) =>
    $animate &&
    css`
      animation: ${crumbEnter} 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
    `}

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const CrumbFoxLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: inherit;
  text-decoration: none;
  border-radius: 6px;
  padding: 4px 6px;
  margin: -4px -6px;
  cursor: pointer;
  touch-action: manipulation;
  transition: color 0.2s ease, background-color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.colors?.secondary};
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.secondary} 8%, transparent)`};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }
`;

export const RouteStage = styled.div<{ $animate?: boolean }>`
  ${({ $animate = true }) =>
    $animate &&
    css`
      animation: ${pageEnter} 0.34s cubic-bezier(0.22, 1, 0.36, 1) both;
    `}

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const TerminalStage = styled.div<{ $animate?: boolean }>`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  ${({ $animate = true }) =>
    $animate &&
    css`
      animation: ${pageEnter} 0.34s cubic-bezier(0.22, 1, 0.36, 1) both;
    `}

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const BrowseHeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;

  @media (max-width: 379px) {
    margin-left: auto;
    gap: 4px;

    > a,
    > button {
      min-height: 44px;
    }

    [data-vt="theme-toggle"] {
      width: 44px;
    }

    [data-vt="mode-switch"] {
      min-width: 0;
      padding-inline: 6px;
      gap: 4px;
      font-size: 12px;
    }
  }
`;

export const BrowseMain = styled.main<{ $terminal: boolean }>`
  box-sizing: border-box;
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 36px 20px 32px;
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  ${({ $terminal }) =>
    $terminal && `min-height: 0; max-width: none; padding: 0;`}

  ${ContactGallery} {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    width: 100%;
  }

  ${({ $terminal, theme }) =>
    !$terminal &&
    `
    ${AboutWrapper},
    ${ProjectsIntro},
    ${ProjectDesc} {
      font-family: ${SANS_FONT};
      font-weight: 400;
    }

    ${AboutWrapper} p {
      font-size: 15.5px;
      line-height: 1.75;
    }

    ${ProjectsIntro} {
      font-size: 15px;
      line-height: 1.7;
      color: ${theme.colors?.text[200]};
    }

    ${ProjectLayout} {
      --index-width: clamp(32px, 5vw, 44px);
      margin: 0;
      padding: 16px 0 22px;
      gap: 16px;
    }

    ${ProjectLayout}:first-child {
      padding-top: 0;
    }

    ${ProjectLayout} + ${ProjectLayout} {
      border-top: 1px solid color-mix(in srgb, ${theme.colors?.text[100]} 11%, transparent);
    }

    ${TextPanel} {
      gap: 3px;
    }

    ${ProjectTitle} {
      margin: 0;
    }

    ${ProjectDesc} {
      margin-left: var(--index-width);
      font-size: 15px;
      line-height: 1.8;
      max-width: none;
      text-wrap: balance;
      overflow-wrap: anywhere;
    }
  `}
`;

export const CraftLink = styled.a`
  display: grid;
  grid-template-columns: var(--index-width) minmax(0, 1fr) auto;
  align-items: center;
  min-height: 44px;
  color: inherit;
  font: 400 clamp(22px, 3.2vw, 25px) / 1.25 ${LIST_TITLE_FONT};
  letter-spacing: -0.025em;
  text-decoration: none;
  overflow-wrap: anywhere;

  span,
  small {
    font: 500 12px/1.5 ${MONO_FONT};
    letter-spacing: 0;
  }
  span {
    color: ${({ theme }) => theme.colors?.primary};
  }
  small {
    padding-left: 10px;
    color: ${({ theme }) => theme.colors?.text[200]};
    white-space: nowrap;
  }
  &:hover,
  &:focus-visible,
  &:hover small,
  &:focus-visible small {
    color: ${({ theme }) => theme.colors?.primary};
  }
  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 3px;
    border-radius: 3px;
  }
  @media (prefers-reduced-motion: no-preference) {
    &,
    small {
      transition: color 0.18s ease;
    }
  }
`;

export const BrowseAction = styled.button<{
  $pill?: boolean;
  $muted?: boolean;
  $icon?: boolean;
  $modeSwitch?: boolean;
}>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  min-height: ${({ $pill, $icon }) => ($pill || $icon ? "34px" : "38px")};
  min-width: ${({ $modeSwitch }) => ($modeSwitch ? "112px" : "0")};
  width: ${({ $icon }) => ($icon ? "34px" : "auto")};
  padding: ${({ $pill, $icon }) =>
    $icon ? "0" : $pill ? "0 13px" : "6px 10px"};
  border-radius: ${({ $pill, $icon }) => ($pill || $icon ? "999px" : "8px")};
  border: 1px solid
    ${({ $pill, $icon, theme }) =>
      $pill || $icon
        ? `color-mix(in srgb, ${theme.colors?.text[100]} 14%, transparent)`
        : "transparent"};
  font: inherit;
  font-size: 12.5px;
  line-height: 1.4;
  background: ${({ $pill, $icon, theme }) =>
    $pill || $icon
      ? `color-mix(in srgb, ${theme.colors?.text[100]} 4%, transparent)`
      : "transparent"};
  color: ${({ $muted, $pill, theme }) =>
    $muted
      ? theme.colors?.text[200]
      : $pill
      ? theme.colors?.text[100]
      : theme.colors?.primary};
  cursor: pointer;
  text-decoration: none;
  touch-action: manipulation;
  transition: color 0.22s ease, background-color 0.22s ease,
    border-color 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.22s ease;

  span[data-glyph] {
    display: inline-flex;
    align-items: center;
    color: ${({ theme }) => theme.colors?.primary};
    transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
  }

  span[data-theme-ripple] {
    position: absolute;
    inset: -1px;
    border-radius: 999px;
    border: 1.5px solid ${({ theme }) => theme.colors?.primary};
    pointer-events: none;
    animation: ${themeButtonRipple} 0.52s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  span[data-theme-icon] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
  }

  span[data-theme-glyph] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  span[data-theme-glyph="sun"] {
    animation: ${themeSunEnter} 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  }

  span[data-theme-glyph="moon"] {
    animation: ${themeMoonEnter} 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }

  &:hover:not(:disabled) {
    color: ${({ theme }) => theme.colors?.primary};
    background: ${({ $pill, $icon, theme }) =>
      $pill || $icon
        ? `color-mix(in srgb, ${theme.colors?.primary} 10%, transparent)`
        : `color-mix(in srgb, ${theme.colors?.text[100]} 6%, transparent)`};
    border-color: ${({ $pill, $icon, theme }) =>
      $pill || $icon
        ? `color-mix(in srgb, ${theme.colors?.primary} 38%, transparent)`
        : "transparent"};
    box-shadow: ${({ $pill, $icon, theme }) =>
      $pill || $icon
        ? `0 4px 14px -6px color-mix(in srgb, ${theme.colors?.primary} 35%, transparent)`
        : "none"};
    transform: translateY(-1px);
  }

  &:hover:not(:disabled) span[data-glyph="back"] {
    transform: translateX(-2px);
  }

  &:hover:not(:disabled) span[data-glyph="forward"] {
    transform: translateX(2px);
  }

  &:hover:not(:disabled) span[data-theme-icon] {
    transform: rotate(22deg) scale(1.08);
  }

  &:active:not(:disabled) {
    transform: translateY(0) scale(0.97);
  }

  &:disabled {
    color: ${({ theme }) => theme.colors?.text[300]};
    cursor: default;
  }

  @media (pointer: coarse) {
    min-height: 44px;
    min-width: ${({ $icon, $modeSwitch }) =>
      $icon ? "44px" : $modeSwitch ? "108px" : "auto"};
    width: ${({ $icon }) => ($icon ? "44px" : "auto")};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: color 0.15s ease, background-color 0.15s ease,
      border-color 0.15s ease;
    &:hover:not(:disabled),
    &:active:not(:disabled),
    &:hover:not(:disabled) span[data-glyph],
    &:hover:not(:disabled) span[data-theme-icon] {
      transform: none;
    }
    span[data-theme-glyph="sun"],
    span[data-theme-glyph="moon"],
    span[data-theme-ripple] {
      animation: none;
    }
    span[data-theme-ripple] {
      display: none;
    }
  }
`;

export const LocaleSwitch = styled.button`
  position: relative;
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  box-sizing: border-box;
  height: 34px;
  min-width: 66px;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 14%, transparent)`};
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.text[100]} 4%, transparent)`};
  font-family: ${MONO_FONT};
  font-size: 11.5px;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
  transition: border-color 0.2s ease, background-color 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    border-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 38%, transparent)`};
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 6%, transparent)`};
  }

  &:active {
    transform: scale(0.97);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    height: 44px;
    min-width: 74px;
    font-size: 12px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: border-color 0.15s ease, background-color 0.15s ease;
    &:active {
      transform: none;
    }
  }
`;

export const LocaleSwitchThumb = styled.span<{ $activeRight: boolean }>`
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 3px;
  width: calc(50% - 3px);
  border-radius: 999px;
  pointer-events: none;
  box-sizing: border-box;
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.primary} 15%, transparent)`};
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 28%, transparent)`};
  box-shadow: 0 2px 8px -3px ${({ theme }) => `color-mix(in srgb, ${theme.colors?.primary} 32%, transparent)`};
  transform: translateX(
    ${({ $activeRight }) => ($activeRight ? "100%" : "0%")}
  );
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.2s ease, border-color 0.2s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const LocaleSwitchOption = styled.span<{ $active: boolean }>`
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  color: ${({ $active, theme }) =>
    $active ? theme.colors?.primary : theme.colors?.text[300]};
  transition: color 0.22s ease;

  ${LocaleSwitch}:hover & {
    color: ${({ $active, theme }) =>
      $active ? theme.colors?.primary : theme.colors?.text[100]};
  }
`;

export const LocaleInk = styled.div<{ $animate?: boolean; $delayMs?: number }>`
  ${({ $animate, $delayMs = 0 }) =>
    $animate &&
    css`
      -webkit-mask-image: linear-gradient(
        90deg,
        #000 0%,
        #000 42%,
        transparent 58%,
        transparent 100%
      );
      mask-image: linear-gradient(
        90deg,
        #000 0%,
        #000 42%,
        transparent 58%,
        transparent 100%
      );
      -webkit-mask-size: 260% 100%;
      mask-size: 260% 100%;
      -webkit-mask-repeat: no-repeat;
      mask-repeat: no-repeat;
      animation: ${localeInkReveal} 0.32s cubic-bezier(0.22, 1, 0.36, 1)
        ${$delayMs}ms both;
    `}

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    -webkit-mask-image: none;
    mask-image: none;
  }
`;

export const BrowseNav = styled.nav`
  position: fixed;
  z-index: 30;
  left: 0;
  right: 0;
  bottom: 0;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.body} 90%, transparent)`};
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-top: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 10%, transparent)`};

  > div {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--browse-tab-count), minmax(0, 1fr));
    max-width: 800px;
    margin: 0 auto;
  }
  a {
    position: relative;
    box-sizing: border-box;
    min-height: 54px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 4px;
    font-size: 13px;
    white-space: nowrap;
    color: ${({ theme }) => theme.colors?.text[200]};
    text-decoration: none;
    touch-action: manipulation;
    transition: color 0.24s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
  }
  a:active {
    transform: scale(0.94);
  }
  a[aria-current="page"] {
    color: ${({ theme }) => theme.colors?.primary};
  }
  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: -4px;
  }
`;

export const MobileNavIndicator = styled.span<{
  $index: number;
  $visible: boolean;
}>`
  position: absolute;
  top: 0;
  left: 0;
  width: calc(100% / var(--browse-tab-count));
  height: 2px;
  pointer-events: none;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transform: translateX(${({ $index }) => `${$index * 100}%`});
  transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;

  &::after {
    content: "";
    display: block;
    width: 36px;
    height: 2px;
    margin: 0 auto;
    border-radius: 999px;
    background: ${({ theme }) => theme.colors?.primary};
    box-shadow: 0 0 10px ${({ theme }) => theme.colors?.primary};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const ReadingProgress = styled.div<{ $progress: number }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 40;
  pointer-events: none;

  &::after {
    content: "";
    display: block;
    height: 100%;
    width: 100%;
    transform-origin: left center;
    transform: scaleX(${({ $progress }) => $progress});
    background: linear-gradient(
      90deg,
      ${({ theme }) => theme.colors?.primary},
      ${({ theme }) => theme.colors?.secondary}
    );
    transition: transform 0.1s linear;
  }
`;

export const BrowseFooter = styled.footer`
  margin-top: auto;
  padding-top: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors?.text[300]};

  a {
    display: inline-flex;
    align-items: center;
    min-height: 36px;
    color: ${({ theme }) => theme.colors?.text[200]};
    text-decoration: none;
    transition: color 0.15s ease;
  }

  a:hover {
    color: ${({ theme }) => theme.colors?.primary};
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }
`;

export const BrowseHeading = styled.header<{ $zh?: boolean }>`
  margin-bottom: 28px;

  h1 {
    margin: 0;
    font-family: ${SANS_FONT};
    font-size: clamp(1.75rem, 3.2vw, 2rem);
    font-weight: 700;
    letter-spacing: -0.025em;
    line-height: 1.25;
    color: ${({ theme }) => theme.colors?.text[100]};
  }

  p {
    position: relative;
    margin: 12px 0 0;
    padding: 1px 0 1px 14px;
    font-family: ${SERIF_FONT};
    font-size: 15px;
    font-weight: 400;
    font-style: ${({ $zh }) => ($zh ? "normal" : "italic")};
    letter-spacing: ${({ $zh }) => ($zh ? "0.08em" : "0.01em")};
    line-height: 1.75;
    color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 74%, transparent)`};
  }

  p::before {
    content: "";
    position: absolute;
    left: 0;
    top: 5px;
    bottom: 5px;
    width: 2px;
    border-radius: 999px;
    background: ${({ theme }) =>
      `linear-gradient(180deg, color-mix(in srgb, ${theme.colors?.primary} 78%, transparent), color-mix(in srgb, ${theme.colors?.primary} 28%, transparent))`};
  }
`;

export const SectionDivider = styled.hr`
  margin: 28px 0 24px;
  border: 0;
  border-top: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 12%, transparent)`};
`;

export const BlogSearchRow = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  margin-bottom: 14px;
  padding: 0 12px;
  min-height: 44px;
  border-radius: 999px;
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 14%, transparent)`};
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.text[100]} 3.5%, transparent)`};
  transition: border-color 0.2s ease, background-color 0.2s ease,
    box-shadow 0.2s ease;

  &:focus-within {
    border-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 60%, transparent)`};
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 5%, transparent)`};
    box-shadow: 0 0 0 3px
      ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors?.primary} 12%, transparent)`};
  }
`;

export const BlogSearchPrompt = styled.span`
  flex-shrink: 0;
  margin-right: 8px;
  font-family: ${MONO_FONT};
  font-size: 13px;
  color: ${({ theme }) => theme.colors?.primary};
  user-select: none;
`;

export const BlogSearchInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors?.text[100]};
  font-family: ${MONO_FONT};
  font-size: 14px;
  line-height: 1.4;

  &::placeholder {
    color: ${({ theme }) => theme.colors?.text[300]};
  }

  &:focus-visible {
    outline: none;
  }
`;

export const BlogSearchClear = styled.button`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  min-height: 32px;
  margin-right: -4px;
  padding: 0 6px;
  border-radius: 999px;
  background: transparent;
  color: ${({ theme }) => theme.colors?.text[200]};
  font-family: ${MONO_FONT};
  font-size: 13px;
  cursor: pointer;
  touch-action: manipulation;
  transition: color 0.15s ease, background-color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.colors?.primary};
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 8%, transparent)`};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    min-width: 44px;
    min-height: 44px;
  }
`;

export const CategoryBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-bottom: 20px;
  border-bottom: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 12%, transparent)`};

  @media (max-width: 640px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding: 6px 20px 14px;
    margin: -6px -20px 0;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior-x: contain;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

export const CategoryPill = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 6px;
  box-sizing: border-box;
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid
    ${({ $active, theme }) =>
      $active
        ? theme.colors?.primary
        : `color-mix(in srgb, ${theme.colors?.text[100]} 14%, transparent)`};
  background: ${({ $active, theme }) =>
    $active
      ? `color-mix(in srgb, ${theme.colors?.primary} 14%, transparent)`
      : "transparent"};
  color: ${({ $active, theme }) =>
    $active ? theme.colors?.primary : theme.colors?.text[200]};
  font-family: ${MONO_FONT};
  font-size: 12.5px;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
  transition: color 0.18s ease, border-color 0.18s ease,
    background-color 0.18s ease, transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);

  span {
    opacity: 0.72;
    font-size: 11.5px;
  }

  &:hover {
    color: ${({ theme }) => theme.colors?.primary};
    border-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 50%, transparent)`};
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0) scale(0.97);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    min-height: 44px;
  }
`;

export const ArticleList = styled.div`
  a {
    display: block;
    padding: 20px 14px;
    margin: 0 -14px;
    border-radius: 8px;
    text-decoration: none;
    color: ${({ theme }) => theme.colors?.text[100]};
    border-bottom: 1px solid
      ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors?.text[100]} 10%, transparent)`};
    touch-action: manipulation;
    transition: background-color 0.22s ease,
      transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
  }
  a:hover {
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 4.5%, transparent)`};
  }
  a:active {
    transform: scale(0.995);
  }
  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }
  a:hover h2 {
    color: ${({ theme }) => theme.colors?.primary};
  }
  a:hover h2 span {
    transform: translateX(4px);
  }
  h2 {
    font-family: ${SANS_FONT};
    font-size: 17.5px;
    font-weight: 600;
    line-height: 1.55;
    overflow-wrap: anywhere;
    transition: color 0.15s ease;
  }
  h2 span {
    display: inline-block;
    font-family: ${MONO_FONT};
    color: ${({ theme }) => theme.colors?.primary};
    margin-right: 8px;
    transition: transform 0.15s ease;
  }
`;

export const ArticleMeta = styled.div`
  margin-top: 8px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-family: ${MONO_FONT};
  font-size: 12px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors?.text[200]};
`;

export const ArticleTag = styled.span`
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  color: ${({ theme }) => theme.colors?.text[200]};
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.text[100]} 7%, transparent)`};
  border: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 10%, transparent)`};
`;

export const ListFooter = styled.div`
  padding: 24px 0 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  p {
    color: ${({ theme }) => theme.colors?.text[200]};
    font-size: 12px;
  }
  button {
    min-width: 180px;
    border-radius: 999px;
    border: 1px solid
      ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors?.text[100]} 14%, transparent)`};
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 4%, transparent)`};
  }
`;

export const BrowseState = styled.div`
  padding: 36px 0;
  line-height: 1.8;
  color: ${({ theme }) => theme.colors?.text[200]};
`;

export const ReaderHeader = styled.header`
  margin-bottom: 32px;
  h1 {
    font-family: ${SANS_FONT};
    margin: 20px 0 12px;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
  p {
    font-size: 12px;
    line-height: 1.8;
    color: ${({ theme }) => theme.colors?.text[200]};
  }
  > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }
`;

export const ArticleBody = styled.div`
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
    "Microsoft YaHei", sans-serif;
  font-size: 17px;
  line-height: 1.85;
  font-weight: 400;
  overflow-wrap: anywhere;
  color: ${({ theme }) => theme.colors?.text[100]};
  > * + * {
    margin-top: 1.2em;
  }
  h1,
  h2,
  h3,
  h4 {
    font-weight: 700;
    line-height: 1.6;
    margin-top: 1.8em;
    scroll-margin-top: 80px;
  }
  h1,
  h2 {
    font-size: 1.3em;
  }
  h3,
  h4 {
    font-size: 1.1em;
  }
  strong {
    font-weight: 700;
  }
  ul,
  ol {
    padding-left: 1.5em;
  }
  li + li {
    margin-top: 0.5em;
  }
  li > p + p {
    margin-top: 0.75em;
  }
  a {
    color: ${({ theme }) => theme.colors?.primary};
    text-underline-offset: 3px;
  }
  img {
    max-width: 100%;
    height: auto;
    border-radius: 3px;
  }
  blockquote {
    border-left: 3px solid ${({ theme }) => theme.colors?.primary};
    padding: 12px 16px;
    border-radius: 0 8px 8px 0;
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 5%, transparent)`};
    color: ${({ theme }) => theme.colors?.text[200]};
  }
  pre {
    max-width: 100%;
    box-sizing: border-box;
    padding: 16px 18px;
    border-radius: 8px;
    border: 1px solid
      ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors?.text[100]} 12%, transparent)`};
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 4%, transparent)`};
    overflow-x: auto;
    font-size: 13px;
    line-height: 1.7;
  }
  code {
    font-family: "IBM Plex Mono", monospace;
    font-size: 0.85em;
  }
  :not(pre) > code {
    padding: 2px 6px;
    border-radius: 4px;
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 8%, transparent)`};
  }
  table {
    display: block;
    max-width: 100%;
    overflow-x: auto;
    border-collapse: collapse;
    font-size: 14px;
  }
  th,
  td {
    padding: 8px 12px;
    border: 1px solid
      ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors?.text[100]} 14%, transparent)`};
    min-width: 80px;
  }
  th {
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 5%, transparent)`};
    font-weight: 600;
  }
  hr {
    border-top: 1px solid
      ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors?.text[100]} 12%, transparent)`};
    margin: 2em 0;
  }
`;

export const ReaderFooter = styled.footer`
  margin-top: 48px;
  padding-top: 16px;
  border-top: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 12%, transparent)`};
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
`;

export const BackToTopButton = styled(BrowseAction)<{ $visible: boolean }>`
  position: fixed;
  right: max(20px, env(safe-area-inset-right, 0px));
  bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  z-index: 25;
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.body} 88%, transparent)`};
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: ${({ $visible }) => ($visible ? "auto" : "none")};
  transform: ${({ $visible }) =>
    $visible ? "translateY(0)" : "translateY(8px)"};
  box-shadow: 0 8px 24px -10px rgba(0, 0, 0, 0.35);

  @media (max-width: 767px) {
    bottom: calc(74px + env(safe-area-inset-bottom, 0px));
  }
`;
