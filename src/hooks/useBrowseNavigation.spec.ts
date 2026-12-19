import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "../utils/test-utils";
import { parseBrowseRoute, useBrowseNavigation } from "./useBrowseNavigation";

describe("browse navigation", () => {
  beforeEach(() => {
    sessionStorage.clear();
    window.history.replaceState(null, "", "/#/");
    window.scrollTo = vi.fn();
  });

  it("parses shareable article and section URLs", () => {
    expect(parseBrowseRoute("#/blogs/12")).toEqual({
      section: "blogs",
      article: 12,
      path: "#/blogs/12",
    });
    expect(parseBrowseRoute("#/craft/")).toEqual({
      section: "projects",
      path: "#/craft",
    });
    expect(parseBrowseRoute("#/uses/")).toEqual({
      section: "uses",
      path: "#/uses",
    });
    expect(parseBrowseRoute("#/projects/")).toEqual({
      section: "projects",
      path: "#/projects",
    });
    expect(parseBrowseRoute("").section).toBe("home");
    expect(parseBrowseRoute("").implicit).toBe(true);
    expect(parseBrowseRoute("#/").implicit).toBeUndefined();
  });

  it("distinguishes an implicit empty-hash entry from an explicit browse home route", () => {
    window.history.replaceState(null, "", window.location.pathname);
    const { result } = renderHook(() => useBrowseNavigation());
    expect(result.current.route.implicit).toBe(true);
    act(() => result.current.navigate("#/"));
    expect(window.location.hash).toBe("#/");
    expect(result.current.route.implicit).toBeUndefined();
    act(() => {
      window.history.replaceState(null, "", window.location.pathname);
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(result.current.route.implicit).toBe(true);
  });

  it.each([
    ["/blogs/", "#/blogs"],
    ["/blogs/12/", "#/blogs/12"],
    ["/craft/", "#/craft"],
    ["/uses/", "#/uses"],
  ])("shares the saved position key between %s and %s", (path, hash) => {
    expect(parseBrowseRoute(path)).toEqual(parseBrowseRoute(hash));
  });

  it("keeps document fragments in the reader and returns a direct visit to the public list", () => {
    window.history.replaceState(null, "", "/blogs/12/?from=feed#note");
    const { result } = renderHook(() => useBrowseNavigation());
    expect(result.current.route.article).toBe(12);
    act(() => result.current.backToBlogs());
    expect(window.location.pathname).toBe("/blogs/");
    expect(window.location.hash).toBe("");
    act(() => result.current.navigate("#/terminal"));
    expect(window.location.pathname).toBe("/");
    expect(window.location.hash).toBe("#/terminal");
  });

  it("returns a directly opened terminal to browse home", () => {
    window.history.replaceState(null, "", "#/terminal");
    const { result } = renderHook(() => useBrowseNavigation());
    act(() => result.current.closeTerminal());
    expect(window.location.hash).toBe("#/");
    expect(result.current.route.implicit).toBeUndefined();
  });

  it.each([
    "#/blogs/0",
    "#/blogs/nope",
    "#/blogs/99999999999999999999",
    "#/unknown",
  ])("handles invalid link %s", hash => {
    expect(parseBrowseRoute(hash).section).toBe("not-found");
  });

  it("records the list position before opening an article and restores it on browser back", () => {
    const { result } = renderHook(() => useBrowseNavigation());
    act(() => result.current.navigate("#/blogs"));
    vi.spyOn(window, "scrollY", "get").mockReturnValue(640);
    act(() => result.current.navigate("#/blogs/12"));
    expect(window.history.state.portfolioFrom).toBe("#/blogs");
    vi.spyOn(window, "scrollY", "get").mockReturnValue(200);
    act(() => {
      window.history.replaceState(null, "", "#/blogs");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(result.current.route.section).toBe("blogs");
    act(() => result.current.restoreScroll());
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 640);
    vi.restoreAllMocks();
  });

  it("returns a freshly opened article to the blog list without leaving the site", () => {
    window.history.replaceState(null, "", "#/blogs/12");
    const { result } = renderHook(() => useBrowseNavigation());
    act(() => result.current.backToBlogs());
    expect(window.location.hash).toBe("#/blogs");
    expect(result.current.route.section).toBe("blogs");
  });
});
