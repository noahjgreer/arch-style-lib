/**
 * arch-style-lib :: range
 * Keeps an <input type="range"> styled as .arch-range (css/components/range.css)
 * showing its fill: Chromium and WebKit can't paint a track up to the value
 * themselves, so this writes the value's share of the range to
 * --arch-range-fill whenever it moves.
 */

/**
 * Makes `input` an .arch-range and keeps its fill current: on input, on
 * `min`/`max`/`step`/`value` attribute changes, and on `input.value = …` from code.
 * Only `valueAsNumber`, `stepUp()` and `stepDown()` go unseen; call `sync()`
 * after those.
 *
 * @param {HTMLInputElement} input An `<input type="range">`.
 * @returns {{ sync: () => void, destroy: () => void }}
 */
export function makeRange(input) {
    input.classList.add("arch-range");

    const bound = (attribute, fallback) => {
        const value = parseFloat(input.getAttribute(attribute) ?? "");
        return Number.isFinite(value) ? value : fallback;
    };
    function sync() {
        const min = bound("min", 0);
        const max = bound("max", 100);
        const share = max > min ? (Number(input.value) - min) / (max - min) : 0;
        input.style.setProperty("--arch-range-fill", `${Math.min(Math.max(share, 0), 1) * 100}%`);
    }

    // Programmatic writes re-sync: an instance accessor over the prototype's own.
    const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
    Object.defineProperty(input, "value", {
        configurable: true,
        get: () => native.get.call(input),
        set: (value) => {
            native.set.call(input, value);
            sync();
        },
    });

    input.addEventListener("input", sync);
    const observer = new MutationObserver(sync);
    observer.observe(input, { attributes: true, attributeFilter: ["min", "max", "step", "value"] });
    sync();

    function destroy() {
        observer.disconnect();
        input.removeEventListener("input", sync);
        delete input.value;
        input.style.removeProperty("--arch-range-fill");
        input.classList.remove("arch-range");
    }

    return { sync, destroy };
}
