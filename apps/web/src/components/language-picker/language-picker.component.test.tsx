import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguagePicker } from "./language-picker.component";

const mockPathname = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({ usePathname: mockPathname }));

describe("LanguagePicker", () => {
  beforeEach(() => {
    mockPathname.mockReturnValue("/pt-br/terms-of-use");
  });

  it("names the picker after the label and the current language", () => {
    render(<LanguagePicker locale="pt-br" label="Language" />);

    expect(screen.getByText("PT").closest("summary")).toHaveAttribute(
      "aria-label",
      "Language: Português",
    );
  });

  it("lists the three languages linking the current path under each locale", () => {
    render(<LanguagePicker locale="pt-br" label="Language" />);

    expect(screen.getAllByRole("link", { hidden: true })).toHaveLength(3);
    expect(screen.getByRole("link", { name: /Português/, hidden: true })).toHaveAttribute(
      "href",
      "/pt-br/terms-of-use",
    );
    expect(screen.getByRole("link", { name: /Español/, hidden: true })).toHaveAttribute(
      "href",
      "/es/terms-of-use",
    );
    expect(screen.getByRole("link", { name: /English/, hidden: true })).toHaveAttribute(
      "href",
      "/en/terms-of-use",
    );
  });

  it("marks only the current language as the current page", () => {
    mockPathname.mockReturnValue("/es");
    render(<LanguagePicker locale="es" label="Language" />);

    expect(screen.getByRole("link", { name: /Español/, hidden: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: /English/, hidden: true })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("link", { name: /English/, hidden: true })).toHaveAttribute("href", "/en");
  });

  it("links the home of each locale when the path is outside the current locale", () => {
    mockPathname.mockReturnValue("/");
    render(<LanguagePicker locale="en" label="Language" />);

    expect(screen.getByRole("link", { name: /Español/, hidden: true })).toHaveAttribute("href", "/es");
  });

  it("closes the open menu on Escape and puts the focus back on the menu button", async () => {
    const user = userEvent.setup();
    render(<LanguagePicker locale="pt-br" label="Language" />);
    const button = screen.getByText("PT").closest("summary") as HTMLElement;
    const menu = button.closest("details") as HTMLDetailsElement;

    await user.click(button);
    expect(menu.open).toBe(true);

    await user.keyboard("{Escape}");

    expect(menu.open, "the language menu should close on Escape").toBe(false);
    expect(button).toHaveFocus();
  });

  it("closes the open menu on Escape pressed on a language link and moves the focus to the menu button", async () => {
    const user = userEvent.setup();
    render(<LanguagePicker locale="pt-br" label="Language" />);
    const button = screen.getByText("PT").closest("summary") as HTMLElement;
    const menu = button.closest("details") as HTMLDetailsElement;
    const link = screen.getByRole("link", { name: /Español/ });

    await user.click(button);
    expect(menu.open).toBe(true);
    link.focus();
    expect(link).toHaveFocus();

    await user.keyboard("{Escape}");

    expect(menu.open, "the language menu should close on Escape from a language link").toBe(false);
    expect(button).toHaveFocus();
  });

  it("closes the open menu when clicking outside it", async () => {
    const user = userEvent.setup();
    render(
      <>
        <p>Page content</p>
        <LanguagePicker locale="pt-br" label="Language" />
      </>,
    );
    const button = screen.getByText("PT").closest("summary") as HTMLElement;
    const menu = button.closest("details") as HTMLDetailsElement;

    await user.click(button);
    expect(menu.open).toBe(true);

    await user.click(screen.getByText("Page content"));

    expect(menu.open, "the language menu should close on a click outside it").toBe(false);
  });
});
