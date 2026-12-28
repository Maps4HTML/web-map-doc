/** An hreflang value as {@link selectHreflang} returns them. */
export declare const languageTag: (tag: string | null | undefined) => string;
/** rel's link types, lowercased and in a set order, to compare rels by. */
export declare const normalizeRel: (rel: string | null | undefined) => string;
/**
 * The language a viewer chooses hreflang alternatives by: lang="fr" or
 * lang="en" on the viewer or an ancestor (the languages of its UI, as
 * in `getViewerLocale`), else the language of the locale a
 * `<map-options>` provides (the browser's, injected by
 * mapml-extension), else the browser's preferred language, else English.
 */
export declare function operatingLanguage(viewer: Element): string;
/**
 * Which of a group's hreflang values (BCP 47 tags) suits the language
 * `lang` best, lowercased: `lang` itself or its shortest prefix (fr for
 * fr-CA), else a tag with the same primary subtag (fr-FR for fr-CA),
 * else x-default, else English, else — if `fallbackToFirst` — the first
 * tag. `null` when none is chosen.
 */
export declare function selectHreflang(tags: ReadonlyArray<string | null | undefined>, lang: string, fallbackToFirst?: boolean): string | null;
/**
 * The language a `<map-layer>` is an alternative in, lowercased: with
 * `src`, its `srclang`; without, its own `lang` (not one it inherits).
 * `''` if it has none: the layer is then no alternative, and always
 * used.
 *
 * Ported from MapML.js `Util.layerLanguage`.
 */
export declare function layerLanguage(layer: Element): string;
/**
 * Whether a `<map-layer>` is left out of its map for its language: of
 * the languages of the viewer's layers ({@link layerLanguage}),
 * {@link selectHreflang} chooses the one that suits the map's best, and
 * the layer isn't in it.
 *
 * Ported from MapML.js `Util.isLayerLanguageExcluded`.
 */
export declare function isLayerLanguageExcluded(layer: Element, viewer: Element | null): boolean;
/** Record `lang` as the language of the content of `root`, a remote layer's shadow root. */
export declare function setRemoteLanguage(root: ShadowRoot, lang: string | null): void;
/**
 * An element's language, as HTML defines it: its `lang` attribute or
 * its nearest ancestor's, past shadow roots to their hosts, but not
 * past a remote layer's shadow root, which holds a MapML document's
 * content: its language is that document's (see
 * {@link setRemoteLanguage}). `''` if unknown.
 *
 * Ported from MapML.js `Util.languageOf`.
 */
export declare function languageOf(el: Node): string;
/**
 * Of `elements` that are alternatives in different languages, the one
 * whose language (`language(element)`) suits `lang` best, as
 * {@link selectHreflang} chooses: one without a language is the
 * default, as `x-default` is, and of several in the chosen language,
 * the first. `undefined` when there are none.
 *
 * Ported from MapML.js `Util.selectByLanguage`.
 */
export declare function selectByLanguage<T>(elements: ReadonlyArray<T>, language: (element: T) => string, lang: string): T | undefined;
/**
 * The `<map-caption>` that names a viewer: of its own (its child
 * `<map-caption>`s), the one in the language that best suits the
 * map's, as for a layer's `<map-title>`. `null` when it has none.
 *
 * Ported from MapML.js `Util.mapCaption`.
 */
export declare function mapCaption(viewer: Element): Element | null;
/**
 * The `<map-featurecaption>` that names a feature: of its own (its
 * child `<map-featurecaption>`s), the one in the language that best
 * suits `lang`, the map's, as for a layer's `<map-title>`. `null` when
 * it has none. Works on a feature in an XML document (a query
 * response's, a tile's) as on one in the page.
 *
 * Ported from MapML.js `Util.featureCaption`.
 */
export declare function featureCaption(feature: Element, lang: string): Element | null;
//# sourceMappingURL=hreflang.d.ts.map