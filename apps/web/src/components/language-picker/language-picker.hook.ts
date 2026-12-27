import { usePathname } from "next/navigation";
import { type SyntheticEvent, useEffect, useRef, useState } from "react";

import { locales } from "@/i18n/locales";

import type { LanguageOption, UseLanguagePickerProps } from "./language-picker.types";

/** Each language's link to the page being shown: the same path with the first segment swapped. */
export const useLanguagePicker = ({ locale }: UseLanguagePickerProps) => {
  const pathname = usePathname();
  const rest = pathname.startsWith(`/${locale}`) ? pathname.slice(locale.length + 1) : "";
  const menuRef = useRef<HTMLDetailsElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const options: LanguageOption[] = locales.map((option) => ({
    locale: option,
    href: `/${option}${rest}`,
  }));

  // A native <details> only closes from its <summary>: add Escape and light dismiss while it is open.
  useEffect(() => {
    const menu = menuRef.current;
    if (!isOpen || !menu) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      menu.open = false;
      menu.querySelector("summary")?.focus();
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!menu.contains(event.target as Node)) menu.open = false;
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  const handleToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
    setIsOpen(event.currentTarget.open);
  };

  return { options, menuRef, handleToggle };
};
