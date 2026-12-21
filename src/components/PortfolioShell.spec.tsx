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
    window.history.replaceState(null, "", "/");
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    vi.spyOn(github, "fetchBlogPosts").mockResolvedValue([]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.lang = "en";
  });

  it("opens browse mode by default on desktop when URL has no hash", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 404 })
    );
    render(<TestShell compact={false} />);

    expect(
      await screen.findByRole("button", { name: "Open Steam photos" })
    ).toBeVisible();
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
    expect(screen.getByRole("link", { name: "Uses" })).toHaveTextContent(
      "/uses"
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
    expect(screen.getByRole("link", { name: "器用" })).toHaveTextContent(
      "器用"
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

    await user.click(screen.getByRole("link", { name: "器用" }));
    expect(screen.getByRole("heading", { name: "器用" })).toBeInTheDocument();
    expect(screen.getByText(/君子役物，不役于物。/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mac mini" })).toBeInTheDocument();
  });

  it("updates the initial canonical link and metadata on in-app navigation", async () => {
    const user = userEvent.setup();
    const original = document.createElement("link");
    original.rel = "canonical";
    original.href = "https://example.com/";
    original.dataset.initialHead = "";
    document.head.append(original);
    render(<TestShell />);
    await user.click(screen.getByRole("link", { name: "Craft" }));
    expect(window.location.pathname).toBe("/craft/");
    expect(
      document.head.querySelectorAll('link[rel="canonical"]')
    ).toHaveLength(1);
    expect(
      document.head.querySelector('link[rel="canonical"]')
    ).toHaveAttribute("href", "https://example.com/craft/");
    await user.click(screen.getByRole("link", { name: "Uses" }));
    expect(
      document.head.querySelector('meta[property="og:url"]')
    ).toHaveAttribute("content", "https://example.com/uses/");
    expect(
      document.head.querySelectorAll('script[type="application/ld+json"]')
    ).toHaveLength(1);
    expect(document.head.querySelector("[data-initial-head]")).toBeNull();
  });

  it("keeps Craft links and album previews stable when changing language", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "#/craft");
    render(<TestShell />);

    const projects = within(screen.getByTestId("projects"));
    const menderbug = projects.getByRole("link", { name: "Menderbug" });
    expect(menderbug).toHaveAttribute(
      "href",
      "https://github.com/parallelarc/menderbug"
    );
    expect(menderbug).toHaveAttribute("rel", "noopener noreferrer");
    expect(projects.getByText(/this self-hosted friend/)).toBeVisible();
    expect(projects.getByText(/My open-source personal site/)).toBeVisible();
    const vbot = projects.getByRole("link", { name: "Vbot" });
    expect(vbot).toHaveAttribute("href", "https://www.vbot.cn/Detail");
    expect(vbot).toHaveTextContent("Website ↗");
    const projectUrls = () =>
      projects.getAllByRole("link").map(link => link.getAttribute("href"));
    const links = projectUrls();
    const preview = projects.getAllByRole("img");
    expect(preview).toHaveLength(4);

    await user.click(screen.getByRole("button", { name: "Switch to Chinese" }));
    expect(projects.getByText(/这位自托管的朋友/)).toBeVisible();
    expect(projects.getByText(/我的开源个人网站/)).toBeVisible();
    expect(projects.getByRole("link", { name: "Vbot" })).toHaveTextContent(
      "官网 ↗"
    );
    expect(projectUrls()).toEqual(links);
    const album = within(projects.getByRole("region", { name: "Vbot 相册" }));
    expect(album.getAllByRole("img")[0]).toBe(preview[0]);
    expect(
      album.getByRole("button", { name: /查看全部 9 张照片/ })
    ).toBeVisible();
  });

  it("keeps the same project destinations in the English terminal", async () => {
    const user = userEvent.setup();
    useLocaleStore.getState().setLocale("zh-CN");
    window.history.replaceState(null, "", "#/projects");
    render(<TestShell compact />);
    const urls = within(screen.getByTestId("projects"))
      .getAllByRole("link")
      .map(link => link.getAttribute("href"));
    await user.click(screen.getByRole("link", { name: "Open terminal" }));
    await user.type(
      screen.getByRole("textbox", { name: "Command" }),
      "/craft{Enter}"
    );
    const output = within(await screen.findByTestId("projects"));
    expect(
      output.getAllByRole("link").map(link => link.getAttribute("href"))
    ).toEqual(urls);
    expect(output.getByText(/this self-hosted friend/)).toBeVisible();
    expect(window.location.hash).toBe("#/terminal");
  });

  it("keeps Uses categories and product links aligned across languages", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "#/uses");
    render(<TestShell compact />);

    const uses = within(screen.getByTestId("uses"));
    expect(
      uses.getAllByRole("heading", { level: 2 }).map(h => h.textContent)
    ).toEqual([
      "Hardware",
      "EDC",
      "Peripherals",
      "Software",
      "Board Games",
      "Waifus",
    ]);
    const links = uses
      .getAllByRole("link")
      .map(link => link.getAttribute("href"));
    expect(links).toHaveLength(uses.getAllByRole("listitem").length);
    expect(new Set(links).size).toBe(links.length);
    for (const href of links) {
      expect(href).toMatch(/^https:\/\/[^/]+\/[^/?#]/);
    }
    expect(uses.getByRole("link", { name: "iPhone Duo" })).toHaveAttribute(
      "href",
      "https://www.apple.com/iphone-duo/"
    );
    expect(uses.getByRole("link", { name: "LiberNovo Omni" })).toBeVisible();
    expect(uses.getByRole("link", { name: "sspai" })).toHaveAttribute(
      "href",
      "https://sspai.com/page/client"
    );
    expect(
      uses.getByRole("link", { name: "Arkham Horror: The Card Game" })
    ).toHaveTextContent(/^Arkham Horror$/);
    await user.click(screen.getByRole("button", { name: "Switch to Chinese" }));
    expect(uses.getAllByRole("heading").map(h => h.textContent)).toEqual([
      "硬件",
      "EDC",
      "外设",
      "软件",
      "桌游",
      "老婆",
    ]);
    const hardware = within(uses.getByRole("list", { name: "硬件" }));
    const edc = within(uses.getByRole("list", { name: "EDC" }));
    const peripherals = within(uses.getByRole("list", { name: "外设" }));
    const software = within(uses.getByRole("list", { name: "软件" }));
    const games = within(uses.getByRole("list", { name: "桌游" }));
    const figures = within(uses.getByRole("list", { name: "老婆" }));
    expect(hardware.getByRole("link", { name: "RTX 5090" })).toBeVisible();
    expect(hardware.getByRole("link", { name: "影翎 A1" })).toBeVisible();
    const watch = edc.getByRole("link", { name: "Apple Watch Series 12" });
    expect(watch).toHaveTextContent(/^Apple Watch$/);
    expect(watch).toHaveAttribute("title", "Apple Watch Series 12");
    expect(watch).toHaveAttribute(
      "href",
      "https://www.apple.com/apple-watch-series-12/"
    );
    expect(edc.getByRole("link", { name: "理想 Livis" })).toBeVisible();
    expect(peripherals.getByRole("link", { name: "nwm ONE" })).toHaveAttribute(
      "href",
      "https://nwm.natec.cn/products/one"
    );
    expect(peripherals.getByRole("link", { name: "清闲 Omni" })).toBeVisible();
    expect(
      peripherals.getByRole("link", { name: "HHKB HYBRID" })
    ).toHaveAttribute("href", "https://happyhackingkb.com/jp/products/hybrid/");
    expect(software.getAllByRole("link").map(link => link.textContent)).toEqual(
      ["Claude Code", "Codex", "OrbStack", "Folo", "少数派"]
    );
    const arkham = games.getByRole("link", { name: "诡镇奇谈：卡牌版" });
    expect(arkham).toHaveTextContent(/^诡镇奇谈$/);
    expect(arkham).toHaveAttribute("title", "诡镇奇谈：卡牌版");
    expect(arkham).toHaveAttribute(
      "href",
      "https://www.fantasyflightgames.com/product/arkham-horror-the-card-game/"
    );
    expect(figures.getByRole("link", { name: "蕾米莉亚" })).toHaveAttribute(
      "href",
      "https://alter-web.jp/products/543/"
    );
    expect(figures.getByRole("link", { name: "芙兰朵露" })).toHaveAttribute(
      "href",
      "https://alter-web.jp/products/516/"
    );
    expect(
      uses.getAllByRole("link").map(link => link.getAttribute("href"))
    ).toEqual(links);
  });

  it("opens the same products from /help and returns to the Chinese Uses page", async () => {
    const user = userEvent.setup();
    useLocaleStore.getState().setLocale("zh-CN");
    window.history.replaceState(null, "", "#/uses");
    render(<TestShell compact />);

    const nav = within(screen.getByRole("navigation"));
    expect(nav.getAllByRole("link").map(link => link.textContent)).toEqual([
      "首页",
      "博客",
      "造物",
      "器用",
    ]);
    const browse = within(screen.getByTestId("uses"));
    const urls = browse
      .getAllByRole("link")
      .map(link => link.getAttribute("href"));
    const figures = within(browse.getByRole("list", { name: "老婆" }));
    const miku = figures.getByRole("link", { name: /初音未来「永恒之地」/ });
    expect(miku).toHaveTextContent(/^初音未来「永恒之地」$/);
    expect(miku).toHaveAttribute(
      "title",
      expect.stringContaining("Land of the Eternal")
    );
    expect(miku).toHaveAttribute(
      "href",
      expect.stringContaining("goodsmile.com/en/product/9369/")
    );

    await user.click(screen.getByRole("link", { name: "Open terminal" }));
    await user.type(
      screen.getByRole("textbox", { name: "Command" }),
      "/help{Enter}"
    );
    const help = within(await screen.findByTestId("help"));
    expect(
      help.getByText(/gear, software, board games, and waifus/)
    ).toBeVisible();
    await user.click(help.getByRole("button", { name: "/uses" }));
    const output = within(await screen.findByTestId("uses"));
    expect(window.location.hash).toBe("#/terminal");
    expect(
      output.getAllByRole("heading", { level: 2 }).map(h => h.textContent)
    ).toEqual([
      "Hardware",
      "EDC",
      "Peripherals",
      "Software",
      "Board Games",
      "Waifus",
    ]);
    expect(
      output.getByRole("link", { name: "Apple Watch Series 12" })
    ).toBeVisible();
    expect(
      output.getByRole("link", { name: "Hatsune Miku: Land of the Eternal" })
    ).toBeVisible();
    expect(
      output.getAllByRole("link").map(link => link.getAttribute("href"))
    ).toEqual(urls);

    await user.click(screen.getByRole("link", { name: "Back to browsing" }));
    expect(await screen.findByRole("heading", { name: "器用" })).toBeVisible();
    expect(window.location.hash).toBe("#/uses");
    expect(screen.getByRole("link", { name: "器用" })).toHaveAttribute(
      "aria-current",
      "page"
    );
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
