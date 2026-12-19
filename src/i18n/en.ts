export interface Messages {
  nav: {
    ariaLabel: string;
    home: string;
    blogs: string;
    projects: string;
    uses: string;
    homeAria: string;
    blogsAria: string;
    projectsAria: string;
    usesAria: string;
  };
  header: {
    switchToLight: string;
    switchToDark: string;
    openTerminal: string;
    backToBrowse: string;
    switchLocaleAria: string;
    forAgents: string;
  };
  pages: {
    home: string;
    blogs: string;
    projects: string;
    uses: string;
    about: string;
    contact: string;
    fox: string;
    terminal: string;
    notFound: string;
  };
  home: {
    heroPrefix: string;
    heroSuffix: string;
    findMeOn: string;
    recentWriting: string;
    allPostsLink: string;
    recentlyPlaying: string;
    openFoxGalleryAria: string;
    foxTriggerTitle: string;
  };
  shell: {
    loading: string;
    loadingArticle: string;
    openingArticle: string;
    articleLoadError: string;
    articleNotFound: string;
    pageNotFound: string;
    retry: string;
    backToBlog: string;
  };
  blog: {
    sectionAria: string;
    heading: string;
    subtitle: string;
    search: string;
    searchAria: string;
    searchPlaceholder: string;
    clearSearchAria: string;
    closeSearchAria: string;
    categoriesAria: string;
    allPosts: string;
    loadingPosts: string;
    loadPostsError: string;
    searchingFullText: string;
    loadMore: string;
    allCaughtUp: string;
    noSearchResults: string;
    noCategoryPosts: string;
    showingCount: (visible: number, total: number) => string;
    refreshError: string;
  };
  reader: {
    copyLink: string;
    copied: string;
    linkCopiedStatus: string;
    copyFallbackStatus: string;
    fallbackTag: string;
    viewOnGitHub: string;
    backToTopAria: string;
    backToTop: string;
  };
  projects: {
    website: string;
  };
  album: {
    photosAria: (title: string) => string;
    openPhotoAria: (current: number, total: number, alt: string) => string;
    viewAll: (count: number) => string;
    viewerTitle: (title: string) => string;
    closePhotosAria: string;
    closeButton: string;
    navigationAria: string;
    prevPhotoAria: string;
    nextPhotoAria: string;
    allPhotosAria: string;
    thumbAria: (index: number, alt: string) => string;
    loadingPhoto: string;
    photoLoadError: string;
    retryPhoto: string;
  };
  contact: {
    collectionPreviewAria: (title: string) => string;
    openCollectionAria: (title: string) => string;
    clickToInspect: string;
  };
  fox: {
    galleryAria: string;
    placeholderAria: string;
    closeAria: string;
  };
  steam: {
    galleryAria: string;
    inspectGameAria: (name: string, perfect: boolean) => string;
    closeDetailAria: string;
    positiveRate: (percent: number) => string;
    reviewCount: (count: number) => string;
    personalRating: (rating: number) => string;
    perfectGame: string;
    openOnPlatform: (platform?: string) => string;
    updatedAt: (formattedDate: string) => string;
    showLess: string;
    showMore: (hiddenCount: number) => string;
  };
}

