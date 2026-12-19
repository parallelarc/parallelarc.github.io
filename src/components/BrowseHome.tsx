import React, { Fragment, useState } from "react";
import { FaEnvelope, FaGithub, FaSteam, FaXTwitter } from "react-icons/fa6";
import { SiXiaohongshu } from "react-icons/si";
import styled, { keyframes } from "styled-components";
import {
  getSiteData,
  type ContactKind,
  type ProjectImage,
} from "../content/siteData";
import type { BrowseNavigation } from "../hooks/useBrowseNavigation";
import { useI18n } from "../i18n";
import type { Locale } from "../stores/localeStore";
import type { BlogPost } from "../types/github";
import { formatDate } from "../utils/github";
import { articlePath, pagePaths } from "../utils/pagePaths";
import PhotoViewer from "./PhotoViewer";
import SteamMosaic from "./SteamMosaic";
import { LocaleInk } from "./styles/Mobile.styled";
import {
  SteamMosaicSection,
  SteamWallFrame,
} from "./styles/SteamMosaic.styled";

const SANS_FONT =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif';
const MONO_FONT =
  '"IBM Plex Mono", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", monospace';

const nameFlow = keyframes`
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
`;

const HomeContainer = styled.div`
  padding-top: 8px;
`;

const GreetingHeading = styled.h1`
  font-family: ${SANS_FONT};
  font-size: clamp(30px, 4.8vw, 40px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.24;
  color: ${({ theme }) => (theme.name === "light" ? "#0f172a" : "#e2e8f0")};
`;

const FlowingName = styled.span`
  display: inline-block;
  white-space: nowrap;
  background: ${({ theme }) =>
    theme.name === "light"
      ? "linear-gradient(120deg, #c2410c, #b45309, #0f766e, #1d4ed8, #6d28d9, #c2410c)"
      : "linear-gradient(120deg, #ff6b6b, #f7b733, #05ce91, #38bdf8, #a78bfa, #ff6b6b)"};
  background-size: 260% 260%;
  color: transparent;
  -webkit-background-clip: text;
  background-clip: text;
  animation: ${nameFlow} 9s ease infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const BioParagraphs = styled.div`
  margin-top: 24px;
  max-width: 60ch;
  display: flex;
  flex-direction: column;
  gap: 14px;
  font-family: ${SANS_FONT};
  font-size: 15.5px;
  font-weight: 400;
  line-height: 1.85;
  color: ${({ theme }) => theme.colors?.text[200]};
`;

const KeyPhrase = styled.span`
  color: ${({ theme }) => (theme.name === "light" ? "#0f172a" : "#e2e8f0")};
  font-weight: 500;
`;

const SocialSection = styled.section`
  margin-top: 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  @media (min-width: 640px) {
    flex-direction: row;
    align-items: center;
    gap: 16px;
  }
`;

const SocialLabel = styled.p`
  flex-shrink: 0;
  font-family: ${MONO_FONT};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors?.text[300]};
`;

const SocialRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-left: -8px;

  @media (min-width: 640px) {
    margin-left: 0;
  }
`;

const SocialLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  min-height: 34px;
  padding: 5px 10px;
  border-radius: 8px;
  color: ${({ theme }) => theme.colors?.text[200]};
  font-family: ${SANS_FONT};
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.25;
  text-decoration: none;
  touch-action: manipulation;
  transition: color 0.18s ease, background-color 0.18s ease;

  svg {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    opacity: 0.82;
    transition: opacity 0.18s ease;
  }

  &:hover {
    color: ${({ theme }) => theme.colors?.primary};
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 8%, transparent)`};

    svg {
      opacity: 1;
    }
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    min-height: 44px;
    padding: 8px 12px;
  }
`;

const HomeSection = styled.section`
  margin-top: 48px;

  @media (max-width: 639px) {
    margin-top: 38px;
  }
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const SectionEyebrow = styled.h2`
  flex-shrink: 0;
  font-family: ${MONO_FONT};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.colors?.text[300]};

  span {
    color: ${({ theme }) => theme.colors?.primary};
  }
