import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function ArticleMarkdown({ children }: { children: string }) {
  return (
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
                document.getElementById(id)?.scrollIntoView({ block: "start" });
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
      {children}
    </ReactMarkdown>
  );
}
