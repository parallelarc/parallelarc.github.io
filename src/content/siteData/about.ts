import type { AboutContent } from "./types";
import { BLOG_AUTHOR } from "./blog.mjs";

export const ABOUT_CONTENT: AboutContent = {
  displayName: BLOG_AUTHOR,
  introPrefix: "Hi, my name is",
  paragraphs: [
    "Currently an Algorithm & Infrastructure Architect at an energy quant firm, building the next-generation automated trading system.",
    "Previously a researcher at IIIS, Tsinghua University. I also collaborated with Xiaomi Auto, Li Auto, and Horizon Robotics.",
  ],
};
