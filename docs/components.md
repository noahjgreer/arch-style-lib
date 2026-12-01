# Components

All classes are namespaced `arch-` to avoid collisions with app-specific
CSS. Markup examples below assume `css/arch.css` is loaded.

## Glass

The signature surface. Apply `.arch-glass` to any element — it keeps that
element's own `border-radius`. `.arch-glass-panel` adds sensible rounding +
padding for a card/panel; `.arch-glass-strong` increases the tint for
elements that need to stay legible over busy backgrounds.

```html
<div class="arch-glass arch-glass-panel">
    <h2>Card title</h2>
    <p>Body content.</p>
</div>
```

Tunable per-instance via inline custom properties:

```html
<div class="arch-glass" style="--arch-glass-blur: 16px; --arch-glass-mix: 20%;">…</div>
```

See [behaviors.md#glass](./behaviors.md#glass) for runtime blur control and
adaptive light/dark reflex based on a background image.

**Flat mode:** set `data-arch-glass="off"` on `<html>` to drop every
`.arch-glass` element's reflex edges and drop shadow, square all corners to
`0.5rem`, and run every token-timed transition at 3x speed. The tint and the
frosted backdrop blur stay. It's lighter to paint on older devices.

```js
document.documentElement.dataset.archGlass = "off"; // delete the attribute to restore glass
```

## Button — `.arch-btn`

```html
<button class="arch-btn">Solid</button>
<button class="arch-btn arch-btn--ghost">Ghost</button>
<button class="arch-btn arch-btn--ghost arch-btn--plain">Plain</button>
<button class="arch-btn arch-glass arch-btn--glass">Glass</button>
<button class="arch-btn arch-btn--icon" aria-label="Add">+</button>
<button class="arch-btn arch-btn--sm">Small</button>
```

Retint a single button with `style="--arch-accent: var(--arch-green)"`.

On hover a solid button fades a little, an icon button takes `--arch-fill-4`, and
a ghost button takes `--arch-control-fill-hover`, since a fade barely shows on an
outline with nothing behind it.

`.arch-btn--plain` with `--ghost` drops the ring: a quiet text or icon action
beside a heading or in a row of text (All · None, an info toggletip). It keeps
the ghost's hover fill and every button's focus ring.

## Text field — `.arch-input`

A single-line text input, pill-rounded to match the rest of the library.
Pairs with `.arch-glass` the same way `.arch-btn` does — add
`.arch-input--glass` alongside `.arch-glass` for the frosted treatment; on
its own it falls back to a flat fill. `.arch-input--sm` shrinks padding/font
for compact contexts (inline with a small button, list rows).

The fill is `--arch-control-fill`, and hover takes `--arch-control-fill-hover`,
the hover every neutral control shares (a field, a select, a ghost button).
Set both to give a project's fields its own fill.

```html
<input class="arch-input" type="text" placeholder="Untitled project" />
<input class="arch-input arch-glass arch-input--glass" type="text" placeholder="Untitled project" />
<input class="arch-input arch-input--sm" type="text" />
```

## Search field — `.arch-search`

An `.arch-input` of type `search` with a leading magnifier and a trailing
clear button, so every search box looks the same. Each icon sits in a square
the field's height (`--arch-search-slot`), and the input is padded by one on
both sides. The clear button shows once the field holds text: it reads
`:placeholder-shown`, so the input **needs a placeholder**. The browser's own
cancel button is hidden. `.arch-search--sm` goes with `.arch-input--sm`.
Wire it with `bindSearchField()` ([behaviors](behaviors.md#search-field)).
The root is a `<div>`, not a `<label>`, so the clear button's name doesn't
become the field's: name the input with `aria-label`, or leave it to the
placeholder.

```html
<div class="arch-search arch-search--sm">
    <span class="arch-icon arch-search__icon" data-icon="search" aria-hidden="true"></span>
    <input class="arch-input arch-input--sm arch-search__input" type="search" placeholder="Search fabrics" aria-label="Search fabrics" />
    <button class="arch-search__clear" type="button" aria-label="Clear search"><span class="arch-icon" data-icon="x" aria-hidden="true"></span></button>
</div>
```

## Badge — `.arch-badge`, `.arch-dot`

```html
<span class="arch-badge">12</span>
<span class="arch-badge arch-badge--outline">Draft</span>
<span class="arch-dot"></span>
```

## Callout — `.arch-callout`

A note set into the flow of a page: an icon, then its text. The fill and the
hairline round it are tints of `--arch-callout-color` (the accent by default),
and the text keeps the page's colour, so it stays readable on any tint. The
icon is centred on the first line however the text wraps.

```html
<p class="arch-callout arch-callout--warning">
    <span class="arch-icon" data-icon="triangle-alert" aria-hidden="true"></span>
    <span>This panel is 13% stretched, so it will sew up out of shape.</span>
</p>
```

Variants: `--warning` (orange), `--danger` (red), `--success` (green). Any other
tint: set `--arch-callout-color`.

## Loading — `.arch-spinner`, `.arch-loading`, `.arch-progress`

One vocabulary for waiting. A spinner is a wait with no measure; a progress bar
is one with a measure (or, indeterminate, a wait that needs more presence than
a spinner, such as a whole-screen load).

```html
<!-- A ring on its own: say what it's waiting for next to it, or label it. -->
<span class="arch-spinner" role="status" aria-label="Loading"></span>

<!-- A status line led by a ring: toggle the class, the text stays yours. -->
<p class="arch-loading">Loading your library…</p>

<!-- How far along: --arch-progress from 0 to 1, on the bar. -->
<div class="arch-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" style="--arch-progress: 0.4">
    <div class="arch-progress__fill"></div>
</div>

<!-- No measure: a band sweeps across. -->
<div class="arch-progress arch-progress--indeterminate" role="progressbar"><div class="arch-progress__fill"></div></div>
```

Notes:

- **Each fades in after `--arch-loading-delay` (300ms by default)**, so a wait
  too short to notice shows nothing rather than a flicker. Set it to `0s` where
  the indicator is the only feedback a click gets.
- **The motion is transform and opacity only**, which browsers keep animating
  off the main thread, so the page still looks alive while a long synchronous
  task holds it.
- `.arch-loading` draws its ring as a `::before`, so a status element that also
  shows results or errors becomes a loading one by its class alone.
- Under `prefers-reduced-motion` the ring turns slowly (a still ring reads as
  stuck) and the band breathes in place; under forced colours both are drawn
  in system colours.
- Tunables: `--arch-spinner-size` (default `1em`), `--arch-progress-height`
  (default `0.25rem`).

## Popover — `.arch-popover`

Chrome only — pair with [`js/popover.js`](./behaviors.md#popover) for
positioning and open/close state. **Place it outside any `.arch-glass`
ancestor** — see the gotcha note in [behaviors.md](./behaviors.md#popover).

```html
<div class="arch-popover arch-glass" id="menu" role="menu">
    <div class="arch-popover__notch"></div>
    …items…
</div>
```

## Menu — `.arch-menu-bar`, `.arch-menu`

A desktop-style application menu bar: a row of text triggers, each dropping a
stacked list of rows. Normally you don't write this markup —
[`js/menu.js`](./behaviors.md#menu) builds all of it from a definition array —
but the classes are here for anything hand-rolled.

Deliberately **not** a column of `.arch-btn`/`.arch-toggle-btn` pills in a
popover: a pill carries its own surface, so a stack of them reads as loose
buttons sharing a panel. A menu row has no surface until hovered, spans the
panel's full width, and aligns its label against every other row's — that
shared leading slot (`.arch-menu__lead`, always reserved whether or not the
row has an icon) is most of what makes a list read as one menu. An icon in the
slot is sized to it (`1em`), so it never overflows the row.

For the same reason, use `.arch-menu__item--check` for an on/off row *inside a
menu* even in a project that otherwise standardizes on `.arch-toggle-btn` — it
keeps that component's hollow→filled state dot, in the menu's own row idiom.

```html
<nav class="arch-menu-bar">
    <button class="arch-menu-bar__trigger" type="button" aria-haspopup="true">Project</button>
    <div class="arch-menu-bar__spacer"></div>
    <button class="arch-menu-bar__trigger" type="button" aria-haspopup="true">Account</button>
</nav>

<!-- Sibling of the bar at <body> level — same containing-block gotcha as any popover. -->
<div class="arch-popover arch-popover--menu arch-glass" data-arch-popover>
    <div class="arch-menu" role="menu">
        <button class="arch-menu__item" type="button" role="menuitem">
            <span class="arch-menu__lead"><span class="arch-icon" data-icon="plus"></span></span>
            <span class="arch-menu__label">New project</span>
            <span class="arch-menu__shortcut">Ctrl+N</span>
        </button>

        <div class="arch-menu__separator" role="separator"></div>
        <div class="arch-menu__group-label">Preferences</div>

        <label class="arch-menu__item arch-menu__item--check" role="menuitemcheckbox">
            <input class="arch-menu__check-input" type="checkbox" checked />
            <span class="arch-menu__lead"><span class="arch-menu__state"></span></span>
            <span class="arch-menu__label">Dark theme</span>
        </label>

        <button class="arch-menu__item" type="button" role="menuitem" aria-haspopup="true">
            <span class="arch-menu__lead"></span>
            <span class="arch-menu__label">Recent</span>
            <span class="arch-icon arch-menu__marker" data-icon="chevron.right"></span>
        </button>

        <div class="arch-menu__text">you@example.com</div>
        <div class="arch-menu__custom">…any control the app builds itself…</div>
    </div>
</div>
```

Rows: `.arch-menu__item` (`--check` / `--disabled` / `--active`, the last set by
`menu.js` on the keyboard-focused row so arrow keys and the mouse highlight
identically), `.arch-menu__separator`, `.arch-menu__group-label`,
`.arch-menu__text`, `.arch-menu__custom`. `.arch-menu-bar__spacer` pushes
everything after it to the far end of the bar.

## Select — `.arch-select`

A dropdown in the library's own look, replacing the OS's native `<select>`
list. Normally built by [`js/select.js`](./behaviors.md#select) from an existing
`<select>`, which stays in the page (hidden) as the source of truth. The list
is an ordinary [menu](#menu--arch-menu-bar-arch-menu) panel: `<optgroup>`s become
captioned sections, and the selected row carries a check in the leading slot.
At rest it has no fill; on hover it takes `--arch-control-fill-hover`.

```html
<button class="arch-select arch-glass" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false">
    <span class="arch-select__value">Chores</span>
    <span class="arch-icon arch-select__chevron" data-icon="chevron-down"></span>
</button>

<!-- At <body> level — same containing-block gotcha as any popover. -->
<div class="arch-popover arch-popover--menu arch-glass arch-select-panel">
    <div class="arch-menu" role="listbox">
        <div class="arch-menu__group-label">Lists</div>
        <button class="arch-menu__item" type="button" role="option" aria-selected="true">
            <span class="arch-menu__lead"><span class="arch-icon" data-icon="check"></span></span>
            <span class="arch-menu__label">Chores</span>
        </button>
    </div>
</div>
```

The trigger copies the source `<select>`'s classes, so give the select
`arch-glass` (or any class) to style the trigger. A select carrying
`.arch-input` (and `--sm`) keeps the text field's fill, height and inset, so
it sits in a form like the fields beside it. Long lists scroll inside
`.arch-menu`, not the panel, because `.arch-glass` clips its own overflow.
The hidden source select carries `.arch-select-source`.

## Range — `.arch-range`

A slider: a thin rounded track filled in `--arch-accent` up to the value, and
a raised white knob that grows under the pointer. It restyles a native
`<input type="range">` rather than replacing it, so dragging, clicking the
track, the arrow/Page/Home/End keys, touch and screen readers all keep the
browser's behaviour.

```html
<input class="arch-range" type="range" min="0" max="100" value="40" />
```

Firefox fills the track itself. Chromium and WebKit paint the fill from
`--arch-range-fill` (`0%`–`100%`), which [`js/range.js`](./behaviors.md#range)
keeps current. Without it the track shows unfilled. The element is
`--arch-control-height-sm × 0.75` tall, so the strip around the track can be
grabbed too. Tunable per instance: `--arch-range-thumb`, `--arch-range-track`,
`--arch-range-track-fill`.

## Modal — `.arch-modal`

Centered glass dialog over a dimmed, blurred backdrop. Chrome only — toggle
the `arch-modal-backdrop--open` class on the backdrop to show it. Dismissal
(backdrop click, Escape, focus return) is deliberately left to the consumer,
since a *blocking* dialog wants none of it.

Same containing-block gotcha as the popover: `position: fixed` inside a
`.arch-glass` (or any `backdrop-filter`) ancestor positions against that
ancestor, not the viewport — keep the backdrop a direct child of `<body>`.

```html
<div class="arch-modal-backdrop" id="picker">
    <div class="arch-modal arch-glass" role="dialog" aria-modal="true" aria-labelledby="picker-title">
        <h2 class="arch-modal__title" id="picker-title">Choose a project</h2>
        <div class="arch-modal__body">…scrolls if tall…</div>
        <div class="arch-modal__actions">
            <button class="arch-btn" type="button">Continue</button>
        </div>
    </div>
</div>
```

Tunables: `--arch-modal-width` (default `32rem`), `--arch-modal-max-block`
(default `85vh`).

## Switcher — `.arch-switcher`

Segmented control with an animated sliding pill. Pair with
[`initSwitcher()`](./behaviors.md#switcher).

```html
<div class="arch-switcher arch-glass" id="tabs">
    <button class="arch-switcher__tab arch-switcher__tab--active">Day</button>
    <button class="arch-switcher__tab">Week</button>
    <button class="arch-switcher__tab">Month</button>
</div>
```

For native keyboard/screen-reader semantics, build it from radio inputs
instead and pair with [`initRadioSwitcher()`](./behaviors.md#switcher) —
the active-tab highlight is handled by CSS `:has()`, no class toggling
needed:

```html
<fieldset class="arch-switcher arch-glass" id="tabs">
    <label class="arch-switcher__tab">
        <input type="radio" name="range" c-option="day" checked />Day
    </label>
    <label class="arch-switcher__tab">
        <input type="radio" name="range" c-option="week" />Week
    </label>
    <label class="arch-switcher__tab">
        <input type="radio" name="range" c-option="month" />Month
    </label>
</fieldset>
```

### Vertical — `.arch-switcher--vertical`

The same control turned down a sidebar: tabs stack, and the pill slides on Y.
A vertical tab lays its own contents out in a column too, so an icon over a
caption needs nothing but `.arch-switcher__label` on the caption — which stays
on one line (ellipsized), since a wrapped caption would make one tab taller
than its siblings and the sliding pill assumes every tab is an equal share of
the container.

```html
<div class="arch-switcher arch-switcher--vertical arch-glass" id="places">
    <button class="arch-switcher__tab arch-switcher__tab--active">
        <span class="arch-icon" data-icon="house"></span>
        <span class="arch-switcher__label">Home</span>
    </button>
    <button class="arch-switcher__tab">
        <span class="arch-icon" data-icon="tray"></span>
        <span class="arch-switcher__label">Inbox</span>
    </button>
</div>
```

### Small — `.arch-switcher--sm`

The whole switcher is `--arch-control-height-sm` tall (its tabs give up the
inset), so it sits level with the `.arch-btn--sm` / `.arch-input--sm` fields
beside it in a form row.

## Toolbar — `.arch-toolbar`

A bar holding a row of controls — the same box a switcher is (inset by
`--arch-bar-pad`, `--arch-bar-height` tall), so a toolbar, a switcher and an
area type chip on one line are one height and the icon buttons inside line up
with the switcher's tabs. No background of its own: add `.arch-glass` for a
floating surface, or a flat fill when it already sits on glass.

```html
<div class="arch-toolbar arch-glass" role="toolbar">
    <button class="arch-btn arch-btn--icon" aria-label="Refresh">
        <span class="arch-icon" data-icon="refresh-cw"></span>
    </button>
</div>
```

`.arch-toolbar--vertical` stacks the controls instead.

## Toggle — `.arch-toggle`

An iOS-style switch. Built on a native `<input type="checkbox">` for
keyboard/screen-reader support — no JS required, driven entirely by
`:checked`. Retint like a button via `--arch-accent`.

```html
<label class="arch-toggle">
    <input class="arch-toggle__input" type="checkbox" />
    <span class="arch-toggle__track"></span>
    <span class="arch-toggle__label">Mirror seams</span>
</label>
```

## Toggle button — `.arch-toggle-btn`

A button-shaped toggle for toolbars and filter rows: a glass pill that reads
neutral (`--arch-fg`) when off and accent-tinted when on, with a small state
dot at its leading edge so it's recognizable as a toggle rather than an action
button. Deliberately quieter than `.arch-btn`'s solid fill — it's meant to sit
beside switchers and inputs without out-shouting the content it controls. Use
`.arch-toggle` instead when the control is a settings-style on/off switch in a
list of them; use this when it belongs in a row of buttons.

Combine with `.arch-glass` for the frosted surface. Both states only ever set
`background-color`, never `box-shadow`, so the glass reflex highlights survive
the accent tint rather than being replaced by it. Retint via `--arch-accent`.

Checkbox-driven (no JS — state lives in the input, keyboard/screen-reader
semantics come free; prefer this form):

```html
<label class="arch-toggle-btn arch-glass">
    <input class="arch-toggle-btn__input" type="checkbox" checked />
    <span class="arch-toggle-btn__label">Follow</span>
</label>
```

Button-driven, for when the state is owned elsewhere — flip `aria-pressed` in
your own code:

```html
<button class="arch-toggle-btn arch-glass" type="button" aria-pressed="true">
    <span class="arch-toggle-btn__label">Follow</span>
</button>
```

Sizing deliberately mirrors the button/input scale so the three read as peers
in one row: the base matches `.arch-btn`, and `.arch-toggle-btn--sm` matches
`.arch-btn--sm` and `.arch-input--sm`.

**Switch style.** Set `data-arch-toggle-style="switch"` on any ancestor
(usually `<html>`, as a user preference) and every toggle button inside
becomes its label followed by a standalone sliding switch (off:
`--arch-fill-3` track, `--arch-fill-2` hovered; on: `--arch-accent`), with
no pill: no fill, padding or shadow, and the label in `--arch-fg` whether on
or off. The switch has iOS's proportions (1.65 : 1), its height 70% of
`--arch-control-height` (75% of `--arch-control-height-sm` for `--sm`), set
as `--arch-switch-height`. An auto start margin sends it to the far end when
the toggle is stretched to a row's width, as a settings list sets its
switches. The markup stays the same, so a project can offer the switch as an
option without touching its controls.

Under `forced-colors` (Windows High Contrast) the dot and the switch opt out
of colour forcing (`forced-color-adjust: none`) and draw in system colours:
the dot in the label's text colour at full opacity, the switch as a `Canvas`
thumb ringed in `CanvasText` on a `GrayText` (off) or `Highlight` (on) track.

## Scrollbars

`css/scrollbar.css` restyles **every** scrolling element — slim, rounded,
transparent-tracked, drawn from the `--arch-fill-*` tokens so it adapts to
light/dark for free. There's no class to apply: a scrollbar isn't something
markup opts into, and the point is that a consuming app doesn't show chunky
square platform scrollbars (Windows 10 Chromium especially) beside its glass
panels.

Knobs, all on `:root`:

| Property | Default | Notes |
| --- | --- | --- |
| `--arch-scrollbar-size` | `0.75rem` | Width of the gutter, i.e. the grab target. |
| `--arch-scrollbar-inset` | `0.25rem` | Transparent border clipped out of the thumb, so the visible bar reads slimmer than the gutter without shrinking the hit area. |
| `--arch-scrollbar-radius` | `--arch-radius-round` | |
| `--arch-scrollbar-thumb` | `--arch-fill-4` | Resting thumb, Chromium/Safari. |
| `--arch-scrollbar-thumb-hover` | `--arch-fill-3` | Chromium/Safari only. |
| `--arch-scrollbar-thumb-active` | `--arch-fill-2` | Chromium/Safari only. |
| `--arch-scrollbar-thumb-static` | `--arch-fill-3` | Firefox's single, stateless thumb color — deliberately a step stronger than `--arch-scrollbar-thumb`, since there's no hover state to brighten it. |
| `--arch-scrollbar-track` | `transparent` | |

```html
<!-- Scrolls, but shows no scrollbar — for a region with its own affordance -->
<div class="arch-scrollbar-none">…</div>
```

**Two implementations, deliberately mutually exclusive.** Chromium and Safari
get `::-webkit-scrollbar` (transparent track, inset rounded thumb, hover and
active states); Firefox gets the standard `scrollbar-width: thin` +
`scrollbar-color`, which offers no radius or hover control but already draws a
rounded thumb at that width. They're split rather than both being declared,
because **Chromium 121+ ignores the `::-webkit-*` pseudo-elements on any
element that also sets the standard properties** — declaring both silently
downgrades Chromium to the plainer version.

The split probes `@supports not selector(::-webkit-scrollbar-thumb)`, **not
`::-webkit-scrollbar`** — Firefox parses that one for web-compat and reports
it supported, so gating on it turns off the Firefox branch *in Firefox* and
leaves platform scrollbars everywhere. Verified in Firefox 153.

Not set here, on purpose: `scrollbar-gutter: stable`. Reserving the gutter
whether or not content overflows is a per-layout decision (it prevents a
reflow when a list grows past its container, at the cost of a permanent strip
of dead space), so set it on the specific scroll containers that want it.

## Reset

`css/reset.css` normalizes box-sizing/margins, sets base typography
(`h1`–`h6`, `body`), and styles bare `<blockquote>`/`<cite>` elements
(`.align-left` modifier available). It's intentionally minimal — style
everything else yourself or add a new component file.
