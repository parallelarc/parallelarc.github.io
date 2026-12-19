import About from "./about";
import Contact from "./contact";
import Projects from "./projects";
import Uses from "./uses";
import Welcome from "./welcome";
import Blog from "./blog";
import Clear from "./clear";
import Fox from "./fox";
import Help from "./help";
import type { Command } from "../types/command";

export const commands: Command[] = [
  {
    name: "about",
    description: "about me",
    component: About,
  },
  {
    name: "contact",
    description: "feel free to reach out",
    component: Contact,
  },
  {
    name: "craft",
    description: "things I've made, in no particular order",
    acceptsArgs: true,
    component: Projects,
  },
  {
    name: "uses",
    description: "gear, software, board games, and waifus",
    component: Uses,
  },
  {
    name: "welcome",
    description: "display hero section",
    component: Welcome,
  },
  {
    name: "blogs",
    description: "open blog interface",
    acceptsArgs: true, // Support: `blog search term` or `blog tag:xxx`
    component: Blog,
  },
  {
    name: "fox",
    description: "open the fox gallery",
    component: Fox,
  },
  {
    name: "help",
    description: "list available commands",
    component: Help,
  },
  {
    name: "clear",
    description: "clear the terminal",
    component: Clear,
  },
];
