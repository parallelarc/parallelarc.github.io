import React, { useState } from "react";
import { FaEnvelope, FaGithub, FaSteam, FaXTwitter } from "react-icons/fa6";
import { SiXiaohongshu } from "react-icons/si";
import styled from "styled-components";
import {
  ContactGallery,
  ContactGalleryItem,
  GalleryCaption,
  ProjectsIntro,
  CmdDesc,
  CmdLink,
  CmdList,
  HelpWrapper,
} from "../../components/styles/Commands.styled";
import PhotoViewer from "../../components/PhotoViewer";
import SteamMosaic from "../../components/SteamMosaic";
import {
  getSiteData,
  type ContactKind,
  type ProjectImage,
} from "../../content/siteData";
import { useI18n } from "../../i18n";

const IconBubble = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: 0.65rem;
  vertical-align: middle;

  svg {
    width: 1.1rem;
    height: 1.1rem;
    display: block;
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

function Contact({ showIntro = true }: { showIntro?: boolean } = {}) {
  const { locale, t } = useI18n();
  const contact = getSiteData(locale).contact;
  const [album, setAlbum] = useState<{
    title: string;
    photos: ProjectImage[];
    initialIndex: number;
  } | null>(null);

  return (
    <HelpWrapper data-testid="contact">
      {showIntro && <ProjectsIntro>{contact.intro}</ProjectsIntro>}
      {contact.items.map(({ kind, title, url, desc, gallery }) => {
        const Icon = CONTACT_ICONS[kind];

        return (
          <div key={kind}>
            <CmdList>
              <IconBubble aria-hidden="true">
                <Icon />
              </IconBubble>
              <CmdLink href={url} target="_blank" rel="noopener noreferrer">
                {title}
              </CmdLink>
              {desc && <CmdDesc> – {desc}</CmdDesc>}
            </CmdList>
            {kind === "steam" ? (
              <SteamMosaic
                title={title}
                fallbackGallery={gallery}
                onOpenFallback={index => {
                  if (!gallery) return;
                  setAlbum({
                    title,
                    photos: gallery.map(item => ({
                      ...item,
                      id: item.src,
                    })),
                    initialIndex: index,
                  });
                }}
              />
            ) : (
              gallery && (
                <ContactGallery
                  aria-label={t.contact.collectionPreviewAria(title)}
                >
                  {gallery.map((image, index) => (
                    <ContactGalleryItem
                      as="button"
                      type="button"
                      aria-label={t.contact.openCollectionAria(title)}
                      key={image.src}
                      onClick={() =>
                        setAlbum({
                          title,
                          photos: gallery.map(item => ({
                            ...item,
                            id: item.src,
                          })),
                          initialIndex: index,
                        })
                      }
                    >
                      <img
                        src={image.src}
                        alt={image.alt}
                        loading="lazy"
                        decoding="async"
                      />
                      <GalleryCaption aria-hidden="true">
                        {t.contact.clickToInspect}
                      </GalleryCaption>
                    </ContactGalleryItem>
                  ))}
                </ContactGallery>
              )
            )}
          </div>
        );
      })}

      {album && <PhotoViewer {...album} onClose={() => setAlbum(null)} />}
    </HelpWrapper>
  );
}

export default Contact;
