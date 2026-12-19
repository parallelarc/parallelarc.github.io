export interface AboutContent {
  displayName: string;
  introPrefix: string;
  introSuffix?: string;
  paragraphs: string[];
}

export interface WelcomeContent {
  headline: string;
  intro: string;
  philosophy: string;
  exploreCommand: string;
  tryCommands: string[];
}

export interface ProjectImage {
  id: string;
  src: string;
  thumbSrc?: string;
  thumbPosition?: string;
  alt: string;
}

export interface ProjectAlbumGroup {
  id: string;
  title: string;
  imageIds: string[];
}

export interface ProjectItem {
  id: number;
  title: string;
  desc: string;
  url: string;
  previewImageIds?: string[];
  albumGroups?: ProjectAlbumGroup[];
}

export interface ProjectsContent {
  intro: string;
  images: ProjectImage[];
  items: ProjectItem[];
}

export type ContactKind = "email" | "github" | "x" | "xiaohongshu" | "steam";

export interface ContactGalleryImage {
  src: string;
  alt: string;
}

export interface ContactItem {
  kind: ContactKind;
  title: string;
  url: string;
  desc?: string;
  gallery?: ContactGalleryImage[];
}

export interface ContactContent {
  intro: string;
  items: ContactItem[];
}

export interface FoxPhoto extends ProjectImage {
  caption?: string;
  tag?: string;
  width?: number;
  height?: number;
}

export interface FoxContent {
  title: string;
  intro: string;
  photos: FoxPhoto[];
}

export interface UsesItem {
  id: string;
  name: string;
  fullName?: string;
  url: string;
  meta?: string;
}

export interface UsesCategory {
  id: string;
  title: string;
  items: UsesItem[];
}

export interface UsesContent {
  intro: string;
  categories: UsesCategory[];
}
