import type * as maplibregl from 'maplibre-gl';
import type { RendererLayer } from '../core/LayerGroup';
import type { FeatureRendererLayer, FocusItemDraft, ImageRendererLayer } from '../core/RendererHandles';
import { type PaintOverrides } from '../core/paintExpressions';
import type { MapLibreMapLike } from './mapLibreMap';
import type { MapmlTileRendererLayer, MapTileRunRendererLayer } from '../core/RendererHandles';
import type { FeatureCollectionLayerOptions, ImageLayerOptions, ImageLayerUpdate, MapmlTileLayerOptions, MapTileRunLayerOptions, RasterTileLayerOptions, WmsTileLayerOptions } from './MapRenderer';
export { mapmlWmsTileRegistry } from './mapLibreWmsProtocol';
/**
 * Handle-class family that owns per-layer MapLibre state. Extracted
 * from `MapLibreRenderer`'s id-keyed methods so the tree-owning code
 * in `<map-extent>` / `<map-layer>` (Stages 6–8) can retain a handle
 * instead of a string id + parallel renderer method call.
 *
 * Every handle:
 *   - constructs its MapLibre source + layer in the constructor,
 *   - implements `setVisible` / `setOpacity` / `moveAbove` / `remove`
 *     against the same `MapLibreMapLike` reference,
 *   - is safe to `remove()` more than once (idempotent teardown).
 *
 * The FeatureCollection handle lives in a follow-up commit (its
 * composite fill/line/circle sub-layer semantics warrant a dedicated
 * red→green cycle).
 */
/**
 * `<map-link rel="tile">` \u2192 one raster source + one raster layer.
 * The simplest handle: no per-instance state beyond `id` + the map
 * reference; every op is a one-line MapLibre call.
 */
export declare class MapLibreRasterTileHandle implements RendererLayer {
    #private;
    readonly id: string;
    readonly kind: "raster-tile";
    readonly topStackingId: string;
    constructor(map: MapLibreMapLike, options: RasterTileLayerOptions);
    setVisible(visible: boolean): void;
    setOpacity(opacity: number): void;
    moveAbove(below?: RendererLayer): void;
    remove(): void;
}
/**
 * `<map-link rel="tile">` WMS-per-tile variant. Shares the raster
 * handle's shape but additionally registers a per-id entry in the
 * module-global {@link mapmlWmsTileRegistry} so the shared
 * `mapmlwmstile://` protocol handler can resolve tile requests.
 */
export declare class MapLibreWmsTileHandle implements RendererLayer {
    #private;
    readonly id: string;
    readonly kind: "wms-tile";
    readonly topStackingId: string;
    constructor(map: MapLibreMapLike, options: WmsTileLayerOptions);
    setVisible(visible: boolean): void;
    setOpacity(opacity: number): void;
    moveAbove(below?: RendererLayer): void;
    remove(): void;
}
/**
 * `<map-tile>` contiguous-run raster layer. A run of adjacent
 * `<map-tile>` siblings becomes one of these — the MapLibre analog of
 * MapML.js's `MapTileLayer` (a `GridLayer` subclass). Instead of
 * Leaflet's per-tile `<img>` DOM, the run's author-supplied `src`
 * URLs are registered in the module-global {@link mapmlMapTileRegistry}
 * and served on demand by the shared `mapmltile://` protocol handler,
 * keyed by `"z/x/y"` (OSMTILE: `col`/`row`/`zoom` === `x`/`y`/`z`).
 *
 * `setTiles` re-uploads the table on a `<map-tile src>` mutation or a
 * run add/remove and forces MapLibre to reload the affected cells.
 */
