import { createGlobalStyle, DefaultTheme } from "styled-components";
import { normalize } from "styled-normalize";

const GlobalStyle = createGlobalStyle<{ theme: DefaultTheme }>`
  ${normalize}
  
  *, ::before, ::after {
    border-width: 0;
    border-style: solid;
    border-color: currentColor;
  }

  blockquote, dl, dd, h1, h2, h3,
  h4, h5, h6, hr, figure, p, pre {
    margin: 0;
  }

  h1, h2, h3, h4, h5, h6 {
    font-size: inherit;
    font-weight: inherit;
  }

  img, svg, video, canvas, audio, 
  iframe, embed, object {
    display: block;
  }

  html {
    --app-body-bg: ${({ theme }) => theme.colors?.body};
    background-color: ${({ theme }) => theme.colors?.body};
    scroll-behavior: smooth;
  }

  body {
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 500;
    background-color: ${({ theme }) => theme.colors?.body};
    color: ${({ theme }) => theme.colors?.text[100]};
    transition: background-color 0.32s ease, color 0.32s ease;
  }

  ::selection {
    background: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors?.primary} 28%, transparent)`};
    color: ${({ theme }) => theme.colors?.text[100]};
  }

  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }
    body {
      transition: none;
    }
  }

  /* ===== Subtle Scroll Bars ===== */
  * {
    scrollbar-width: none; /* Firefox on touch / default */
    -ms-overflow-style: none;
  }
  ::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
  }

  @media (hover: hover) and (pointer: fine) {
    * {
      scrollbar-width: thin;
      scrollbar-color: ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors?.text[100]} 22%, transparent) transparent`};
    }

    ::-webkit-scrollbar {
      display: block;
      width: 6px;
      height: 6px;
    }

    ::-webkit-scrollbar-track {
      background: transparent;
    }

    ::-webkit-scrollbar-thumb {
      background: ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors?.text[100]} 20%, transparent)`};
      border-radius: 999px;
    }

    ::-webkit-scrollbar-thumb:hover {
      background: ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors?.text[100]} 36%, transparent)`};
    }
  }

  input[type=text] {
    background-color: ${({ theme }) => theme.colors?.body};
    color: ${({ theme }) => theme.colors?.text[100]};
    caret-color: ${({ theme }) => theme.colors?.primary};
  }
  input[type=text]:focus-visible {
    outline: none;
  }

  .sr-only {
    position: absolute;
    left: -10000px;
    top: auto;
    width: 1px;
    height: 1px;
    overflow: hidden;
  }
`;

export default GlobalStyle;
