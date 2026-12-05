# APG pattern references — bespoke widget classes

The [APG patterns index](https://www.w3.org/WAI/ARIA/apg/patterns/) is the
reference for keyboard maps + required ARIA. For every bespoke widget class
in `{component inventory}`, the audit produces a **keyboard-map diff**
(ours vs APG) and an **ARIA attribute checklist**.

Diff template per widget:

| Key / attribute | APG demands | Ours (file:line) | Verdict |
|---|---|---|---|
| Tab | single stop into the widget | | |
| ↓ / ↑ | move option/cell focus, aria-activedescendant | | |
| Enter / Space | activate / select | | |
| Esc | close popup, focus returns to trigger | | |
| Home / End | first/last (list-like widgets) | | |
| role + required states | per pattern below | | |

Verdict per widget is **repair-in-place** or **replace with the
component-library/APG implementation** — prefer deletion of bespoke code
when a library component already implements the pattern and its slots
reproduce the visual design (visual identity is a constraint, not a
candidate).

## Pattern demands

- **Combobox** (<https://www.w3.org/WAI/ARIA/apg/patterns/combobox/>):
  `role=combobox` + `aria-expanded` + `aria-controls` + `aria-autocomplete`
  on the input; popup is `listbox`/`grid`/`tree`/`dialog`; **DOM focus stays
  on the input**, highlighted option tracked with `aria-activedescendant`
  (except dialog popups); Down/Up open and cycle, Enter accepts, Esc closes,
  typing filters; labelled by `label` or `aria-labelledby`. A fixed-option
  picker should be a native `select` or the select-only variant.
- **Listbox** (<https://www.w3.org/WAI/ARIA/apg/patterns/listbox/>):
  `role=listbox` with `role=option` children (`aria-selected` follows
  focus), **one tab stop** for the whole list, arrow navigation.
- **Dialog** (<https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/>,
  <https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/>): focus moves in
  on open, Tab trapped inside, Esc closes, focus returns to the opener;
  `aria-labelledby`/`aria-describedby` wire title/description; initial focus
  on the first meaningful control.
- **Menu** (<https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/>,
  <https://www.w3.org/WAI/ARIA/apg/patterns/menubar/>): trigger with
  `aria-haspopup="menu"` + `aria-expanded` (+ `aria-controls`); open moves
  focus to the first item (or last with Up+Enter); arrows cycle, char keys
  jump, Home/End, Esc closes and returns focus; `role=menu`/`menuitem`.
- **Tabs** (<https://www.w3.org/WAI/ARIA/apg/patterns/tabs/>):
  `tablist`/`tab`/`tabpanel` wired by ids; **roving tabindex** (active `0`,
  rest `-1`); arrows move tabs, Home/End jump, activation model chosen
  deliberately; tablist labelled; focusable-less panels get `tabIndex={0}`.
- **Slider / multi-thumb**
  (<https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/>): each
  thumb `role=slider` with `aria-valuenow`/`min`/`max`/`valuetext`; arrows
  ±1 step, PageUp/Down larger, Home/End min/max; value announced as text;
  thumbs reachable by Tab, never trapping it.
- **Grid** (<https://www.w3.org/WAI/ARIA/apg/patterns/grid/>): the grid is
  **one tab stop**; arrows navigate cells; Enter/F2 activates cell content;
  only focusable cell content joins the page tab sequence.
- **Toolbar + landmarks** (supporting): pill rows follow
  <https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/> — labelled group,
  arrow-key navigation, `aria-pressed`/`aria-expanded` on pills, removal ×
  as a *named* button inside; global structure follows
  <https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/> — banner/nav/main/
  search/contentinfo, the SR rotor depends on these.

## Calibration — `{widget classes}`: "Ours" per pattern

Under each pattern you use, list this repo's bespoke widgets of that class
with `file:line` and their verdict, plus the correct in-repo reference to
copy when one exists. The Silice instance works every class through
(autocompletes, selectors, an overlay menu, a year-range slider, the data
grids) — including its MUI-specific notes (dialog focus props banned;
`renderCell` must use the `tabIndex` param), which a port replaces with its
own library's rules.
