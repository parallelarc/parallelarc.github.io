import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import { PI_FULL_NAME } from "../utils/github";

const Abbreviation = styled.abbr`
  white-space: nowrap;
  text-decoration: underline dotted;
  text-underline-offset: 0.24em;

  &[tabindex] {
    display: inline-block;
    cursor: help;
    padding: 12px 15px;
    margin: -12px -15px;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary};
    outline-offset: 2px;
  }
`;

const Hint = styled.span`
  position: fixed;
  z-index: 30;
  transform: translateX(-50%);
  pointer-events: none;
  white-space: nowrap;
  padding: 7px 11px;
  border-radius: 6px;
  background: ${({ theme }) => theme.colors?.text[100]};
  color: ${({ theme }) => theme.colors?.body};
  font: 500 12px/1.4 "IBM Plex Mono", monospace;
  box-shadow: 0 4px 16px rgb(0 0 0 / 10%);
`;

function PhysicalIntelligence({ standalone }: { standalone?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [anchor, setAnchor] = useState<CSSProperties | null>(null);

  useEffect(() => {
    const label = ref.current;
    if (!label) return;
    // Use the existing control's tab stop. Only the abbreviation in a post
    // should respond to hover, not the entire article link.
    const target = label.closest("button") ?? label;
    const control = target.closest("a") ?? target;
    const show = () => {
      const rect = label.getBoundingClientRect();
      // Leave article titles clear, and avoid the sticky navigation at the edges.
      const above =
        (target !== label && rect.top > 112) ||
        rect.bottom > window.innerHeight - 108;
      setAnchor({
        left: `clamp(100px, ${rect.left + rect.width / 2}px, 100vw - 100px)`,
        ...(above
          ? { bottom: window.innerHeight - rect.top + 6 }
          : { top: rect.bottom + (standalone ? -6 : 6) }),
      });
    };
    const hide = () => setAnchor(null);
    const tap = () => {
      control.focus({ preventScroll: true });
      show();
    };
    target.addEventListener("mouseenter", show);
    target.addEventListener("mouseleave", hide);
    control.addEventListener("focus", show);
    control.addEventListener("blur", hide);
    if (target === control) target.addEventListener("click", tap);
    return () => {
      target.removeEventListener("mouseenter", show);
      target.removeEventListener("mouseleave", hide);
      control.removeEventListener("focus", show);
      control.removeEventListener("blur", hide);
      target.removeEventListener("click", tap);
    };
  }, [standalone]);

  useEffect(() => {
    if (!anchor) return;
    const hide = () => setAnchor(null);
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    window.addEventListener("keydown", dismiss);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
      window.removeEventListener("keydown", dismiss);
    };
  }, [anchor]);

  return (
    <Abbreviation ref={ref} lang="en" tabIndex={standalone ? 0 : undefined}>
      PI<span className="sr-only"> ({PI_FULL_NAME})</span>
      {anchor &&
        createPortal(
          <Hint role="tooltip" lang="en" style={anchor}>
            {PI_FULL_NAME}
          </Hint>,
          document.body
        )}
    </Abbreviation>
  );
}

export default function BlogLabel({
  name,
  standalone,
}: {
  name: string;
  standalone?: boolean;
}) {
  return name === "PI" ? (
    <PhysicalIntelligence standalone={standalone} />
  ) : (
    <>{name}</>
  );
}
