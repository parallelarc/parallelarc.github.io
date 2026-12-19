import { useEffect, useRef, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { useI18n } from "../i18n";
import { BlogSearchRow } from "./styles/Mobile.styled";

type Props = {
  query: string;
  onChange: (value: string) => void;
};

export default function BlogSearch({ query, onChange }: Props) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [editing, setEditing] = useState(false);
  // Restore a saved query without focusing the input or opening a mobile keyboard.
  const open = editing || Boolean(query);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.defaultPrevented ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
            event.target.matches("input, textarea, select")))
      )
        return;
      event.preventDefault();
      window.scrollTo(0, 0);
      setEditing(true);
      input.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const close = () => {
    if (query) onChange("");
    setEditing(false);
    toggle.current?.focus({ preventScroll: true });
  };

  return (
    <BlogSearchRow
      role="search"
      $open={open}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setEditing(false);
      }}
      onKeyDown={event => {
        if (open && event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          close();
        }
      }}
    >
      {open && (
        <>
          <FiSearch size={16} aria-hidden="true" />
          <input
            ref={input}
            type="search"
            autoFocus={editing}
            value={query}
            aria-label={t.blog.searchAria}
            placeholder={t.blog.searchPlaceholder}
            onFocus={() => setEditing(true)}
            onChange={event => onChange(event.target.value)}
          />
        </>
      )}
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-keyshortcuts={open ? undefined : "/"}
        aria-label={
          query
            ? t.blog.clearSearchAria
            : open
            ? t.blog.closeSearchAria
            : t.blog.searchAria
        }
        onMouseDown={event => {
          if (open) event.preventDefault();
        }}
        onClick={() => {
          if (!open) setEditing(true);
          else if (query) {
            onChange("");
            input.current?.focus();
          } else close();
        }}
      >
        {open ? (
          <FiX size={18} aria-hidden="true" />
        ) : (
          <>
            <FiSearch size={16} aria-hidden="true" />
            {t.blog.search}
            <kbd aria-hidden="true">/</kbd>
          </>
        )}
      </button>
    </BlogSearchRow>
  );
}
