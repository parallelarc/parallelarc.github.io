import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useBlogStore } from "../stores/blogStore";
import { useLocaleStore } from "../stores/localeStore";
import type { BlogPost } from "../types/github";
import * as github from "../utils/github";
import {
  fireEvent,
  render,
  screen,
  userEvent,
  within,
} from "../utils/test-utils";
import BlogList from "./BlogList";

function post(id: number, ...tags: string[]): BlogPost {
  return {
    id,
    number: id,
    title: `Post ${id}`,
    content: "",
    createdAt: "2026-11-01",
    updatedAt: "2026-11-01",
    author: "author",
    authorAvatar: "",
    authorUrl: "",
    labels: ["blog", ...tags],
    url: "",
    commentsCount: 0,
    excerpt: "",
  };
}

beforeEach(() => {
  sessionStorage.clear();
  useBlogStore.setState(useBlogStore.getInitialState(), true);
  useLocaleStore.setState({ locale: "en" });
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  vi.spyOn(github, "fetchBlogPosts").mockResolvedValue([
    post(1, "pi"),
    post(2, "Physical Intelligence"),
    post(3, "PI", "physical-intelligence"),
    { ...post(4, "tech"), content: "The Anthropic API" },
  ]);
});

afterEach(() => {
  vi.restoreAllMocks();
  sessionStorage.clear();
});

it("explains PI on hover and focus and counts each post once across the rename", async () => {
  const user = userEvent.setup();
  render(<BlogList follow={vi.fn()} />);
  const pi = await screen.findByRole("button", {
    name: /PI .*Physical Intelligence.* 3/,
  });
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  await user.hover(pi);
  expect(screen.getByRole("tooltip")).toHaveTextContent(
    "Physical Intelligence"
  );
  expect(pi).toHaveAttribute("aria-pressed", "false");
  await user.unhover(pi);
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  await user.tab(); // Search
  await user.tab(); // All
  await user.tab();
  expect(pi).toHaveFocus();
  expect(screen.getByRole("tooltip")).toHaveTextContent(
    "Physical Intelligence"
  );
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  await user.click(pi);
  expect(pi).toHaveAttribute("aria-pressed", "true");
  expect(screen.getAllByRole("link")).toHaveLength(3);
  for (const link of screen.getAllByRole("link")) {
    expect(within(link).getAllByText("PI")).toHaveLength(1);
  }
  expect(screen.queryByText("Post 4")).not.toBeInTheDocument();
});

it("opens search on demand, matches both label names, and respects typing and IME", async () => {
  const user = userEvent.setup();
  render(<BlogList follow={vi.fn()} />);
  await screen.findByText("Post 4");
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  fireEvent.keyDown(window, { key: "/", ctrlKey: true });
  fireEvent.keyDown(window, { key: "/", isComposing: true });
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  await user.keyboard("/");
  const input = screen.getByRole("searchbox");
  expect(input).toHaveFocus();
  await user.keyboard("PI");
  expect(screen.getAllByRole("link")).toHaveLength(3);
  await user.keyboard("/");
  expect(input).toHaveValue("PI/");
  fireEvent.keyDown(input, { key: "Escape", isComposing: true });
  expect(input).toHaveValue("PI/");
  await user.click(screen.getByRole("button", { name: "Clear search" }));
  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  await user.keyboard("Physical Intelligence");
  expect(screen.getAllByRole("link")).toHaveLength(3);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Search blog posts" })
  ).toHaveFocus();
  expect(screen.getAllByRole("link")).toHaveLength(4);
});

it("finds whole PI mentions in untagged posts without matching API or Anthropic", async () => {
  vi.mocked(github.fetchBlogPosts).mockResolvedValue([
    { ...post(1), content: "访谈里提到了 PI。" },
    { ...post(2), title: "A conversation with Physical Intelligence" },
    { ...post(3), content: "The Anthropic API" },
  ]);
  const user = userEvent.setup();
  render(<BlogList follow={vi.fn()} />);
  await user.keyboard("/pi");
  expect(screen.getByText("Post 1")).toBeInTheDocument();
  expect(screen.getByText(/A conversation/)).toBeInTheDocument();
  expect(screen.queryByText("Post 3")).not.toBeInTheDocument();
});

it("retains an old PI filter and a full-text search when returning to the list", async () => {
  const user = userEvent.setup();
  sessionStorage.setItem(
    "foxiv-blog-list-v1",
    JSON.stringify({ category: "pi", count: 10 })
  );
  vi.mocked(github.fetchBlogPosts).mockResolvedValue([
    { ...post(1, "Physical Intelligence"), searchUrl: "/test-search" },
    post(2, "tech"),
  ]);
  const search = vi
    .spyOn(github, "fetchBlogSearch")
    .mockResolvedValue(new Map([[1, "正文关键词"]]));
  const list = render(<BlogList follow={vi.fn()} />);
  expect(await screen.findByRole("button", { name: /^PI / })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await user.click(screen.getByRole("button", { name: "Search blog posts" }));
  expect(search).not.toHaveBeenCalled();
  await user.keyboard("关键词");
  expect(await screen.findByText("Post 1")).toBeInTheDocument();
  list.unmount();
  render(<BlogList follow={vi.fn()} />);
  expect(screen.getByRole("searchbox")).toHaveValue("关键词");
  expect(screen.getByRole("searchbox")).not.toHaveFocus();
  expect(screen.getByRole("button", { name: /^PI / })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  expect(search).toHaveBeenCalledTimes(1);
});
