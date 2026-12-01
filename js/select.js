/**
 * arch-style-lib :: select
 * Replaces a native <select>'s look with a glass trigger and a dropped
 * .arch-menu listbox, while the <select> itself (hidden) stays the single
 * source of truth: `select.value`, `selectedIndex`, `hidden`, `disabled`,
 * `title`, `aria-label`, its classes, `focus()`, option `dataset`s and
 * "change" listeners all keep working, so existing code driving the select
 * needs no changes.
 *
 * See css/components/select.css for the markup this produces and
 * docs/behaviors.md for the API.
 */

import { positionPopover, closePopover } from "./popover.js";

let count = 0;

/** How long a pause ends a typed search, matching native selects. */
const TYPEAHEAD_MS = 700;

/**
 * Builds the custom control next to `select` and hides the native one.
 *
 * Options repopulated later (innerHTML, appendChild, disabled toggles…) and
 * attribute changes (`hidden`, `disabled`, `title`, `class`, `aria-label`) are picked up by a
 * MutationObserver; `select.value = …` and `select.selectedIndex = …` re-sync
 * too. Only `option.selected = true` on an existing option goes unseen, so
 * call `sync()` after that.
 *
 * @param {HTMLSelectElement} select
 * @param {object} [options]
 * @param {(root?: HTMLElement) => void} [options.renderIcons] Pass
 *   `renderIcons` from icons.js to fill in the chevron/check glyphs; omit if
 *   the consumer renders icons itself (e.g. via watchIcons).
 * @param {object|(() => object)} [options.positionOptions] Passed through to
 *   positionPopover() on every open (a function is called each time, for
 *   values like a mobile tab bar's height that change with the viewport).
 * @returns {{ trigger: HTMLButtonElement, panel: HTMLElement, sync: () => void,
 *   open: () => void, close: () => void, destroy: () => void }}
 */