export declare class MapLibreMapTileRunHandle implements MapTileRunRendererLayer {
    #private;
    readonly id: string;
    readonly kind: "map-tile-run";
    readonly topStackingId: string;
    constructor(map: MapLibreMapLike, options: MapTileRunLayerOptions);
    setTiles(tiles: Map<string, string>): void;
    setVisible(visible: boolean): void;
    setOpacity(opacity: number): void;
    moveAbove(below?: RendererLayer): void;
    remove(): void;
}
/**
 * `<map-link rel="tile" type="text/mapml">` → N stacked raster runs.
 *
 * The tref points at a per-tile MapML *document* rather than an image.
 * The `mapmlmetatile://` protocol handler fetches + parses each tile
 * and serves the k-th `<map-tile src>`'s bytes for run source `k`, so
 * a single fetched tile can back several stacked raster layers (one
 * per `<map-tile>` run in document order — painter order, bottom run
 * first). Raster runs are *not* composited into one mosaic: each run
 * is its own MapLibre source + layer.
 *
 * The run set starts at `runCount` (default 1) and grows via
 * {@link setRunCount} when a parsed tile reveals more runs than
 * modelled. Growth inserts each new run layer directly above the
 * current top run so the run substack stays contiguous and below any
 * sibling (e.g. the link's harvested feature) layers.
 *
 * `<map-feature>`s in each tile are surfaced to the caller's
 * `onTileParsed` (registered in the shared meta-tile registry) rather
 * than reparented — the owning `<map-link>` harvests them into its own
 * GeoJSON source.
 */
export declare class MapLibreMapmlTileHandle implements MapmlTileRendererLayer {
    #private;
    readonly id: string;
    readonly kind: "mapml-tile";
    topStackingId: string;
    constructor(map: MapLibreMapLike, options: MapmlTileLayerOptions);
    setRunCount(count: number): void;
    setLevels(levels: readonly (RendererLayer | undefined)[]): void;
    setVisible(visible: boolean): void;
    setOpacity(opacity: number): void;
    moveAbove(below?: RendererLayer): void;
    remove(): void;
}
/**
 * `<map-link rel="image">` \u2192 one MapLibre `image` source + one
 * raster layer with `raster-fade-duration: 0`. `update()` refreshes
 * the source's URL + corner coordinates on the per-`moveend` cadence
 * driven by `<map-link>`'s move listener.
 *
 * Attribution routes through the *layer* metadata rather than the
 * source spec because `ImageSourceSpecification` doesn't declare an
 * `attribution` field \u2014 our `MapmlAttributionControl` walks raster
 * layers looking for a `mapml:attribution` metadata key.
 */
export declare class MapLibreImageHandle implements ImageRendererLayer {
    #private;
    readonly id: string;
    readonly kind: "image";
    readonly topStackingId: string;
    constructor(map: MapLibreMapLike, options: ImageLayerOptions);
    setVisible(visible: boolean): void;
    setOpacity(opacity: number): void;
    moveAbove(below?: RendererLayer): void;
    update(payload: ImageLayerUpdate): void;
    remove(): void;
}
/**
 * `<map-link rel="tile" type="application/pmtiles">` or `<map-link
 * rel="tile" type="application/vnd.mapbox-vector-tile">` \u2192 one
 * MapLibre `type: "vector"` source plus one style layer per entry
 * in the sibling `<map-link rel="stylesheet"
 * type="application/vnd.maplibre-style+json">`'s `layers[]`.
 *
 * Two source shapes, discriminated by
 * {@link ../renderer/MapRenderer.VectorTileLayerOptions.source}:
 *   - `'pmtiles'` \u2192 `{ type: 'vector', url: 'pmtiles://...' }`,
 *     backed by the `pmtiles://` protocol handler.
 *   - `'xyz-mvt'` \u2192 `{ type: 'vector', tiles: [...] }`, plain
 *     HTTP delivery.
 *
 * The handle owns:
 *   - one MapLibre source (id === `options.id`),
 *   - the list of style layer ids it added (all namespaced with
 *     `options.id` so they don't collide with other vector-tile
 *     handles).
 *
 * `topStackingId` is the last layer added (top of the sub-stack in
 * painter order); `moveAbove` re-inserts each of our layers above
 * the anchor, preserving their internal relative order.
 *
 * `setOpacity` fans across every `*-opacity` property MapLibre
 * associates with the style layer's type, matching how raster /
 * image handles cascade opacity onto their single `raster-opacity`
 * slot.
 */