`;

const SectionRule = styled.span`
  flex: 1;
  height: 1px;
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors?.text[100]} 11%, transparent)`};
`;

const SectionMoreLink = styled.a`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  font-family: ${MONO_FONT};
  font-size: 12px;
  color: ${({ theme }) => theme.colors?.text[200]};
  text-decoration: none;
  transition: color 0.16s ease;

  &:hover {
    color: ${({ theme }) => theme.colors?.primary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
    border-radius: 4px;
  }
`;

const RecentList = styled.div`
  display: flex;
  flex-direction: column;
`;

const RecentPostLink = styled.a`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin: 0 -12px;
  padding: 12px;
  border-radius: 8px;
  border-bottom: 1px solid
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 9%, transparent)`};
  color: ${({ theme }) => theme.colors?.text[100]};
  text-decoration: none;
  touch-action: manipulation;
  transition: background-color 0.18s ease, color 0.18s ease;

  &:last-child {
    border-bottom: 0;
  }

  &:hover {
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.text[100]} 4%, transparent)`};

    .recent-title {
      color: ${({ theme }) => theme.colors?.primary};
    }

    .recent-arrow {
      transform: translateX(3px);
    }
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }

  @media (max-width: 520px) {
    flex-direction: column;
    gap: 4px;
  }
`;

const RecentTitleGroup = styled.span`
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;

  .recent-arrow {
    flex-shrink: 0;
    font-family: ${MONO_FONT};
    color: ${({ theme }) => theme.colors?.primary};
    transition: transform 0.16s ease;
  }

  .recent-title {
    font-family: ${SANS_FONT};
    font-size: 15px;
    font-weight: 500;
    line-height: 1.5;
    overflow-wrap: anywhere;
    transition: color 0.16s ease;
  }
`;

const RecentDate = styled.time`
  flex-shrink: 0;
  font-family: ${MONO_FONT};
  font-size: 12px;
  color: ${({ theme }) => theme.colors?.text[300]};

  @media (max-width: 520px) {
    padding-left: 16px;
  }
`;

const FullWidthSteamWrap = styled.div`
  ${SteamMosaicSection} {
    margin-top: 0;
    max-width: 100%;
  }

  ${SteamWallFrame} {
    border-radius: 12px;
    box-shadow: ${({ theme }) =>
      theme.name === "light"
        ? "0 18px 36px -22px rgba(15, 23, 42, 0.34), 0 0 0 1px rgba(15, 23, 42, 0.08)"
        : "0 18px 40px -22px rgba(0, 0, 0, 0.72)"};
  }
`;

const CONTACT_ICONS: Record<
  ContactKind,
  React.ComponentType<{ size?: number }>
> = {
  email: FaEnvelope,
  github: FaGithub,
  x: FaXTwitter,
  xiaohongshu: SiXiaohongshu,
  steam: FaSteam,
};

const BIO_HIGHLIGHTS: Record<Locale, string[]> = {
  "zh-CN": ["算法与基建架构师", "下一代自动化交易系统", "清华叉院", "赛博飞升"],
  en: [
    "Algorithm & Infrastructure Architect",
    "next-generation automated trading system",
    "IIIS, Tsinghua University",
    "cybernetic ascension",
  ],
};

function renderWithHighlights(
  text: string,
  phrases: string[]
): React.ReactNode {
  if (phrases.length === 0) return text;
  const escaped = phrases.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`(${escaped.join("|")})`, "g");
  const parts = text.split(pattern);
  return parts.map((part, index) =>
    phrases.includes(part) ? (
      <KeyPhrase key={index}>{part}</KeyPhrase>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    )
  );
}

