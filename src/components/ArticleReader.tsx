import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useI18n } from "../i18n";
import type { BlogPost } from "../types/github";
import { blogTags, fetchBlogContent, formatDate } from "../utils/github";
import BlogLabel from "./BlogLabel";
import {
  ArticleBody,
  BackToTopButton,
  BrowseAction,
  ReaderFooter,
  ReaderHeader,
  ReadingProgress,
} from "./styles/Mobile.styled";

type Props = {
  post: BlogPost;
  onBack: () => void;
  onReady: () => void;
  onRefresh?: () => Promise<void>;
};

function normalizeHeading(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

function stripDuplicateLeadingTitle(markdown: string, title: string): string {
  const match = markdown.match(/^\uFEFF?\s*#\s+([^\n]+)(?:\r?\n|$)/);
  if (!match) return markdown;
  const heading = match[1].replace(/\s+#+\s*$/, "");
  if (normalizeHeading(heading) !== normalizeHeading(title)) return markdown;
  return markdown.slice(match[0].length).replace(/^\s+/, "");
}

function ArticleReader({ post, onBack, onReady, onRefresh }: Props) {
  const { t } = useI18n();
  const tags = blogTags(post.labels);
  const [content, setContent] = useState<string | null>(
    post.contentUrl ? null : post.content
  );
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle"
  );
  const [copyStatus, setCopyStatus] = useState("");
  const copyTimerRef = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let active = true;
    setError(false);
    setContent(post.contentUrl ? null : post.content);
    void fetchBlogContent(post)
      .then(body => {
        if (active) setContent(body);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [post, attempt]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    if (content !== null) onReady();
  }, [content, onReady]);

  useEffect(() => {
    const updateProgress = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [content]);

  const renderedBody = useMemo(
    () =>
      content === null ? null : stripDuplicateLeadingTitle(content, post.title),
    [content, post.title]
  );

  const articleLang = useMemo(() => {
    const sample = `${post.title} ${(renderedBody ?? "").slice(0, 200)}`;
    return /[\u4e00-\u9fff]/.test(sample) ? "zh-CN" : "en";
  }, [post.title, renderedBody]);

  const copyLink = async () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyState("copied");
      setCopyStatus(t.reader.linkCopiedStatus);
      copyTimerRef.current = window.setTimeout(() => {
        setCopyState("idle");
      }, 2000);
    } catch {
      setCopyState("error");
      setCopyStatus(t.reader.copyFallbackStatus);
    }
  };

  return (
    <article data-testid="article-reader" lang={articleLang}>
      <ReadingProgress $progress={progress} aria-hidden="true" />
      <ReaderHeader>
        <div>
          <BrowseAction type="button" onClick={onBack}>
            <span data-glyph="back" aria-hidden="true">
              ←
            </span>
            {t.shell.backToBlog}
          </BrowseAction>
          <BrowseAction
            type="button"
            $pill
            aria-label={t.reader.copyLink}
            onClick={() => void copyLink()}
          >
            {copyState === "copied" ? t.reader.copied : t.reader.copyLink}
          </BrowseAction>
        </div>
        <h1>{post.title}</h1>
        <p>
          <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time> ·{" "}
          {tags.length
            ? tags.map((name, index) => (
                <Fragment key={name}>
                  {index > 0 && " / "}
                  <BlogLabel name={name} standalone />
                </Fragment>
              ))
            : t.reader.fallbackTag}
        </p>
        {copyStatus && (
          <p
            role="status"
            className={copyState === "error" ? undefined : "sr-only"}
          >
            {copyStatus}
          </p>
        )}
      </ReaderHeader>
      {error ? (
        <div>
          <p role="alert">{t.shell.articleLoadError}</p>
          <BrowseAction
            type="button"
            onClick={() =>
              void (async () => {
                await onRefresh?.();
                setAttempt(value => value + 1);
              })()
            }
          >
            {t.shell.retry}
          </BrowseAction>
        </div>
      ) : renderedBody === null ? (
        <p role="status">{t.shell.loadingArticle}</p>
      ) : (
        <ArticleBody>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children, id, title }) => (
                <a
                  id={id}
                  title={title}
                  href={href}
                  target={href?.startsWith("#") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  onClick={event => {
                    if (href?.startsWith("#")) {
                      event.preventDefault();
                      const id = href.slice(1);
                      document
                        .getElementById(id)
                        ?.scrollIntoView({ block: "start" });
                    }
                  }}
                >
                  {children}
                </a>
              ),
              img: ({ src, alt, title, width, height }) => (
                <img
                  src={src}
                  alt={alt}
                  title={title}
                  width={width}
                  height={height}
                  loading="lazy"
                  decoding="async"
                />
              ),
            }}
          >
            {renderedBody}
          </ReactMarkdown>
        </ArticleBody>
      )}
      <ReaderFooter>
        <BrowseAction type="button" onClick={onBack}>
          ← {t.shell.backToBlog}
        </BrowseAction>
        <BrowseAction
          as="a"
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.reader.viewOnGitHub}
        </BrowseAction>
      </ReaderFooter>
      {typeof document !== "undefined" &&
        createPortal(
          <BackToTopButton
            type="button"
            $pill
            $visible={progress > 0.12}
            aria-label={t.reader.backToTopAria}
            tabIndex={progress > 0.12 ? 0 : -1}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            {t.reader.backToTop}
          </BackToTopButton>,
          document.body
        )}
    </article>
  );
}

export default ArticleReader;
