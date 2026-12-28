import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "styled-components";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SteamMosaic, { resetSteamSnapshotCache } from "./SteamMosaic";
import themes from "./styles/themes";

const sampleSnapshot = {
  generatedAt: "2026-12-13",
  games: [
    {
      name: "Don't Starve",
      platform: "Steam",
      reviewCount: 97487,
      percentPositive: 96,
      personalRating: 9.5,
      isPerfect: true,
      imageUrl:
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/219740/header.jpg",
      storeUrl: "https://store.steampowered.com/app/219740/",
    },
    {
      name: "The Legend of Zelda: Tears of the Kingdom",
      platform: "Nintendo Switch",
      personalRating: 10,
      imageUrl: "/profile-media/games/zelda-totk.jpg",
      storeUrl:
        "https://www.nintendo.com/us/store/products/the-legend-of-zelda-tears-of-the-kingdom-switch/",
    },
    ...Array.from({ length: 23 }, (_, i) => ({
      name: `Extra Game ${i + 1}`,
      platform: "Steam",
      imageUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${
        1000 + i
      }/header.jpg`,
      storeUrl: `https://store.steampowered.com/app/${1000 + i}/`,
    })),
  ],
};

function renderMosaic(props?: Partial<Parameters<typeof SteamMosaic>[0]>) {
  return render(
    <ThemeProvider theme={themes.dark}>
      <SteamMosaic
        title="Steam"
        fallbackGallery={[
          {
            src: "/profile-media/steam_mosaic.webp",
            alt: "Steam library collage",
          },
        ]}
        {...props}
      />
    </ThemeProvider>
  );
}

describe("SteamMosaic", () => {
  beforeEach(() => {
    resetSteamSnapshotCache();
    HTMLDialogElement.prototype.showModal = vi.fn(function (
      this: HTMLDialogElement
    ) {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.close = vi.fn(function (
      this: HTMLDialogElement
    ) {
      this.removeAttribute("open");
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reserves the wall without loading the collage while the request is pending", async () => {
    let resolveRequest!: (response: Response) => void;
    const pending = new Promise<Response>(resolve => {
      resolveRequest = resolve;
    });
    const fetchSnapshot = vi
      .spyOn(globalThis, "fetch")
      .mockReturnValue(pending);
    const { container } = renderMosaic();
    expect(fetchSnapshot).toHaveBeenCalledWith("/steam/games.json?v=2", {
      cache: "no-cache",
    });
    expect(screen.getByTestId("steam-mosaic-loading")).toHaveAttribute(
      "aria-busy",
      "true"
    );
    expect(container.querySelector("img")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Open Steam photos" })
    ).toBeNull();

    resolveRequest(new Response(JSON.stringify(sampleSnapshot)));
    const wall = await screen.findByTestId("steam-mosaic");
    expect(screen.queryByTestId("steam-mosaic-loading")).toBeNull();
    expect(wall.querySelectorAll('img[loading="eager"]')).toHaveLength(2);
    expect(wall.querySelectorAll('img[loading="lazy"]')).toHaveLength(18);
  });

  it("refreshes the date on return even when the ranking is unchanged", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify(sampleSnapshot)))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ ...sampleSnapshot, generatedAt: "2026-12-20" })
        )
      );

    const first = renderMosaic();
    await screen.findByText("Updated Dec 13, 2026");
    first.unmount();

    renderMosaic();
    expect(await screen.findByText("Updated Dec 20, 2026")).toBeInTheDocument();
    expect(screen.queryByText("Updated Dec 13, 2026")).toBeNull();
  });

  it("retries a failed first load and keeps the last good snapshot when offline", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new TypeError("Offline"))
      .mockResolvedValueOnce(new Response(JSON.stringify(sampleSnapshot)))
      .mockRejectedValueOnce(new TypeError("Offline"));

    const first = renderMosaic();
    await screen.findByRole("button", { name: "Open Steam photos" });
    first.unmount();

    const second = renderMosaic();
    await screen.findByText("Updated Dec 13, 2026");
    second.unmount();

    renderMosaic();
    expect(await screen.findByText("Updated Dec 13, 2026")).toBeInTheDocument();
    expect(screen.getByTestId("steam-mosaic")).toBeInTheDocument();
  });

  it("shows top 20 games by default with Updated date, expands cleanly, and opens per-game detail modal", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(sampleSnapshot), { status: 200 })
    );
    const user = userEvent.setup();

    renderMosaic();

    expect(await screen.findByTestId("steam-mosaic")).toBeInTheDocument();
    expect(screen.getByText("Updated Dec 13, 2026")).toBeInTheDocument();
    expect(screen.queryByText(/hrs/i)).not.toBeInTheDocument();

    // Top 20 visible initially (5 hidden from 25 total)
    const toggle = screen.getByRole("button", { name: /Show more \(\+5\)/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("button", { name: "Inspect Extra Game 23" })
    ).not.toBeInTheDocument();

    await user.click(toggle);
    expect(
      screen.getByRole("button", { name: "Inspect Extra Game 23" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Show less/ })).toHaveAttribute(
      "aria-expanded",
      "true"
    );

    // Perfected game displays the gold trophy corner badge
    expect(screen.getByTestId("perfect-badge")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Inspect Don't Starve (Perfect Game)",
      })
    );
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Don't Starve")).toBeInTheDocument();
    expect(within(dialog).getByText("96% positive")).toBeInTheDocument();
    expect(within(dialog).getByText("97,487 reviews")).toBeInTheDocument();
    expect(within(dialog).getByText("My rating: 9.5/10")).toBeInTheDocument();
    expect(within(dialog).getByText("Perfect Game")).toBeInTheDocument();
    expect(
      within(dialog).getByTestId("detail-perfect-badge")
    ).toBeInTheDocument();
    expect(within(dialog).queryByRole("progressbar")).not.toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: "Previous game" })
    ).not.toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: "Next game" })
    ).not.toBeInTheDocument();
    expect(
      within(dialog).getByRole("link", { name: /Open on Steam/ })
    ).toHaveAttribute("href", "https://store.steampowered.com/app/219740/");

    await user.click(
      within(dialog).getByRole("button", { name: "Close game details" })
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Inspect The Legend of Zelda: Tears of the Kingdom",
      })
    );
    const switchDialog = screen.getByRole("dialog");
    expect(
      within(switchDialog).getByText(
        "The Legend of Zelda: Tears of the Kingdom"
      )
    ).toBeInTheDocument();
    expect(
      within(switchDialog).getByText("Nintendo Switch")
    ).toBeInTheDocument();
    expect(
      within(switchDialog).queryByText("Perfect Game")
    ).not.toBeInTheDocument();
    expect(
      within(switchDialog).queryByTestId("detail-perfect-badge")
    ).not.toBeInTheDocument();
    expect(
      within(switchDialog).getByRole("link", {
        name: /Open on Nintendo Switch/,
      })
    ).toHaveAttribute(
      "href",
      "https://www.nintendo.com/us/store/products/the-legend-of-zelda-tears-of-the-kingdom-switch/"
    );

    await user.click(
      within(switchDialog).getByRole("button", { name: "Close game details" })
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("falls back to the static collage button when /steam/games.json is unavailable", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("not found", { status: 404 })
    );
    const onOpenFallback = vi.fn();
    const user = userEvent.setup();

    renderMosaic({ onOpenFallback });

    const fallbackBtn = await screen.findByRole("button", {
      name: "Open Steam photos",
    });
    expect(screen.queryByTestId("steam-mosaic-loading")).toBeNull();
    await user.click(fallbackBtn);
    expect(onOpenFallback).toHaveBeenCalledWith(0);
  });
});
