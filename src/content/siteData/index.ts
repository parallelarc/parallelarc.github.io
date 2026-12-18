import type { Locale } from "../../stores/localeStore";
import { ABOUT_CONTENT } from "./about";
import { CONTACT_CONTENT } from "./contact";
import { FOX_CONTENT } from "./fox";
import { PROJECTS_CONTENT } from "./projects";
import { WELCOME_CONTENT } from "./welcome";
import {
  ABOUT_CONTENT_ZH,
  CONTACT_CONTENT_ZH,
  FOX_CONTENT_ZH,
  PROJECTS_CONTENT_ZH,
  WELCOME_CONTENT_ZH,
} from "./zh";

export * from "./types";
export { ABOUT_CONTENT } from "./about";
export { CONTACT_CONTENT } from "./contact";
export { FOX_CONTENT } from "./fox";
export { PROJECTS_CONTENT } from "./projects";
export { WELCOME_CONTENT } from "./welcome";

const SITE_DATA = {
  en: {
    about: ABOUT_CONTENT,
    contact: CONTACT_CONTENT,
    fox: FOX_CONTENT,
    projects: PROJECTS_CONTENT,
    welcome: WELCOME_CONTENT,
  },
  "zh-CN": {
    about: ABOUT_CONTENT_ZH,
    contact: CONTACT_CONTENT_ZH,
    fox: FOX_CONTENT_ZH,
    projects: PROJECTS_CONTENT_ZH,
    welcome: WELCOME_CONTENT_ZH,
  },
} as const;

export function getSiteData(locale: Locale) {
  return SITE_DATA[locale];
}
