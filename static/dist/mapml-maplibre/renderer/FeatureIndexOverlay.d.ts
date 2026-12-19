import type { Map as MapLibreMap } from 'maplibre-gl';
import type { Locale } from '../i18n/locale';
import type { PcrsBounds } from '../core/crs';
/**
 * One feature that can appear in the {@link FeatureIndexOverlay}. Supplied
 * by the {@link FeatureIndexHost} (typically derived from the renderer's
 * in-viewport `<map-feature>` set), with a GCRS bounding box (degrees) so
 * the overlay can test it against the reticle, and an {@link activate}
 * callback the overlay invokes when the user presses the feature's number
 * key.
 *
 * `activate` implements the "popup if present, else focus" contract: the
 * host opens the feature's `<map-properties>` popup when it has one,
 * otherwise sends keyboard focus to the feature. Keeping that decision on
 * the host side avoids coupling the overlay to the popup / focus-proxy
 * pipelines.
 */
export interface FeatureIndexEntry {
    /** Accessible name (from `<map-featurecaption>`), used as the list label. */
    label: string;
    /** GCRS bounding box, in degrees. */
    bboxWest: number;
    bboxSouth: number;
    bboxEast: number;
    bboxNorth: number;
    /**
     * PCRS box of the feature's vertices (MapML.js's path `_bounds`). When
     * present, the reticle is tested against it in PCRS, as in MapML.js.
     */
    pcrsBounds?: PcrsBounds | null;
    /** Open the feature's popup, or focus it when it has none. */
    activate(): void;
}
/**
 * Data source seam for the overlay. Returns the features currently
 * eligible for indexing (in viewport, within their zoom range), in the
 * order they should be numbered. Implemented by the renderer's
 * {@link import('./FeatureFocusIndex').FeatureFocusIndex}, exposed to the
 * viewer via {@link import('./MapLibreRenderer').MapLibreRenderer.featureIndexHost}.
 */
export interface FeatureIndexHost {
    getInboundEntries(): readonly FeatureIndexEntry[];
    /**
     * Subscribe to changes in the inbound-entry set — fired after the host
     * recomputes it (view change or feature add / remove). Returns an
     * unsubscribe function. The overlay uses this instead of `moveend` so it
     * reads a fresh set: the host refreshes asynchronously, so a synchronous
     * `moveend` read would be one event stale, and feature loads don't fire
     * `moveend` at all.
     */
    onEntriesChanged(listener: () => void): () => void;
}
/**
 * Options bag for {@link FeatureIndexOverlay.enable}. Intentionally empty
 * for now — reticle size, page size, etc. will land here once concrete
 * options exist. See TODO.md.
 */
export type FeatureIndexOverlayOptions = Record<string, never>;
/**
 * FeatureIndexOverlay — the numbered accessibility overlay that lists the
 * features overlapping a centred reticle box, letting a keyboard / screen-
 * reader user jump to any of them by pressing its number.
 *
 * Faithful port of MapML.js's
 * {@link https://github.com/Maps4HTML/MapML.js/blob/main/src/mapml/layers/FeatureIndexOverlay.js FeatureIndexOverlay},
 * adapted from Leaflet to MapLibre + TypeScript:
 *   - The reticle bounds are the viewport's PCRS centre ± half the
 *     reticle box, and the overlap test runs in PCRS against each
 *     entry's vertex box, as in MapML.js. Entries without a PCRS box
 *     (e.g. `<area>`s) are tested against GCRS boxes instead.
 *   - The in-viewport feature set + per-feature activation are abstracted
 *     behind {@link FeatureIndexHost} / {@link FeatureIndexEntry} instead
 *     of reaching into Leaflet's `map.featureIndex.inBoundFeatures`.
 *   - List rows are built with DOM nodes + `textContent` (not `innerHTML`)
 *     so author-supplied captions can't inject markup.
 *
 * Behaviour parity:
 *   - Keys `1`–`7` activate the corresponding feature (popup, else focus).
 *   - Key `9` pages to the next set of results ("More results"); key `8`
 *     pages back ("Previous results").
 *   - "No features found" when nothing overlaps the reticle.
 *   - Like MapML.js, the reticle and the results `<output role="status"
 *     aria-live="polite" aria-atomic="true">` show only while the map
 *     itself (the canvas) has focus; otherwise the output is visually
 *     hidden (`.mapml-screen-reader-output`) and `aria-hidden`.
 *
 * Wired into the viewer via its public {@link import('../elements/mapml-viewer').MapmlViewer.featureIndex}
 * property, which calls {@link enable} / {@link disable}. The inbound-
 * feature data source ({@link FeatureIndexHost}) is the renderer's
 * {@link import('./FeatureFocusIndex').FeatureFocusIndex}.
 */
export declare class FeatureIndexOverlay {
    #private;
    /**
     * `viewPcrsBounds` lets the reticle test run in PCRS, as MapML.js's
     * does; without it (or before the map has a view) the overlay falls
     * back to testing GCRS boxes.
     */
    constructor(map: MapLibreMap, host: FeatureIndexHost, locale: Locale, viewPcrsBounds?: () => PcrsBounds | null);
    /**
     * Start tracking the map; the reticle + results overlay show while the
     * map has focus. Rebuilds
     * the results immediately and whenever the host's inbound set changes
     * (view change or feature add / remove), and listens for the `1`–`9`
     * number keys on the map container (so keys still fire while a feature
     * popup holds focus — the popup lives inside the container and the event
     * bubbles up). Also tracks content-popup open/close to hide / restore the
     * reticle box.
     *
     * `options` is a future-proofing hook (reticle / page sizing, etc.) and
     * is currently unused — see {@link FeatureIndexOverlayOptions}.
     */
    enable(_options?: FeatureIndexOverlayOptions): void;
    /** Hide the overlay and stop tracking the map. */
    disable(): void;
    /** Tear down: remove listeners + DOM. */
    destroy(): void;
}
//# sourceMappingURL=FeatureIndexOverlay.d.ts.map