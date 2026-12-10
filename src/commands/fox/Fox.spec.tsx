import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  userEvent,
  within,
} from "../../utils/test-utils";
import Fox from "./index";

describe("Fox gallery", () => {
  beforeEach(() => {
    Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
      configurable: true,
      value() {
        this.setAttribute("open", "");
      },
    });
    Object.defineProperty(HTMLDialogElement.prototype, "close", {
      configurable: true,
      value() {
        this.removeAttribute("open");
      },
    });
    Element.prototype.scrollTo = vi.fn();
    document.body.style.overflow = "";
  });

  it("renders a pure photo-only masonry gallery with zero text overlays or filter clutter", () => {
    render(<Fox />);
    const gallery = screen.getByTestId("fox");
    expect(gallery).toBeInTheDocument();
    expect(gallery.textContent).toBe("");
    expect(screen.getByTestId("fox-masonry")).toBeInTheDocument();
    expect(within(gallery).getAllByRole("button")).toHaveLength(24);
  });

  it("opens the pure fullscreen lightbox on click, navigates via controls/keys/thumbnails, and closes cleanly", async () => {
    const user = userEvent.setup();
    render(<Fox />);

    const firstCard = screen.getByRole("button", {
      name: /A red fox smiling beneath pink cherry blossoms/i,
    });
    await user.click(firstCard);

    const dialog = screen.getByRole("dialog", { name: "Fox Gallery" });
    expect(dialog.textContent).toBe("");
    expect(
      within(dialog).getByRole("img", {
        name: /A red fox smiling beneath pink cherry blossoms/i,
      })
    ).toBeInTheDocument();

    await user.click(
      within(dialog).getByRole("button", { name: "Next photo" })
    );
    expect(
      within(dialog).getByRole("img", {
        name: /A fluffy red fox looking up at falling snowflakes/i,
      })
    ).toBeInTheDocument();

    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    expect(
      within(dialog).getByRole("img", {
        name: /A red fox smiling beneath pink cherry blossoms/i,
      })
    ).toBeInTheDocument();

    await user.click(
      within(dialog).getByRole("button", { name: /^Photo 9:/i })
    );
    expect(
      within(dialog).getByRole("img", {
        name: /A pure white arctic fox smiling in the snow/i,
      })
    ).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(firstCard);
  });
});
