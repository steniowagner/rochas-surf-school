import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguagePicker } from "./language-picker.component";

const mockPathname = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({ usePathname: mockPathname }));

const renderPicker = () => {
  render(
    <>
      <button type="button">Elsewhere</button>
      <LanguagePicker locale="pt-br" label="Language" />
    </>,
  );
  const button = screen.getByText("PT").closest("summary") as HTMLElement;
  const menu = button.closest("details") as HTMLDetailsElement;
  return { button, menu };
};

describe("LanguagePicker dismissal", () => {
  beforeEach(() => {
    mockPathname.mockReturnValue("/pt-br/terms-of-use");
  });

  it("still opens and closes when the pill is clicked repeatedly", async () => {
    const user = userEvent.setup();
    const { button, menu } = renderPicker();

    await user.click(button);
    expect(menu.open).toBe(true);
    await user.click(button);
    expect(menu.open).toBe(false);
    await user.click(button);
    expect(menu.open).toBe(true);
  });

  it("does not treat a press inside the list as outside", async () => {
    const user = userEvent.setup();
    const { button, menu } = renderPicker();
    const link = screen.getByRole("link", { name: /Español/ });
    // jsdom does not navigate; keep the click from being followed so only the dismissal is tested.
    link.addEventListener("click", (event) => event.preventDefault());

    await user.click(button);
    await user.pointer({ keys: "[MouseLeft>]", target: link });

    expect(menu.open).toBe(true);
  });

  it("ignores Escape while the menu is closed", async () => {
    const user = userEvent.setup();
    const { button, menu } = renderPicker();
    const elsewhere = screen.getByRole("button", { name: "Elsewhere" });

    await user.click(button);
    await user.click(button);
    elsewhere.focus();
    await user.keyboard("{Escape}");

    expect(menu.open).toBe(false);
    expect(elsewhere).toHaveFocus();
  });

  it("removes its document listeners when the menu closes and when the picker unmounts", async () => {
    const user = userEvent.setup();
    const removeSpy = vi.spyOn(document, "removeEventListener");
    const { unmount } = render(<LanguagePicker locale="pt-br" label="Language" />);
    const button = screen.getByText("PT").closest("summary") as HTMLElement;

    await user.click(button);
    await user.click(button);
    expect(removeSpy).toHaveBeenCalledWith("keydown", expect.any(Function));

    await user.click(button);
    removeSpy.mockClear();
    unmount();
    expect(removeSpy).toHaveBeenCalledWith("keydown", expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith("pointerdown", expect.any(Function));
    removeSpy.mockRestore();
  });
});
