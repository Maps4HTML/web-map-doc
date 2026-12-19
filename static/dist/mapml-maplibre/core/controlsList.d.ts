/**
 * Typed port of the MapML.js `DOMTokenList` shim used for the
 * `controlslist` attribute on `<mapml-viewer>`.
 *
 * Semantics mirror upstream (`../../MapML.js/src/mapml/utils/DOMTokenList.js`):
 *
 * - Wraps a donor `<div>`'s native `DOMTokenList` (`element.classList`) so we
 *   get parsing, iteration, and de-dup for free from the platform.
 * - Every mutating call reflects back to the owner element's attribute so
 *   getAttribute/setAttribute stays consistent.
 * - `#valueSet` guard breaks the re-entrance loop between the setter and
 *   the custom element's `attributeChangedCallback`.
 * - `supports()` validates against a fixed token domain — that's how the
 *   viewer decides whether a token like `geolocation` is meaningful.
 *
 * We deliberately keep the class small and expose a `Symbol.iterator` so
 * `for (const t of viewer.controlsList)` works.
 */
export declare class ControlsTokenList<Token extends string = string> {
    #private;
    constructor(initialValue: string | null, owner: HTMLElement, attribute: string, domain: readonly Token[]);
    /** True while a mutation from this class is reflecting to the attribute. */
    get valueSet(): boolean;
    get length(): number;
    get value(): string;
    set value(val: string | null);
    item(index: number): string | null;
    contains(token: string): boolean;
    add(...tokens: string[]): void;
    remove(...tokens: string[]): void;
    replace(oldToken: string, newToken: string): boolean;
    toggle(token: string, force?: boolean): boolean;
    supports(token: string): boolean;
    forEach(callbackfn: (value: string, key: number, parent: DOMTokenList) => void, thisArg?: unknown): void;
    entries(): IterableIterator<[number, string]>;
    keys(): IterableIterator<number>;
    values(): IterableIterator<string>;
    [Symbol.iterator](): IterableIterator<string>;
    toString(): string;
}
/**
 * Token domain supported by `<mapml-viewer controlslist>`. Matches upstream
 * MapML.js exactly so authors can copy pages across renderers.
 *
 * Subtractive (turn a default-on control off):
 * - `noreload`, `nofullscreen`, `nozoom`, `nolayer`, `noscale`
 *
 * Additive (opt-in to a default-off control):
 * - `geolocation`, `search`, `view`, `static`, `featureindex`, `compass`
 */
export declare const CONTROLSLIST_TOKENS: readonly ["noreload", "nofullscreen", "nozoom", "nolayer", "noscale", "geolocation", "search", "view", "static", "featureindex", "compass"];
export type ControlslistToken = (typeof CONTROLSLIST_TOKENS)[number];
//# sourceMappingURL=controlsList.d.ts.map