import { afterEach, expect, it, vi } from "vitest";
import { render, screen, userEvent } from "../utils/test-utils";
import type { BlogPost } from "../types/github";
import ArticleReader from "./ArticleReader";

const post: BlogPost = {
  id: 100,
  number: 12,
  title: "Article title",
  content: "Original body.",
  createdAt: "2026-04-12T00:00:00Z",
  updatedAt: "2026-04-15T00:00:00Z",
  author: "parallelarc",
  authorAvatar: "",
  authorUrl: "https://github.com/parallelarc",
  labels: ["blog"],
  url: "https://github.com/parallelarc/parallelarc.github.io/issues/12",
  commentsCount: 0,
  excerpt: "Original body.",
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("copies the canonical article URL from a legacy link only on an explicit request", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  window.history.replaceState(null, "", "#/blogs/12");
  render(<ArticleReader post={post} onBack={vi.fn()} onReady={vi.fn()} />);
  expect(write).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Copy link" }));
  expect(write).toHaveBeenCalledWith(`${window.location.origin}/blogs/12/`);
  expect(screen.getByRole("status")).toHaveTextContent("Link copied");
  expect(window.location.hash).toBe("#/blogs/12");
});

it("keeps the article readable and gives a fallback when copying is unavailable", async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
    new Error("Clipboard unavailable")
  );
  render(<ArticleReader post={post} onBack={vi.fn()} onReady={vi.fn()} />);
  await user.click(screen.getByRole("button", { name: "Copy link" }));
  expect(screen.getByRole("status")).toHaveTextContent(
    "Copy the link from your browser"
  );
  expect(screen.getByText("Original body.")).toBeInTheDocument();
});

it("loads a separate body before restoring scroll and supports retry", async () => {
  const user = userEvent.setup();
  const ready = vi.fn();
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response("offline", { status: 503 }))
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ content: "Lazy-loaded article" }))
    );
  vi.stubGlobal("fetch", fetch);
  render(
    <ArticleReader
      post={{ ...post, content: "", contentUrl: "/reader-retry" }}
      onBack={vi.fn()}
      onReady={ready}
    />
  );
  expect(ready).not.toHaveBeenCalled();
  expect(await screen.findByRole("alert")).toHaveTextContent("Unable to load");
  await user.click(screen.getByRole("button", { name: "[retry]" }));
  expect(await screen.findByText("Lazy-loaded article")).toBeInTheDocument();
  expect(ready).toHaveBeenCalled();
});

it("explains the abbreviated PI label in article metadata without changing the body", async () => {
  const user = userEvent.setup();
  render(
    <ArticleReader
      post={{ ...post, labels: ["blog", "Physical Intelligence"] }}
      onBack={vi.fn()}
      onReady={vi.fn()}
    />
  );
  await user.click(screen.getByText("PI"));
  expect(screen.getByRole("tooltip")).toHaveTextContent(
    "Physical Intelligence"
  );
  expect(screen.getByText("Original body.")).toBeVisible();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

it("deduplicates a leading markdown H1 when it matches the article title", () => {
  render(
    <ArticleReader
      post={{
        ...post,
        title: "Duplicate Title",
        content: "# Duplicate Title\n\nBody paragraph.",
      }}
      onBack={vi.fn()}
      onReady={vi.fn()}
    />
  );
  expect(screen.getAllByText("Duplicate Title")).toHaveLength(1);
  expect(screen.getByText("Body paragraph.")).toBeInTheDocument();
});
