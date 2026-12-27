# Language menu does not close on Escape or on a click outside

## What happens

On every page of the website, the language pill in the header (`LanguagePicker`,
`apps/web/src/components/language-picker/`) opens a list of the three languages. Once open, the list
stays open when the visitor presses Escape or clicks anywhere else on the page. The only ways to close
it are clicking the pill again or choosing a language.

## What should happen

- Pressing Escape while the menu is open closes it and leaves keyboard focus on the menu button (the pill).
- Clicking or tapping anywhere outside the menu (outside both the pill and the list) closes it.

## Cause

The picker was built in spec 022 (commit `754cf634`, decision D-09) as a native `<details>`/`<summary>`
"so it works without JavaScript". A native `<details>` only toggles when its `<summary>` is activated; browsers
give it no Escape handling and no light dismiss. The component adds no handler of its own, so nothing ever
closes the menu except the summary itself. The tests from spec 025 (`1baf1cf7`, `98a73753`) only cover
naming, the links and choosing a language, never closing.

## Acceptance criteria

- **AC-1** — On `/pt-br/terms-of-use`:
  1. Open the language pill and press Escape: the list disappears and the focus ring is on the pill.
  2. Open the pill, move the focus to a language link inside the list (e.g. Tab to "Español"), press
     Escape: the list disappears and the focus moves back to the pill.
  3. Open the pill and click on the page text: the list disappears.
- **AC-2** — The pill still opens and closes the list when clicked (or activated with Enter/Space) repeatedly.
- **AC-3** — Clicking a language inside the list still navigates to the same page in that language
  (`e2e/language-picker.e2e.ts` keeps passing); a click inside the list must not be treated as "outside"
  and close the menu before the link is followed.
- **AC-4** — The HTML the server sends (view source, or `curl` the page) still contains the picker as a
  `<details>` element with a `<summary>` and the three language links (`/pt-br/…`, `/es/…`, `/en/…`), so the
  picker keeps working without JavaScript (D-09 of spec 022 / ER-04).
- **AC-5** — Escape when the menu is closed does nothing: focus does not jump to the pill.
- **AC-6** — The pill keeps its accessible name `"<label>: <native language name>"` and the current language
  keeps `aria-current="page"`.

## Note for whoever writes the fix

Not an acceptance criterion because it can't be observed by using the site: any document-level listeners
added for Escape or outside clicks must be removed when the picker unmounts or the menu closes, so client
navigation doesn't pile up listeners.

## Test

`apps/web/src/components/language-picker/language-picker.component.test.tsx`, three tests (AC-1):

- "closes the open menu on Escape and puts the focus back on the menu button"
- "closes the open menu on Escape pressed on a language link and moves the focus to the menu button"
  (focus starts on a link inside the list, so it proves the focus actually moves to the pill)
- "closes the open menu when clicking outside it"

All three fail today with `expected true to be false` (the `<details>` stays open).

## Open points and assumptions

- The report doesn't say whether Escape should work when focus is inside the list (on a language link)
  rather than on the pill. Decided yes (AC-1.2): Escape anywhere inside the open menu closes it and moves
  focus to the pill.
- "Outside" is assumed to mean outside the whole `<details>` (pill + list); clicks inside the list are not outside.
- Whether focus moving out of the menu with Tab should also close it is not covered by the report; left open.
- Assumed the no-JavaScript behavior of D-09 must be kept, so the fix should enhance the `<details>` rather
  than replace it with a JS-only menu.