export function makeSelect(select, options = {}) {
    const { renderIcons, positionOptions } = options;
    const id = `arch-select-${++count}`;

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.id = id;
    // The select-only combobox pattern: focus stays on the trigger while the
    // arrow keys move an active row it points at.
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", `${id}-list`);
    trigger.innerHTML = `
        <span class="arch-select__value"></span>
        <span class="arch-icon arch-select__chevron" data-icon="chevron-down" aria-hidden="true"></span>
    `;
    const valueEl = trigger.querySelector(".arch-select__value");
    select.after(trigger);
    // A class rather than `hidden`, which stays the caller's to toggle and is mirrored onto the trigger.
    select.classList.add("arch-select-source");

    // A <label> around or `for` the select would otherwise point at a control
    // nobody can see: clicking its caption would do nothing, and the trigger
    // would go unnamed. Pointed at the trigger instead, until destroy.
    const labels = [...(select.labels ?? [])].map((label) => ({ label, htmlFor: label.getAttribute("for") }));
    for (const { label } of labels) label.htmlFor = id;

    // Appended to <body>: a panel inside an .arch-glass ancestor would be
    // positioned against (and clipped by) that ancestor — see popover.js.
    const panel = document.createElement("div");
    panel.className = "arch-popover arch-popover--menu arch-glass arch-select-panel";
    panel.innerHTML = `<div class="arch-menu" role="listbox" id="${id}-list"></div>`;
    const list = panel.firstElementChild;
    list.setAttribute("aria-labelledby", id);
    // Focus stays on the trigger throughout, so the list never has to hand it back.
    panel.addEventListener("pointerdown", (event) => event.preventDefault());
    document.body.appendChild(panel);

    let isOpen = false;
    let activeRow = null;
    /** Each row's option, rebuilt with the list. */
    let rowOptions = new Map();
    /** What the open list was built from, so a write that leaves the options alone doesn't rebuild rows under the pointer. */
    let builtFrom = "";

    function setActiveRow(row) {
        activeRow?.classList.remove("arch-menu__item--active");
        activeRow = row;
        activeRow?.classList.add("arch-menu__item--active");
        activeRow?.scrollIntoView({ block: "nearest" });
        if (activeRow) trigger.setAttribute("aria-activedescendant", activeRow.id);
        else trigger.removeAttribute("aria-activedescendant");
    }

    function rows() {
        return [...list.querySelectorAll(".arch-menu__item:not(.arch-menu__item--disabled)")];
    }

    function buildRow(option, index) {
        const row = document.createElement("button");
        row.type = "button";
        row.id = `${id}-option-${index}`;
        row.className = "arch-menu__item";
        row.tabIndex = -1;
        row.setAttribute("role", "option");
        row.innerHTML = `
            <span class="arch-menu__lead"><span class="arch-icon" data-icon="check" aria-hidden="true"></span></span>
            <span class="arch-menu__label"></span>
        `;
        row.querySelector(".arch-menu__label").textContent = option.textContent;
        if (option.title) row.title = option.title;
        if (option.disabled) {
            row.classList.add("arch-menu__item--disabled");
            row.disabled = true;
            row.setAttribute("aria-disabled", "true");
        }
        row.addEventListener("click", () => choose(option));
        row.addEventListener("pointermove", () => setActiveRow(row));
        rowOptions.set(row, option);
        return row;
    }

    /** The options' shape: labels, values and disabled states, groups included. */
    function optionsKey() {
        return [...select.querySelectorAll("optgroup, option")]
            .map((node) => (node instanceof HTMLOptGroupElement ? `[${node.label}]` : `${node.value}\u0000${node.textContent}\u0000${node.disabled}\u0000${node.title}`))
            .join("\u0001");
    }

    /** The check and `aria-selected` follow the selected option without rebuilding the rows. */
    function markSelected() {
        for (const [row, option] of rowOptions) {
            row.setAttribute("aria-selected", String(option.selected));
            row.querySelector(".arch-menu__lead .arch-icon").hidden = !option.selected;
        }
    }

    function buildList() {
        builtFrom = optionsKey();
        list.innerHTML = "";
        rowOptions = new Map();
        let index = 0;
        [...select.children].forEach((child, i) => {
            if (child instanceof HTMLOptGroupElement) {
                if (i > 0) {
                    const separator = list.appendChild(document.createElement("div"));
                    separator.className = "arch-menu__separator";
                    separator.setAttribute("role", "separator");
                }
                if (child.label) {
                    const caption = list.appendChild(document.createElement("div"));
                    caption.className = "arch-menu__group-label";
                    caption.textContent = child.label;
                }
                [...child.children].forEach((option) => list.appendChild(buildRow(option, index++)));
            } else if (child instanceof HTMLOptionElement) {
                list.appendChild(buildRow(child, index++));
            }
        });
        markSelected();
        renderIcons?.(panel);
    }

    function sync() {
        const option = select.options[select.selectedIndex];
        // The select's own classes (e.g. arch-glass, arch-input) give the trigger its surface and layout.
        trigger.className = [...select.classList, "arch-select"].filter((name) => name !== "arch-select-source").join(" ");
        const ariaLabel = select.getAttribute("aria-label");
        if (ariaLabel) trigger.setAttribute("aria-label", ariaLabel);
        else trigger.removeAttribute("aria-label");
        valueEl.textContent = option?.textContent ?? "";
        trigger.disabled = select.disabled;
        trigger.hidden = select.hidden;
        if (select.title) trigger.title = select.title;
        else trigger.removeAttribute("title");
        renderIcons?.(trigger);
        if (isOpen && (select.disabled || select.hidden || !trigger.isConnected)) close();
        if (isOpen && optionsKey() !== builtFrom) {
            const active = activeRow && rowOptions.get(activeRow);
            buildList();
            setActiveRow(rows().find((row) => rowOptions.get(row) === active) ?? list.querySelector('[aria-selected="true"]'));
        } else if (isOpen) markSelected();
    }

    function choose(option) {
        close();
        if (option.disabled || option.selected) return;
        option.selected = true;
        sync();
        select.dispatchEvent(new Event("input", { bubbles: true }));
        select.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function open() {
        if (isOpen || select.disabled) return;
        isOpen = true;
        buildList();
        // At least as wide as its trigger, the way a native select's list is.
        panel.style.minWidth = `${trigger.offsetWidth}px`;
        const opts = typeof positionOptions === "function" ? positionOptions() : positionOptions;
        positionPopover(panel, trigger, { gap: 6, align: "start", ...opts });
        panel.classList.add("arch-popover--open");
        trigger.setAttribute("aria-expanded", "true");
        setActiveRow(list.querySelector('[aria-selected="true"]') ?? rows()[0] ?? null);
    }

    function close() {
        if (!isOpen) return;
        isOpen = false;
        closePopover(panel);
        trigger.setAttribute("aria-expanded", "false");
        setActiveRow(null);
    }

    function moveActive(step) {
        const all = rows();
        if (!all.length) return;
        const index = all.indexOf(activeRow);
        setActiveRow(all[(index + step + all.length) % all.length]);
    }

    // Type to find, as a native select does: a run of keys matches a label's
    // start, and one letter pressed again steps through every label starting with it.
    let typed = "";
    let typedAt = 0;
    function typeahead(key) {
        const now = performance.now();
        typed = now - typedAt > TYPEAHEAD_MS ? key : typed + key;
        typedAt = now;
        const needle = typed.toLowerCase();
        const repeated = [...needle].every((char) => char === needle[0]);
        const search = repeated ? needle[0] : needle;
        const enabled = [...select.options].filter((option) => !option.disabled);
        const current = isOpen ? rowOptions.get(activeRow) : select.options[select.selectedIndex];
        // A repeated letter starts after the current option; a longer run may match it again.
        const at = enabled.indexOf(current);
        const from = at < 0 ? 0 : at + (repeated ? 1 : 0);
        const ordered = [...enabled.slice(from), ...enabled.slice(0, from)];
        const match = ordered.find((option) => option.textContent.trim().toLowerCase().startsWith(search));
        if (!match) return;
        if (isOpen) setActiveRow(rows().find((row) => rowOptions.get(row) === match) ?? activeRow);
        else choose(match);
    }

    trigger.addEventListener("click", () => (isOpen ? close() : open()));

    // Every key the control acts on stops here, so an Escape that closes the
    // list doesn't also close the dialog behind it, and arrows don't scroll or
    // reach shortcuts. Escape on a closed select passes, as a native one's does.
    trigger.addEventListener("keydown", (event) => {
        const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
        // Space types only mid-search ("Light blue"); otherwise it opens or chooses.
        const typing = performance.now() - typedAt <= TYPEAHEAD_MS;
        if (plain && event.key.length === 1 && (event.key !== " " || typing)) {
            event.preventDefault();
            event.stopPropagation();
            typeahead(event.key);
            return;
        }
        if (!isOpen) {
            if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key) || (event.altKey && event.key === "ArrowDown")) {
                event.preventDefault();
                event.stopPropagation();
                open();
            }
            return;
        }
        switch (event.key) {
            case "ArrowDown": moveActive(1); break;
            case "ArrowUp": moveActive(-1); break;
            case "Home": setActiveRow(rows()[0] ?? null); break;
            case "End": setActiveRow(rows().at(-1) ?? null); break;
            case "Enter":
            case " ":
                if (activeRow) choose(rowOptions.get(activeRow));
                else close();
                break;
            case "Escape": close(); break;
            case "Tab": close(); return;
            default: return;
        }
        event.preventDefault();
        event.stopPropagation();
    });

    const onPointerDown = (event) => {
        if (isOpen && !panel.contains(event.target) && !trigger.contains(event.target)) close();
    };
    // A fixed panel would detach from its trigger once the page scrolls under it.
    const onScroll = (event) => {
        if (isOpen && !panel.contains(event.target)) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", close);

    // Programmatic writes re-sync: instance accessors over the prototype's own.
    for (const key of ["value", "selectedIndex"]) {
        const native = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, key);
        Object.defineProperty(select, key, {
            configurable: true,
            get: () => native.get.call(select),
            set: (value) => {
                native.set.call(select, value);
                sync();
            },
        });
    }
    // The select can't take focus while hidden, so focus goes where it shows.
    // Synced first: a select unhidden in this same task hasn't unhidden its trigger yet.
    select.focus = (focusOptions) => {
        sync();
        trigger.focus(focusOptions);
    };

    // Only reads the select, never writes to it — an observer writing back to
    // what it watches would loop forever.
    const observer = new MutationObserver(sync);
    observer.observe(select, { childList: true, subtree: true, characterData: true, attributes: true });
    select.addEventListener("change", sync);

    sync();

    function destroy() {
        close();
        observer.disconnect();
        select.removeEventListener("change", sync);
        document.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("scroll", onScroll, true);
        window.removeEventListener("resize", close);
        delete select.value;
        delete select.selectedIndex;
        delete select.focus;
        for (const { label, htmlFor } of labels) {
            if (htmlFor === null) label.removeAttribute("for");
            else label.htmlFor = htmlFor;
        }
        trigger.remove();
        panel.remove();
        select.classList.remove("arch-select-source");
    }

    return { trigger, panel, sync, open, close, destroy };
}
