import { ThemeProvider } from "styled-components";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useBrowseNavigation } from "../hooks/useBrowseNavigation";
import { useBlogStore } from "../stores/blogStore";
import { useLocaleStore } from "../stores/localeStore";
import { useTerminalStore } from "../stores/terminalStore";
import * as github from "../utils/github";
import { render, screen, userEvent, within } from "../utils/test-utils";
import PortfolioShell from "./PortfolioShell";
import themes from "./styles/themes";

function TestShell({ compact = false }: { compact?: boolean }) {
  const navigation = useBrowseNavigation();
  return (
    <ThemeProvider theme={themes.dark}>
      <PortfolioShell navigation={navigation} compact={compact} />
    </ThemeProvider>
  );
}

describe("PortfolioShell browse default & locale isolation", () => {
  beforeEach(() => {
    sessionStorage.clear();
    useLocaleStore.setState({ locale: "en" });
    useTerminalStore.setState(useTerminalStore.getInitialState(), true);
    useBlogStore.setState(useBlogStore.getInitialState(), true);
    window.history.replaceState(null, "", window.location.pathname);
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    vi.spyOn(github, "fetchBlogPosts").mockResolvedValue([]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.lang = "en";
  });

  it("opens browse mode by default on desktop when URL has no hash", () => {
    render(<TestShell compact={false} />);

    expect(screen.getByTestId("welcome")).toBeInTheDocument();
    expect(screen.queryByTestId("terminal-wrapper")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /secret den/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Read the blog/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "/about" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Main navigation" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Open terminal" })
    ).toHaveTextContent("terminal");
  });

  it("switches browse navigation and personal copy between English and Chinese", async () => {
    const user = userEvent.setup();
    render(<TestShell compact={false} />);

    expect(
      screen.getByRole("heading", { level: 1, name: /I'm.*a friend of AI\./ })
    ).toBeInTheDocument();
    expect(screen.getByText("Find me on")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveTextContent(
      "/home"
    );
    expect(screen.getByRole("link", { name: "Craft" })).toHaveTextContent(
      "/craft"
    );

    await user.click(screen.getByRole("button", { name: "Switch to Chinese" }));

    expect(document.documentElement.lang).toBe("zh-CN");
    expect(document.title).toBe("首页 · Foxiv");
    expect(
      screen.getByRole("heading", { level: 1, name: /我是.*，AI 的朋友/ })
    ).toBeInTheDocument();
    expect(screen.getByText(/算法与基建架构师/)).toBeInTheDocument();
    expect(screen.getByText("Find me on")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "小红书" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "首页" })).toHaveTextContent(
      "首页"
    );
    expect(screen.getByRole("link", { name: "博客" })).toHaveTextContent(
      "博客"
    );
    expect(screen.getByRole("link", { name: "造物" })).toHaveTextContent(
      "造物"
    );
    expect(
      screen.queryByRole("link", { name: "关于" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Open terminal" })
    ).toHaveTextContent("terminal");
    expect(screen.getByRole("link", { name: "Open terminal" })).toHaveAttribute(
      "translate",
      "no"
    );

    await user.click(screen.getByRole("link", { name: "造物" }));
    expect(screen.getByRole("heading", { name: "造物" })).toBeInTheDocument();
    expect(
      screen.getByText(/泥上偶然留指爪，鸿飞那复计东西。/)
    ).toBeInTheDocument();
  });

  it("keeps terminal mode strictly English even when browse locale is Chinese", async () => {
    const user = userEvent.setup();
    useLocaleStore.getState().setLocale("zh-CN");
    render(<TestShell compact={false} />);

    expect(
      screen.getByRole("heading", { level: 1, name: /我是.*，AI 的朋友/ })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Open terminal" }));

    const terminal = await screen.findByTestId("terminal-wrapper");
    expect(terminal).toHaveAttribute("lang", "en");
    expect(terminal).toHaveAttribute("translate", "no");
    expect(document.documentElement.lang).toBe("en");
    expect(document.title).toBe("Terminal · Foxiv");
    expect(
      screen.queryByRole("button", { name: "Switch to English" })
    ).not.toBeInTheDocument();
    expect(within(terminal).getByText(/I'm a friend of AI\./)).toBeVisible();
    expect(
      within(terminal).queryByText(/我是.*AI 的朋友/)
    ).not.toBeInTheDocument();

    const input = within(terminal).getByRole("textbox", { name: "Command" });
    await user.type(input, "/about{Enter}");
    expect(
      await within(terminal).findByText(
        /Algorithm & Infrastructure Architect at an energy quant firm/
      )
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Back to browsing" }));
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: /我是.*，AI 的朋友/,
      })
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("zh-CN");
  });

  it("opens the hidden fox gallery from the top-left ~/foxiv crumb", async () => {
    const user = userEvent.setup();
    render(<TestShell compact={false} />);

    expect(
      screen.queryByRole("button", { name: "Open fox gallery" })
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Open fox gallery" }));
    expect(await screen.findByTestId("fox")).toBeInTheDocument();
    expect(window.location.hash).toBe("#/fox");
  });
});
