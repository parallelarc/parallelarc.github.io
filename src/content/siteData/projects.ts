import type { ProjectsContent } from "./types";

export const PROJECTS_CONTENT: ProjectsContent = {
  intro: "Some things I've made, and moments they passed through.",
  images: [
    {
      id: "husky",
      src: "/profile-media/project_vbot/husky.webp",
      thumbSrc: "/profile-media/project_vbot/thumbs/husky.webp",
      alt: "A dog sitting beside Vbot in the snow",
    },
    {
      id: "labrador",
      src: "/profile-media/project_vbot/labrador.webp",
      thumbSrc: "/profile-media/project_vbot/thumbs/labrador.webp",
      alt: "A dog sitting beside Vbot on the grass",
    },
    {
      id: "peafowl",
      src: "/profile-media/project_vbot/peafowl.webp",
      thumbSrc: "/profile-media/project_vbot/thumbs/peafowl.webp",
      alt: "A shop entrance decorated with stuffed animals",
    },
    {
      id: "branchestower",
      src: "/profile-media/project_vbot/branchestower.webp",
      thumbSrc: "/profile-media/project_vbot/thumbs/branchestower.webp",
      alt: "A building across a pond, framed by bare branches",
    },
    {
      id: "deer",
      src: "/profile-media/project_vbot/deer.webp",
      thumbSrc: "/profile-media/project_vbot/thumbs/deer.webp",
      alt: "A deer beside Vbot among trees in the snow",
    },
    {
      id: "dessert",
      src: "/profile-media/project_vbot/dessert.webp",
      thumbSrc: "/profile-media/project_vbot/thumbs/dessert.webp",
      alt: "A dessert stand and a Vbot-branded cookie",
    },
    {
      id: "marmot",
      src: "/profile-media/project_vbot/marmot.webp",
      thumbSrc: "/profile-media/project_vbot/thumbs/marmot.webp",
      alt: "A marmot standing in an indoor enclosure",
    },
    {
      id: "staff",
      src: "/profile-media/project_vbot/staff.webp",
      thumbSrc: "/profile-media/project_vbot/thumbs/staff.webp",
      thumbPosition: "50% 12%",
      alt: "A dog beside a badge marked Staff",
    },
    {
      id: "avatar",
      src: "/profile-media/project_vbot/avatar.webp",
      thumbSrc: "/profile-media/project_vbot/thumbs/avatar.webp",
      thumbPosition: "50% 10%",
      alt: "Vbot beside two people in the snow, with a screen showing the same scene below",
    },
  ],
  items: [
    {
      id: 4,
      title: "Menderbug",
      desc: "In Hollow Knight, Menderbug quietly repairs the Hallownest signs players smash along the way. Inspired by that reassuring presence, this self-hosted friend steps in when called upon to review PRs for bugs and resolve project issues.",
      url: "https://github.com/parallelarc/menderbug",
    },
    {
      id: 1,
      title: "Foxiv.site",
      desc: "My open-source personal site, inspired by Claude Code. Built with a GitHub Issues blog, photo albums, and a Steam mosaic to record some of my thoughts.",
      url: "https://github.com/parallelarc/parallelarc.github.io",
    },
    {
      id: 3,
      title: "Jarvis",
      desc: "Jarvis explores new ways to interact with personal AI assistants. No AI involved, for now.",
      url: "https://github.com/parallelarc/Jarvis",
    },
    {
      id: 2,
      title: "Vbot",
      desc: "Vbot is a robot pet designed for family and outdoor life. During Beijing's first snow in 2025, it walked through Purple Jade Villas, meeting friends along the way.",
      url: "https://www.vbot.cn/Detail",
      previewImageIds: ["husky", "labrador", "deer", "avatar"],
      albumGroups: [
        {
          id: "snow-companions",
          title: "Snow companions",
          imageIds: ["avatar", "staff", "branchestower"],
        },
        {
          id: "friends-met",
          title: "Friends met on the walk",
          imageIds: ["labrador", "marmot", "peafowl"],
        },
        {
          id: "behind-the-scenes",
          title: "Behind the scenes",
          imageIds: ["dessert", "deer", "husky"],
        },
      ],
    },
  ],
};
