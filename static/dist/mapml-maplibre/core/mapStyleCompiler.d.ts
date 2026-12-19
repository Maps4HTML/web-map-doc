/**
 * Compile the text content of a `<map-style>` (or the response body of
 * a `<map-link rel="stylesheet">`) into a normalised rule set suitable
 * for {@link ./paintExpressions.compilePaintOverrides} to translate
 * into MapLibre paint expressions.
 *
 * v1 supports **class selectors only** (`.foo`, `.foo.bar`) — matches
 * every published MapML sample and every `<map-style>` in the demo
 * folder. Non-class selectors (type, attribute, pseudo-class,
 * descendant / combinator, `*`) are skipped with a warning. `@media`,
 * `@supports`, and other at-rules are skipped in v1; media-query
 * gating lives on the `<map-style media="…">` attribute instead
 * (evaluated via `viewer.matchMedia` — see
 * [../elements/map-style.ts](../elements/map-style.ts)'s
 * `#registerMediaQuery`).
 *
 * Declaration values are stored as source text (via `css-tree`'s
 * `generate()`), which lets MapLibre's own colour + number parsers
 * consume them unchanged (see `../renderer/paintExpressions.ts`).
 *
 * Author-facing property surface is SVG-flavoured (`fill`, `stroke`,
 * `stroke-width`, `fill-opacity`, `stroke-opacity`, `stroke-dasharray`,
 * `r`, …) to match Leaflet / MapML.js author habit. The property→
 * MapLibre-paint mapping lives in `paintExpressions.ts`; this module
 * is deliberately unopinionated about which properties "count".
 */
/** One `property: value;` pair from a CSS declaration block. */
export interface CompiledDeclaration {
    /** Source-cased CSS property name (`fill`, `stroke-width`, `r`). */
    property: string;
    /**
     * Declaration value as source text (round-tripped through
     * `css-tree`'s `generate()`). Preserves author formatting where it
     * matters (e.g. `rgb(255 0 0 / .5)`), which MapLibre's colour
     * parser accepts verbatim.
     */
    value: string;
}
/** One compiled CSS rule. */
export interface CompiledRule {
    /**
     * Class-selector token set: `[".foo"]` for `.foo`, `[".foo", ".bar"]`
     * for `.foo.bar` (all-of, i.e. the feature must carry every listed
     * class). Multiple selectors on one rule (`.a, .b`) each become
     * their own {@link CompiledRule}.
     */
    classNames: string[];
    declarations: CompiledDeclaration[];
}
/** Result of compiling one `<map-style>` block. */
export interface CompiledStyle {
    rules: CompiledRule[];
    /**
     * Human-readable notes about selectors / at-rules that were
     * skipped. Callers may surface these via `console.warn` (the
     * `<map-style>` element does exactly that on first compile).
     */
    warnings: string[];
}
/**
 * Parse CSS text into a normalised {@link CompiledStyle}. Never
 * throws — malformed input falls through to an empty ruleset with a
 * warning, matching CSS's own error-recovery semantics.
 */
export declare function compileMapStyle(cssText: string): CompiledStyle;
//# sourceMappingURL=mapStyleCompiler.d.ts.map