function BrowseHome({
  posts,
  follow,
}: {
  posts: BlogPost[];
  follow: BrowseNavigation["follow"];
}) {
  const { locale, switchCount, t } = useI18n();
  const { welcome, about, contact } = getSiteData(locale);
  const [album, setAlbum] = useState<{
    title: string;
    photos: ProjectImage[];
    initialIndex: number;
  } | null>(null);

  const steamItem = contact.items.find(item => item.kind === "steam");
  const recentPosts = posts.slice(0, 3);
  const highlights = BIO_HIGHLIGHTS[locale];
  const animateInk = switchCount > 0;

  return (
    <HomeContainer data-testid="welcome">
      <LocaleInk key={`hero-${locale}`} $animate={animateInk} $delayMs={0}>
        <GreetingHeading>
          {t.home.heroPrefix}
          <FlowingName>{about.displayName}</FlowingName>
          {t.home.heroSuffix}
        </GreetingHeading>
      </LocaleInk>

      <LocaleInk key={`bio-${locale}`} $animate={animateInk} $delayMs={35}>
        <BioParagraphs data-testid="about">
          {about.paragraphs.map(paragraph => (
            <p key={paragraph}>{renderWithHighlights(paragraph, highlights)}</p>
          ))}
          <p>{renderWithHighlights(welcome.philosophy, highlights)}</p>
        </BioParagraphs>
      </LocaleInk>

      <SocialSection aria-label={t.home.findMeOn} data-testid="contact">
        <SocialLabel lang="en" translate="no" className="notranslate">
          {t.home.findMeOn}
        </SocialLabel>
        <SocialRow>
          {contact.items.map(({ kind, title, url }) => {
            const Icon = CONTACT_ICONS[kind];
            return (
              <SocialLink
                key={kind}
                href={url}
                target={kind === "email" ? undefined : "_blank"}
                rel={kind === "email" ? undefined : "noopener noreferrer"}
              >
                <Icon aria-hidden="true" />
                <span>{title}</span>
              </SocialLink>
            );
          })}
        </SocialRow>
      </SocialSection>

      {recentPosts.length > 0 && (
        <HomeSection aria-label={t.home.recentWriting}>
          <LocaleInk
            key={`writing-head-${locale}`}
            $animate={animateInk}
            $delayMs={60}
          >
            <SectionHeader>
              <SectionEyebrow>
                <span>01</span> / {t.home.recentWriting}
              </SectionEyebrow>
              <SectionRule aria-hidden="true" />
              <SectionMoreLink
                href={pagePaths.blogs}
                onClick={event => follow(event, pagePaths.blogs)}
              >
                {t.home.allPostsLink}
              </SectionMoreLink>
            </SectionHeader>
          </LocaleInk>
          <RecentList>
            {recentPosts.map(post => (
              <RecentPostLink
                key={post.number}
                href={articlePath(post.number)}
                onClick={event => follow(event, articlePath(post.number))}
              >
                <RecentTitleGroup>
                  <span className="recent-arrow" aria-hidden="true">
                    ›
                  </span>
                  <span className="recent-title">{post.title}</span>
                </RecentTitleGroup>
                <RecentDate dateTime={post.createdAt}>
                  {formatDate(post.createdAt)}
                </RecentDate>
              </RecentPostLink>
            ))}
          </RecentList>
        </HomeSection>
      )}

      {steamItem && (
        <HomeSection aria-label={t.steam.galleryAria}>
          <LocaleInk
            key={`playing-head-${locale}`}
            $animate={animateInk}
            $delayMs={75}
          >
            <SectionHeader>
              <SectionEyebrow>
                <span>{recentPosts.length > 0 ? "02" : "01"}</span> /{" "}
                {t.home.recentlyPlaying}
              </SectionEyebrow>
              <SectionRule aria-hidden="true" />
              <SectionMoreLink
                href={steamItem.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {steamItem.title} ↗
              </SectionMoreLink>
            </SectionHeader>
          </LocaleInk>
          <FullWidthSteamWrap>
            <SteamMosaic
              title={steamItem.title}
              fallbackGallery={steamItem.gallery}
              onOpenFallback={index => {
                if (!steamItem.gallery) return;
                setAlbum({
                  title: steamItem.title,
                  photos: steamItem.gallery.map(item => ({
                    ...item,
                    id: item.src,
                  })),
                  initialIndex: index,
                });
              }}
            />
          </FullWidthSteamWrap>
        </HomeSection>
      )}

      {album && <PhotoViewer {...album} onClose={() => setAlbum(null)} />}
    </HomeContainer>
  );
}

export default BrowseHome;
