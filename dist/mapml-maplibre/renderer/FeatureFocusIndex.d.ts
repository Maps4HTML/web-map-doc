import type { Map as MapLibreMap, LngLat } from 'maplibre-gl';
import type { Locale } from '../i18n/locale';
import type { FeatureIndexEntry, FeatureIndexHost } from './FeatureIndexOverlay';
import type { PcrsBounds } from '../core/crs';
/**
 * Descriptor for a single `<map-feature>` that participates in the
 * keyboard focus index. Populated by `<map-layer>` from its aggregated
 * FeatureCollection whenever features change, then handed to the
 * {@link FeatureFocusIndex} via
 * {@link import('./MapLibreRenderer').MapLibreRenderer.setFeatureFocusItems}.
 *
 * Fields mirror the properties baked into each GeoJSON `Feature` by
 * `MapFeature.toGeoJsonFeatures`, plus the source id and a handle
 * back to the `<map-feature>` element (so keyboard-triggered popups
 * and `zoomTo()` semantics can address the original element without
 * a DOM crawl at event time).
 */
export interface FeatureFocusItem {
    /** MapLibre GeoJSON source id (i.e. the `<map-layer>`'s composite id). */
    sourceId: string;
    /** Feature id inside `sourceId` — matches `feature.id` on the GeoJSON. */
    featureId: number;
    /**
     * Set on a sub-part's focus stop: its index among the feature's
     * focusable sub-parts — a `<map-a>` (or `<map-span tabindex>`) run
     * inside `<map-coordinates>`, or a `<map-a>`-wrapped
     * `<map-geometrycollection>` member. MapML.js indexes each as its own
     * SVG path (features/geometry.js `updateInteraction`). Absent on the
     * feature's own stop.
     */
    partIndex?: number;
    /**
     * A sub-part's coordinates, `[longitude, latitude]`, against which a
     * pointer click is hit-tested ({@link FeatureFocusIndex.linkedPartAt}):
     * MapML.js attaches the sub-part's link handler to its own path.
     */
    partCoordinates?: [number, number][];
    /** Handle back to the authoring `<map-feature>` element. */
    featureEl: HTMLElement;
    /** Feature accessible name (from `<map-featurecaption>`, may be empty). */
    caption: string;
    /**
     * True when the feature carries `<map-properties>` and no link of its
     * own, and so can open a popup.
     */
    hasPopup: boolean;
    /**
     * True when the feature (or, for a sub-part's stop, the sub-part)
     * links (`linkHref` present in `properties`); its proxy is then
     * exposed as a link, as MapML.js gives the linked `<g>` / path
     * `role="link"`. Keyboard Enter/Space
     * activation dispatches via
     * {@link import('../core/featureLinks').handleFeatureLink}
     * before falling through to any `<map-properties>` popup.
     */
    hasLink: boolean;
    /** Feature centroid — [longitude, latitude]. Used to project to screen. */
    centerLng: number;
    centerLat: number;
    /**
     * GCRS bounding box for the feature, in `[west, south, east, north]`
     * degrees. Drives the visible focus-ring outline drawn around the
     * feature when its proxy is focused (Points collapse to a small
     * square around the centroid; lines / polygons get their full
     * screen-space bbox). Computed once per rebuild in
     * `<map-layer>.#rebuildFeatures` from the feature's `pcrsBounds`.
     */
    bboxWest: number;
    bboxSouth: number;
    bboxEast: number;
    bboxNorth: number;
    /**
     * PCRS box of the feature's vertices (MapML.js's path `_bounds`), which
     * the feature index overlay tests against its reticle. Absent for items
     * that aren't `<map-feature>`s (e.g. `<area>`s), which fall back to
     * the GCRS box.
     */
    pcrsBounds?: PcrsBounds | null;
    /** Native render zoom (feature's `zoom`), used by keyboard-triggered zooms. */
    zoom: number;
    /** Zoom-visibility gate — feature is skipped in the index outside `[min, max]`. */
    min: number;
    max: number;
    /**
     * The exact `properties` object baked into the feature's GeoJSON.
     * Handed to the popup pipeline verbatim on keyboard activation so
     * mouse-click and keyboard-Enter paths converge on the same
     * `#buildFeatureContentDom` output (heading, propertiesHtml, zoom
     * link, nav bar).
     */
    properties: Record<string, unknown>;
}
/**
 * Callback fired when a focus proxy asks the renderer to open the
 * feature-content popup for the underlying `<map-feature>`.
 *
 * `sourceProxy` is the proxy `<button>` that requested the popup —
 * the popup pipeline stores this so Escape / Tab-out semantics can
 * return focus to the proxy that originally opened it. Mirrors
 * MapML.js's `_attachSkipButtons` behaviour, where the popup keeps
 * a handle back to the focused SVG `<g>` so Escape returns focus
 * to it.
 */