export declare class MapLibreVectorTileHandle implements RendererLayer {
    #private;
    readonly id: string;
    readonly kind: "vector-tile";
    readonly topStackingId: string;
    constructor(map: MapLibreMapLike, options: import('./MapRenderer').VectorTileLayerOptions);
    setVisible(visible: boolean): void;
    setOpacity(opacity: number): void;
    moveAbove(below?: RendererLayer): void;
    remove(): void;
}
/**
 * Sub-layer ids derived from a composite feature-collection `id`. Each
 * concrete MapLibre layer suffixes its geometry role (`:fill`, `:line`,
 * `:circle`) so the composite `id` alone identifies the source and the
 * whole stack; the caller never needs to know the sub-layer names.
 */
export declare function featureSubLayerIds(id: string): {
    fill: string;
    line: string;
    circle: string;
};
/**
 * Global-state property holding the whole MapML zoom level on screen
 * ({@link wholeMapmlZoom}); the renderer keeps it current.
 */
export declare const MAPML_ZOOM_STATE = "mapmlZoom";
/**
 * Environment passed into every `MapLibreFeatureHandle` so it can
 * delegate cross-cutting concerns (hover / click event handling,
 * keyboard-focus publication, "last composite gone" cleanup) back to
 * the owning renderer without importing it.
 */
export interface FeatureHandleEnvironment {
    onFeatureEnter: (e: maplibregl.MapLayerMouseEvent) => void;
    onFeatureMove: (e: maplibregl.MapLayerMouseEvent) => void;
    onFeatureLeave: (e: maplibregl.MapLayerMouseEvent) => void;
    onFeatureClick: (e: maplibregl.MapLayerMouseEvent) => void;
    /**
     * Publisher for keyboard-focus items. Called with `(sourceId,
     * items)` on every `setFocusItems` and with `(sourceId, [])` on
     * `remove` so proxies drop out of the tab order. Optional so
     * unit tests that don't exercise focus can skip it.
     */
    publishFocusItems?: (sourceId: string, items: readonly FocusItemDraft[]) => void;
    /**
     * Fired after `remove()` if the map no longer carries any composite
     * feature sub-layer (`*:fill|:line|:circle`). Renderers use this to
     * retract shared hover / content popups that would otherwise linger
     * over an empty map.
     */
    onLastCompositeRemoved?: () => void;
    /**
     * Fired with this composite's source id when it is hidden
     * (`setVisible(false)`, i.e. its `<map-layer>` was unchecked) or
     * removed. Renderers use it to retract a feature popup bound to that
     * composite so it can't linger over a layer that has left the map.
     */
    onCompositeHidden?: (sourceId: string) => void;
}
/**
 * `<map-layer>`'s aggregated GeoJSON composite. One geojson source
 * shared by three sub-layers (fill / line / circle), each with its
 * own geometry-role + zoom-range filter and its own hover / click
 * bindings.
 *
 * `topStackingId` is the circle sub-layer id — circle is drawn on
 * top of line, which is drawn on top of fill (painter order).
 */
export declare class MapLibreFeatureHandle implements FeatureRendererLayer {
    #private;
    readonly id: string;
    readonly kind: "feature-collection";
    readonly topStackingId: string;
    constructor(map: MapLibreMapLike, env: FeatureHandleEnvironment, options: FeatureCollectionLayerOptions);
    setData(data: GeoJSON.FeatureCollection): void;
    setStyle(overrides: PaintOverrides): void;
    setFocusItems(items: readonly FocusItemDraft[]): void;
    setAttribution(_attribution: string | undefined): void;
    setVisible(visible: boolean): void;
    setOpacity(opacity: number): void;
    moveAbove(below?: RendererLayer): void;
    remove(): void;
}
//# sourceMappingURL=MapLibreLayers.d.ts.map