export const enMessages: Messages = {
  nav: {
    ariaLabel: "Main navigation",
    home: "/home",
    blogs: "/blog",
    projects: "/craft",
    uses: "/uses",
    homeAria: "Home",
    blogsAria: "Blog",
    projectsAria: "Craft",
    usesAria: "Uses",
  },
  header: {
    switchToLight: "Switch to light theme",
    switchToDark: "Switch to dark theme",
    openTerminal: "Open terminal",
    backToBrowse: "Back to browsing",
    switchLocaleAria: "Switch to Chinese",
    forAgents: "For agents",
  },
  pages: {
    home: "Home",
    blogs: "Blog",
    projects: "Craft",
    uses: "Uses",
    about: "About",
    contact: "Contact",
    fox: "Fox Gallery",
    terminal: "Terminal",
    notFound: "Page not found",
  },
  home: {
    heroPrefix: "Hi, I'm ",
    heroSuffix: ", a friend of AI.",
    findMeOn: "Find me on",
    recentWriting: "WRITING",
    allPostsLink: "All posts →",
    recentlyPlaying: "RECENTLY PLAYING",
    openFoxGalleryAria: "Open fox gallery",
    foxTriggerTitle: "Psst… click for foxes",
  },
  shell: {
    loading: "Loading…",
    loadingArticle: "Loading article…",
    openingArticle: "Opening article…",
    articleLoadError: "Unable to load this article. Please try again.",
    articleNotFound: "Article not found.",
    pageNotFound: "Page not found.",
    retry: "[retry]",
    backToBlog: "Back to blog",
  },
  blog: {
    sectionAria: "Blog posts",
    heading: "Blog",
    subtitle: "Interview notes, technical writing, and a few thoughts.",
    search: "Search",
    searchAria: "Search blog posts",
    searchPlaceholder: "Search posts…",
    clearSearchAria: "Clear search",
    closeSearchAria: "Close search",
    categoriesAria: "Blog categories",
    allPosts: "All",
    loadingPosts: "Loading posts…",
    loadPostsError: "Unable to load posts. Please try again.",
    searchingFullText: "Searching full text…",
    loadMore: "Load more ↓",
    allCaughtUp: "— You’re all caught up —",
    noSearchResults: "No posts match your search.",
    noCategoryPosts: "No posts in this category yet.",
    showingCount: (visible, total) => `Showing ${visible} of ${total}`,
    refreshError: "Unable to refresh posts. Showing previously loaded content.",
  },
  reader: {
    copyLink: "Copy link",
    copied: "✓ Copied",
    linkCopiedStatus: "Link copied",
    copyFallbackStatus: "Copy the link from your browser’s address bar.",
    fallbackTag: "Post",
    viewOnGitHub: "View on GitHub ↗",
    backToTopAria: "Back to top",
    backToTop: "↑ Top",
  },
  projects: {
    website: "Website",
  },
  album: {
    photosAria: title => `${title} photos`,
    openPhotoAria: (current, total, alt) =>
      `Open photo ${current} of ${total}: ${alt}`,
    viewAll: count => `View all ${count} ${count === 1 ? "photo" : "photos"} →`,
    viewerTitle: title => `${title} / photos`,
    closePhotosAria: "Close photos",
    closeButton: "[ Close × ]",
    navigationAria: "Photo navigation",
    prevPhotoAria: "Previous photo",
    nextPhotoAria: "Next photo",
    allPhotosAria: "All photos",
    thumbAria: (index, alt) => `Photo ${index}: ${alt}`,
    loadingPhoto: "Loading photo…",
    photoLoadError: "Unable to load this photo.",
    retryPhoto: "[ Retry ]",
  },
  contact: {
    collectionPreviewAria: title => `${title} collection preview`,
    openCollectionAria: title => `Open ${title} photos`,
    clickToInspect: "Click to inspect ↗",
  },
  fox: {
    galleryAria: "Fox gallery",
    placeholderAria: "Fox gallery placeholder frames",
    closeAria: "Close",
  },
  steam: {
    galleryAria: "Interactive game gallery",
    inspectGameAria: (name, perfect) =>
      perfect ? `Inspect ${name} (Perfect Game)` : `Inspect ${name}`,
    closeDetailAria: "Close game details",
    positiveRate: percent => `${percent}% positive`,
    reviewCount: count => `${count.toLocaleString("en-US")} reviews`,
    personalRating: rating => `My rating: ${rating}/10`,
    perfectGame: "Perfect Game",
    openOnPlatform: platform =>
      !platform || platform === "Steam"
        ? "Open on Steam ↗"
        : `Open on ${platform} ↗`,
    updatedAt: formattedDate => `Updated ${formattedDate}`,
    showLess: "Show less ↑",
    showMore: hiddenCount => `Show more (+${hiddenCount}) ↓`,
  },
};