export type OpenFeaturePopupHandler = (item: FeatureFocusItem, sourceProxy: HTMLElement, lngLat: LngLat) => void;
/**
 * Callback fired when a focus proxy activates a `<map-a>` link via
 * Enter / Space. Semantic parity with MapML.js's per-`<map-a>`
 * `keypress`+`Enter/Space` branch in
 * `../MapML.js/src/mapml/features/path.js#attachLinkHandler`. The
 * renderer wires this up to
 * {@link import('../core/featureLinks').handleFeatureLink} so the
 * link dispatch shares its `<map-layer>` insertion / `window.open`
 * / `_top` navigation logic with the mouse-click path.
 */
export type ActivateFeatureLinkHandler = (item: FeatureFocusItem, sourceProxy: HTMLElement) => void;
/**
 * Callback fired when a focus proxy gains focus (with a non-null
 * `item`) or when focus leaves the container entirely (with `null`).
 * Lets the renderer show the same `<map-featurecaption>` tooltip on
 * keyboard focus that it shows on mouse hover — screen-reader users
 * hear the caption via `aria-label`, but sighted keyboard users need
 * the visible label too. Mirrors MapML.js's `_showTooltip` behaviour,
 * where an SVG `<g>` gaining focus triggers Leaflet's `bindTooltip`
 * to open the same overlay a hover would.
 */
export type FocusCaptionHandler = (item: FeatureFocusItem | null, lngLat: LngLat | null) => void;
/**
 * FeatureIndex-style keyboard-focus index for `<map-feature>`s, adapted
 * for a canvas-drawn map.
 *
 * MapML.js's upstream {@link https://github.com/Maps4HTML/MapML.js/blob/main/src/mapml/handlers/FeatureIndex.js FeatureIndex}
 * relies on Leaflet's per-geometry SVG `<path>` elements being focusable
 * (each `<g>` under the Leaflet SVG overlay gets `tabindex`). MapLibre
 * paints every feature onto a single `<canvas>`, so there are no
 * per-feature DOM handles to hang `tabindex` off of. This class
 * fabricates the missing DOM: for every `<map-feature>` in the current
 * viewport we mount a **1×1 invisible-but-focusable `<button>` proxy**
 * anchored to the feature's projected centroid.
 *
 * Behaviour parity with MapML.js:
 *   1. **First tab stop after the map canvas.** The proxy container
 *      sits between MapLibre's `.maplibregl-canvas-container` and
 *      `.maplibregl-control-container` inside the viewer's shadow
 *      root, so the natural tab order is canvas → nearest proxy →
 *      controls.
 *   2. **Only the nearest-to-centre inbound proxy holds `tabindex=0`.**
 *      All others use `tabindex=-1` so they only receive focus via
 *      arrow-key navigation. Matches MapML.js's `_sortIndex` output.
 *   3. **Arrow keys cycle through inbound features.** Up/Left = prev,
 *      Down/Right = next (matches
 *      `MapML.js/src/mapml/features/geometry.js:_handleFocus`). Cycling
 *      wraps at both ends.
 *   4. **Enter / Space open the feature-content popup** when the
 *      feature carries `<map-properties>`; otherwise the key is a
 *      no-op (matches MapML.js's `onEachFeature` guard).
 *   5. **Escape returns focus to the map canvas.**
 *
 * Refresh triggers (matches MapML.js's
 * `mapkeyboardfocused` / `moveend` hooks):
 *   - Every `moveend` / `zoomend` — feature positions and inbound
 *     membership change.
 *   - Focus into the container (`focusin`) — re-sorts eagerly so the
 *     first-focused proxy really is the current nearest one.
 *   - `setFeatureFocusItems` — item set changed (feature added /
 *     removed / attributes mutated).
 *
 * Popup interaction (kept in this module so the popup pipeline stays
 * decoupled from the DOM crawl for proxy elements):
 *   - {@link openPopupFromProxy} — invoked internally on Enter/Space.
 *     Forwards to the caller-supplied {@link OpenFeaturePopupHandler}
 *     with a stable reference to the proxy element so the popup can
 *     restore focus on close.
 *   - {@link focusProxyForItem} — public entry point used by the
 *     renderer's popup close handler to send focus back to a specific
 *     feature (regardless of intervening arrow-key nav).
 */
