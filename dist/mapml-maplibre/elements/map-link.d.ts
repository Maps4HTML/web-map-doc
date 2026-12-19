import { type MapmlExtent } from '../core/crs';
import { type QueryFeatureProperties } from '../core/queryResponse';
import type { MapMouseEvent, SpriteSpecification } from 'maplibre-gl';
import { MapExtent } from './map-extent';
import { MapLayer } from './map-layer';
import { MapTile, type MapTileRunOwner } from './map-tile';
import type { MapmlViewer } from './mapml-viewer';
import type { GroupChild } from '../core/LayerGroup';
/**
 * `<map-link>` — minimal skeleton.
 *
 * Initial scope: `rel="tile" type="image/*"` inside a `<map-extent>` whose
 * sibling `<map-input>` elements declare the variables referenced by `tref`.
 * The URL template engine rewrites the author-chosen variable names to
 * MapLibre-native `{x}/{y}/{z}` tokens for the OSMTILE / Web Mercator case.
 *
 * Other `rel` values (`features`, `image`, `query`, `style`, `alternate`,
 * `self`, `license`, `legend`, `stylesheet`, …) are recognised but
 * currently no-ops in `#apply()`. `rel="legend"` is consumed
 * declaratively by the owning `<map-layer>`'s layer-control row
 * (see {@link MapLayer.legendUrl}) — no renderer registration is
 * needed for it.
 */
