/**
 * `<map-meta>` — author-supplied default for `projection` / `extent` / `cs` /
 * `zoom`. Mirrors MapML.js's element of the same name but stays intentionally
 * minimal: it carries `name` and `content` attributes and exposes them as
 * typed getters. Consumers (`<mapml-viewer>`, `<map-layer>`) look up child
 * `<map-meta>` elements and pull the relevant content via the parsers in
 * `src/core/mapMeta.ts`.
 *
 * `<map-meta>` produces no visible output and registers no MapLibre layer.
 */
export declare class MapMeta extends HTMLElement {
    static readonly observedAttributes: readonly ["name", "content"];
    /** Returns the `name` attribute, or `null` if absent. */
    get name(): string | null;
    /** As MapML.js `map-meta.js`: only `projection`, `extent`, `cs` and `zoom` are set. */
    set name(value: string);
    /** Raw `content` attribute value, or `null` if absent. */
    get content(): string | null;
    /** As MapML.js `map-meta.js`: a `cs` meta takes only a coordinate system. */
    set content(value: string);
}
//# sourceMappingURL=map-meta.d.ts.map