export declare class FeatureFocusIndex implements FeatureIndexHost {
    #private;
    constructor(map: MapLibreMap, locale: Locale, openPopup: OpenFeaturePopupHandler, onFocusCaption?: FocusCaptionHandler, onActivateLink?: ActivateFeatureLinkHandler, closePopup?: () => void, toMapmlZoom?: (nativeZoom: number) => number, onLinkPreview?: (item: FeatureFocusItem | null) => void);
    /** Replace the focus set for `sourceId` (empty array clears it). */
    setFeatureFocusItems(sourceId: string, items: readonly FeatureFocusItem[]): void;
    /**
     * Send keyboard focus to the proxy for `(sourceId, featureId)` when
     * it exists and is currently inbound. Used by the popup pipeline to
     * return focus after Escape / Tab-out.
     *
     * Returns `true` when focus landed on a proxy; `false` when there
     * is no matching entry or it isn't focusable (out-of-view / removed).
     * Callers should fall back to focusing the map canvas.
     */
    focusProxyForItem(sourceId: string, featureId: number): boolean;
    /** The focus proxy registered for the given (source, feature) pair. */
    proxyForItem(sourceId: string, featureId: number): HTMLElement | undefined;
    /**
     * Look up the {@link FeatureFocusItem} registered for the given
     * (source, feature) pair. Returns `undefined` when nothing matches.
     * Used by the renderer's mouse-click path to resolve a
     * `MapGeoJSONFeature` hit back to the authoring `<map-feature>`
     * element so `handleFeatureLink` can address the owning
     * `<map-layer>` for `_self` / `_parent` link semantics.
     */
    getItem(sourceId: string, featureId: number): FeatureFocusItem | undefined;
    /**
     * Focus the stop before (`delta` -1) or after (+1) `featureEl`'s own,
     * clamped to the first and last stop (MapML.js geometry.js
     * `_previousFeature` / `_nextFeature`). Returns whether a stop took focus.
     */
    focusAdjacentFeature(featureEl: HTMLElement, delta: number): boolean;
    /**
     * Focus `featureEl`'s own stop (MapML.js `<map-feature>.focus()`).
     * Returns whether it was focused. As MapML.js focuses the feature's
     * rendering wherever it is, a stop out of view (but within its zoom
     * range) is put in place to take focus until the next refresh.
     */
    focusFeature(featureEl: HTMLElement, options?: FocusOptions): boolean;
    /**
     * While one of `featureEl`'s stops has focus, return focus to the map
     * (MapML.js `<map-feature>.blur()`).
     */
    blurFeature(featureEl: HTMLElement): void;
    /** `featureEl`'s own item (not a sub-part's), whether in view or not. */
    getFeatureItem(featureEl: HTMLElement): FeatureFocusItem | undefined;
    /**
     * The `<map-feature>` that emitted the GeoJSON feature `featureId` of
     * `sourceId`: the one with the greatest first id not above it.
     */
    getFeatureEl(sourceId: string, featureId: number): HTMLElement | undefined;
    /** Every item registered for `sourceId` (one `<map-layer>`'s features). */
    getSourceItems(sourceId: string): readonly FeatureFocusItem[];
    /**
     * The linked sub-part stop drawn within `tolerance` pixels of `point`
     * (container-relative), nearest first, or `null`. MapML.js draws a
     * `<map-a>` run inside `<map-coordinates>` as its own SVG path and
     * attaches the link handler to it; the canvas has no such path, so
     * the click is hit-tested against the sub-part's coordinates.
     */
    linkedPartAt(point: {
        x: number;
        y: number;
    }, tolerance?: number): FeatureFocusItem | null;
    /**
     * {@link FeatureIndexHost} implementation for the feature-index overlay.
     * Returns the current inbound features (centroid in viewport, within
     * their zoom range) nearest-to-centre first — {@link #sorted} already
     * holds exactly that set — each with its GCRS bbox and an `activate`
     * that opens the feature's popup when it has `<map-properties>`, else
     * moves keyboard focus to it. Mirrors MapML.js's
     * `FeatureIndexOverlay._onKeyDown` number-key branch
     * (`layer._popup ? openPopup() : group.focus()`).
     */
    getInboundEntries(): readonly FeatureIndexEntry[];
    /**
     * {@link FeatureIndexHost} subscription. The overlay registers here to be
     * told when {@link #sorted} changes (after every {@link #refresh}), since
     * the refresh runs asynchronously — a `moveend` read would be stale — and
     * feature loads (`setFeatureFocusItems`) fire no map event at all.
     */
    onEntriesChanged(listener: () => void): () => void;
    destroy(): void;
}
/**
 * Base stylesheet for the feature focus layer. Ships alongside the
 * viewer's shadow-root CSS so proxies stay invisible visually while
 * remaining keyboard-focusable. The container is
 * `pointer-events: none` (so mouse hits fall through to the canvas
 * behind) but proxies inside it retain individual focusability.
 *
 * The 1×1 clip is deliberate: `display: none` / `visibility: hidden`
 * would remove the button from the tab order entirely, defeating the
 * purpose. `clip: rect(0 0 0 0)` was the classic screen-reader-only
 * pattern, but breaks focus for keyboard sighted users because the
 * button ends up with zero focusable geometry. A 1px box that clips
 * its own content keeps the focus outline conceptually attached to
 * the feature's screen position (useful for future focus-ring
 * visualisation without another refactor).
 */