export declare class MapLink extends HTMLElement implements MapTileRunOwner {
    #private;
    static readonly observedAttributes: readonly ["rel", "tref", "type", "tms", "disabled", "href", "media", "hreflang"];
    get rel(): string;
    get tref(): string;
    get href(): string;
    get type(): string;
    get tms(): boolean;
    get disabled(): boolean;
    /**
     * Reflect a JS write to the `disabled` attribute. Matches
     * MapML.js's `<map-link>.disabled` setter in `src/map-link.js`.
     * The subsequent `attributeChangedCallback` tears the link down
     * (releasing any renderer layer / listener / query registration
     * / shadow-root graft) and re-runs `#apply()` on the way back to
     * enabled.
     */
    set disabled(value: boolean);
    /**
     * The current `media` attribute value, or empty string when absent.
     * When non-empty, the link is gated by a {@link MediaQueryList} the
     * viewer builds via {@link MapmlViewer.matchMedia}: whenever the
     * query does not match, this link is `disabled` (via {@link disabled}),
     * which cascades through the existing extent/layer disabled tally.
     * Matches MapML.js's `<map-link>.media` on `src/map-link.js`.
     */
    get media(): string;
    set media(value: string);
    get viewer(): MapmlViewer | null;
    get parentExtent(): MapExtent | null;
    get parentLayer(): MapLayer | null;
    /**
     * MapML.js JS-API parity: returns the ancestor `<mapml-viewer>`
     * (or `null` when this link is detached). Thin alias for the
     * shadow-crossing {@link viewer} getter — kept for source
     * compatibility with MapML.js callers (`link.getMapEl()`).
     */
    getMapEl(): MapmlViewer | null;
    /**
     * MapML.js JS-API parity: returns the ancestor `<map-layer>` (or
     * `null` when this link is detached). Thin alias for the
     * shadow-crossing {@link parentLayer} getter — kept for source
     * compatibility with MapML.js callers (`link.getLayerEl()`).
     */
    getLayerEl(): MapLayer | null;
    /**
     * The multi-CRS extent envelope for this link's `tref` (matches the
     * shape of `<map-extent>.extent` / `<map-layer>.extent`). Returns
     * `null` for links that don't carry a URL template (`rel="license"`,
     * `rel="self"`, `rel="style"`, `rel="stylesheet"`, `rel="alternate"`
     * without a tref, \u2026), for links that aren't inside a
     * `<map-extent>` (\u2014 there's no CRS context in which to compute
     * the envelope) and for a `disabled` link (MapML.js has no template
     * for a link disabled since it connected, nor for a disabled query
     * link).
     *
     * Derivation mirrors MapML.js's `<map-link>.getBounds()` +
     * `_getZoomBounds`:
     *
     *   - Only the `<map-input>` elements *referenced by this tref*
     *     contribute to the link's bounds and zoom range \u2014 so a link
     *     can be more specific than its enclosing extent (e.g. a WMS
     *     `rel="image"` link whose tref binds four location inputs to
     *     `bbox={w},{s},{e},{n}` inherits their min/max even when the
     *     extent's other inputs have none).
     *   - **bounds** fallback: referenced `<map-input type="location">`
     *     pair \u2192 parent `<map-extent>`'s `<map-meta name="extent">`
     *     \u2192 parent `<map-layer>`'s `<map-meta name="extent">` \u2192
     *     projection whole extent.
     *   - **zoom** fallback: parent extent's `<map-meta name="zoom">`
     *     \u2192 parent layer's `<map-meta name="zoom">` \u2192 referenced
     *     `<map-input type="zoom">` min/max \u2192 projection native
     *     range (0..24 for OSMTILE).
     */
    get extent(): MapmlExtent | null;
    /**
     * True when this link would render at the map's current view: it
     * has a `tref` (or is a `rel="features"` inline link), isn't
     * `disabled`, its `.extent.zoom` covers the current zoom, and its
     * `.extent` PCRS bounds overlap the viewer's PCRS bounds. Returns
     * `false` for tref-less non-features links (they render nothing to
     * check).
     *
     * Ports MapML.js's `<map-link>.isVisible()` +
     * `TemplatedTileLayer.isVisible()`. Consumed by
     * {@link MapExtent#validateDisabled} to decide whether an extent
     * has anything to draw at the current view \u2014 an extent with no
     * visible template becomes `disabled` even when its projection
     * matches the viewer's.
     */
    isVisible(): boolean;
    /**
     * True when a click at `lng`/`lat` queries this `rel="query"` link: it
     * isn't disabled, the map's zoom is within its `extent.zoom` and its
     * `extent`'s PCRS box contains the click, edges included (MapML.js
     * `MapLayer.getQueryTemplates`). Where the view is doesn't matter.
     */
    queriesAt(lng: number, lat: number): boolean;
    /**
     * Pan + zoom the viewer to this link's extent: MapML.js's
     * `map.setView(center, Util.getMaxZoom(bounds, map, minZoom, maxZoom))`
     * — the PCRS box's centre at the deepest whole level that shows it
     * (`renderer.getMaxZoom`), even when that is outside the link's zoom
     * range. No-op when the link has no extent.
     */
    zoomTo(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void;
    /**
     * Public teardown + re-apply, callable from
     * {@link MapExtent.refreshLinks}. Used by `<map-select>` change
     * events (and any future sibling that mutates the extent's
     * template-variable set) so the link picks up the new value on
     * the next fetch / registration pass. No-op when the link isn't
     * connected \u2014 the reactive connect path will apply anyway.
     */
    refresh(): void;
    /**
     * Vector-tile-specific variant of {@link refresh}: for a
     * `rel="tile"` link whose `type` is one of the vector-tile MIMEs,
     * inspect which stylesheet {@link #findPmtilesStylesheet} would
     * pick right now, and only tear down + re-apply when that answer
     * differs from the currently active stylesheet
     * (`#activeStylesheet`). A no-op for any other link.
     *
     * Called from a sibling `rel="stylesheet"
     * type="application/vnd.maplibre-style+json"` link on
     * enable/disable / `href` / `media` transitions via
     * {@link #refreshVectorTileSiblings}, so the "first stylesheet
     * within scope, `:not([disabled])`" contract stays live across
     * runtime toggles (light/dark theme switch, `disabled` toggles
     * from author code, etc.). Skipping the teardown when the pick
     * wouldn't change avoids a MapLibre source rebuild + tile
     * re-fetch on every stylesheet edit.
     */
    refreshIfStylesheetChanged(): void;
    /**
     * The parsed MapLibre style JSON, once
     * {@link whenPmtilesStyleReady} has resolved. `null` before the
     * first successful fetch (and after teardown). Consumed by sibling
     * `<map-link rel="tile" type="application/pmtiles">` links via
     * {@link #findPmtilesStylesheet}.
     */
    get pmtilesStyle(): {
        layers: ReadonlyArray<Record<string, unknown>>;
        glyphs?: string;
        sprite?: SpriteSpecification;
    } | null;
    /**
     * Resolves once this link's pmtiles JSON stylesheet has been
     * fetched and parsed. Returns a rejected promise on fetch failure
     * or when the link is not a pmtiles stylesheet (so a consumer that
     * awaits this on the wrong link doesn't hang indefinitely).
     *
     * Public because sibling `<map-link rel="tile"
     * type="application/pmtiles">` links await it before creating
     * their vector-tile layer. The promise identity is reset on each
     * `href` change / teardown, matching the token-based fetch-flap
     * suppression used elsewhere in this file.
     */
    whenPmtilesStyleReady(): Promise<void>;
    /**
     * Called by {@link MapExtent} when its `checked` state flips, so a
     * `rel="features"` remote link can (re)fetch fresh data for the
     * current viewport now that the extent is (again) rendering. No-op
     * for inline (no-tref) links \u2014 those don't fetch, and their light-
     * DOM `<map-feature>` children are re-picked-up by the layer's
     * rebuild walker on the next `notifyFeaturesChanged` pass.
     *
     * @internal Called only by `MapExtent.attributeChangedCallback`.
     */
    refreshFeatures(): void;
    /**
     * {@link MapTileRunOwner} — a `<map-tile>` grafted into this
     * `rel="features"` link's shadow root registers on connect.
     * Schedules a coalesced rebuild of the tile-run raster source.
     */
    registerMapTile(tile: MapTile): void;
    /**
     * {@link MapTileRunOwner} — a grafted `<map-tile>` unregisters on
     * disconnect (the previous graft is wiped before each fetch). When
     * the last tile leaves, {@link #rebuildTiles} tears the source down.
     */
    unregisterMapTile(tile: MapTile): void;
    /**
     * {@link MapTileRunOwner} — coalesced rebuild trigger. A whole
     * graft's worth of tile connects / disconnects in one synchronous
     * block (see {@link #fetchFeaturesForView}) folds into a single
     * source upload on the next microtask, mirroring
     * {@link MapLayer.notifyFeaturesChanged}.
     */
    notifyMapTilesChanged(): void;
    /**
     * The handles drawing the runs of `<map-tile>`s a `rel="features"`
     * response grafted, each with the run's first tile, for
     * `<map-layer>.reassertExtentOrder`.
     */
    get tileRuns(): readonly {
        anchor: Element;
        handle: GroupChild;
    }[];
    /**
     * Resolve this link's `tref` against the given click event,
     * fetch the URL, parse the response, and return the array of
     * feature-shaped popup entries. Called by
     * {@link MapmlViewer#handleQueryClick} \u2014 the viewer's central
     * coordinator \u2014 for every registered + visible query link on
     * each map click, and aggregates the results into a single
     * popup.
     *
     * Never throws: network errors, non-OK responses, malformed
     * responses, disabled-links, and links that can't resolve their
     * template all short-circuit to an empty array so the coordinator
     * treats them as "this link contributed nothing to the group".
     *
     * @internal Called only by MapmlViewer's coordinator.
     */
    performQueryFetch(e: MapMouseEvent): Promise<QueryFeatureProperties[]>;
    /**
     * MapML.js JS-API parity: return the radio-button `<div>` this
     * link contributes to its owning `<map-layer>`'s layer-control
     * fieldset for `rel="style"` / `rel="self style"` /
     * `rel="style self"` links. Returns `null` for every other rel.
     *
     * Called by {@link MapLayer.getLayerControlHTML} while building
     * the layer's `<details class="mapml-layer-item-style">` group.
     */
    getLayerControlOption(): HTMLDivElement | null;
}
/**
 * The attribution HTML of a `<map-layer>`'s `<map-link rel="license">`
 * children, inline or in its `<map-layer src>` document, joined with `; `
 * (undefined if none).
 */
export declare function layerAttribution(layer: MapLayer): string | undefined;
//# sourceMappingURL=map-link.d.ts.map