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
//# sourceMappingURL=hreflang.d.ts.map