export declare const featureFocusCss = "\n.mapml-feature-focus-layer {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  overflow: hidden;\n}\n.mapml-feature-focus-layer .mapml-feature-focus-proxy {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  padding: 0;\n  margin: 0;\n  border: 0;\n  background: transparent;\n  color: transparent;\n  overflow: hidden;\n  /* Nudge the button so its focus ring visually centres on the\n     projected feature point rather than sitting to the bottom-right\n     of it. Purely cosmetic for the (rare) case where the browser\n     honours a custom focus outline width. */\n  transform: translate(-50%, -50%);\n  /* Suppress the browser's default focus outline on the 1\u00D71 proxy \u2014\n     the outline hugs a 1-pixel box and reads as visual noise. The\n     visible affordance is the sibling .mapml-feature-focus-ring\n     rectangle, which is sized to the feature's screen-space bbox. */\n  outline: none;\n}\n/*\n * Visible focus indicator drawn around the whole focused feature.\n * Positioned absolutely by JS on every focusin + move; hidden with\n * display:none the rest of the time. Not focusable itself (no\n * tabindex, aria-hidden) \u2014 the proxy button next to it owns the\n * accessibility surface. The dashed outline + halo mirror the\n * MapML.js Leaflet convention of a 2px focus ring around the SVG\n * path plus a soft outer shadow so it's visible against both dark\n * (satellite) and light (streetmap) basemaps.\n */\n.mapml-feature-focus-layer .mapml-feature-focus-ring {\n  position: absolute;\n  box-sizing: border-box;\n  border: 2px solid #005fcc;\n  border-radius: 3px;\n  outline: 2px solid rgba(255, 255, 255, 0.85);\n  outline-offset: 0;\n  box-shadow: 0 0 0 4px rgba(0, 95, 204, 0.25);\n  pointer-events: none;\n}\n";
//# sourceMappingURL=FeatureFocusIndex.d.ts.map