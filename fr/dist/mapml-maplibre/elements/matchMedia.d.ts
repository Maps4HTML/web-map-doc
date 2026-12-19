/**
 * TypeScript port of MapML.js's viewer-level `matchMedia(query)` API
 * (`../MapML.js/src/mapml/elementSupport/viewers/matchMedia.js`).
 *
 * Extends the native `window.matchMedia` set of media features with
 * map-specific ones so authors can write CSS-style queries against the
 * live viewer state:
 *
 *   - `map-projection`   — matches the viewer's `projection` attribute
 *     (lowercased for the comparison).
 *   - `map-zoom`         — integer, current zoom level.
 *   - `map-top-left-easting` / `map-top-left-northing` /
 *     `map-bottom-right-easting` / `map-bottom-right-northing` —
 *     integer PCRS corner values of the viewer's current extent.
 *   - `prefers-color-scheme` — delegated to `window.matchMedia`, so
 *     the same OS-level setting wins.
 *   - `prefers-lang`     — matches the primary subtag of
 *     `navigator.language`. Deprecated: `<map-link hreflang>`
 *     replaces it.
 *   - `prefers-map-content` — reads `M.options.contentPreference` (not
 *     wired in MapML-MapLibre yet; returns an empty list, matching
 *     upstream when the option is unset).
 *
 * The return value is a live {@link MediaQueryList}-shaped object: it
 * exposes `matches` / `media` and `addEventListener('change', …)` /
 * `removeEventListener('change', …)` (via {@link EventTarget}), so
 * consumers can register a listener the same way they would for a
 * `window.matchMedia` result. Change detection is driven by:
 *
 *   1. The viewer's own `map-moveend` DOM event — dispatched by
 *      {@link MapmlViewer} on every MapLibre `moveend`, covering all
 *      of `map-zoom` / `map-*-easting` / `map-*-northing`.
 *   2. The viewer's `map-projectionchange` DOM event — dispatched
 *      whenever the `projection` attribute changes. (Live projection
 *      switching isn't rendered in v1, but the event still fires so
 *      queries observing `map-projection` react.)
 *   3. `window.matchMedia('(prefers-color-scheme: dark)')` change
 *      events — for the OS-level color-scheme flip.
 *
 * The listener wiring only installs when the caller has at least one
 * `change` listener registered, and is torn down when the last one
 * unregisters — matches upstream's lazy observe/unobserve pattern.
 */
import type { MapmlExtent } from '../core/crs';
import type { MapmlProjection } from '../core/projection';
/**
 * The subset of `<mapml-viewer>` (or any future MapML host element)
 * that {@link matchMedia} needs to read state from and subscribe to.
 *
 * Keeping the surface narrow makes the function trivially unit-testable
 * against a hand-rolled mock — no real MapLibre map required.
 */
export interface MatchMediaMapContext {
    /**
     * Current MapML projection. Compared verbatim (lowercased) against
     * `(map-projection: …)` query values.
     */
    readonly projection: MapmlProjection;
    /**
     * Current integer zoom level. Fractional MapLibre zooms are
     * truncated by the viewer's own `zoom` getter before we ever see
     * them — matches MapML.js, which is integer-only.
     */
    readonly zoom: number;
    /**
     * Current multi-CRS extent envelope. `null` before the underlying
     * renderer has initialised — any `map-*-easting` / `map-*-northing`
     * feature evaluates to `unknown` in that window (so `not (…)` is
     * `unknown` too), matching how `window.matchMedia` treats unknown
     * features.
     */
    readonly extent: MapmlExtent | null;
    addEventListener(type: string, listener: EventListener): void;
    removeEventListener(type: string, listener: EventListener): void;
}
/**
 * MapML-flavoured `matchMedia`, called with the viewer element as
 * `this`. Returns an `EventTarget`-based live matcher analogous to
 * `window.matchMedia`'s `MediaQueryList`.
 *
 * See the module docstring for the full list of supported features
 * and the change-detection cadence.
 */
export declare function matchMedia(this: MatchMediaMapContext, query: string): MediaQueryList;
//# sourceMappingURL=matchMedia.d.ts.map