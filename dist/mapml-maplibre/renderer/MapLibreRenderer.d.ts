import type { Map as MapLibreMap, IControl, ControlPosition } from 'maplibre-gl';
import type { FeatureCollectionLayerOptions, ImageLayerOptions, ImageLayerUpdate, MapmlTileLayerOptions, CustomTileLayerOptions, MapRenderer, MapTileRunLayerOptions, RasterTileLayerOptions, RendererInitOptions, VectorTileLayerOptions, WmsTileLayerOptions } from './MapRenderer';
import { type FeatureFocusItem } from './FeatureFocusIndex';
import type { FeatureIndexHost } from './FeatureIndexOverlay';
import { type MapmlView } from '../core/view';
import type { MapmlProjection } from '../core/projection';
import { type PcrsBounds } from '../core/crs';
import { LayerGroup, type RendererLayer } from '../core/LayerGroup';
import type { FeatureRendererLayer, ImageRendererLayer, MapmlTileRendererLayer, MapTileRunRendererLayer } from '../core/RendererHandles';
import type { PaintOverrides } from '../core/paintExpressions';
export declare class MapLibreRenderer implements MapRenderer {
    #private;
    /**
     * Root of the renderer's `LayerGroup` tree. Populated in Stages 6–8
     * as `<map-layer>` / `<map-extent>` migrate off the id-keyed API
     * and start attaching their groups here. Empty during the
     * transitional period covered by the id-keyed adapters below.
     */
    readonly root: LayerGroup;
    /**
     * Whether the viewer's feature index overlay is on; set by the viewer.
     * Decides where keyboard-closing a feature popup returns focus.
     */
    featureIndexOverlayActive: boolean;
    init({ container, projection, view, center, zoom, bearing, pitch, minZoom, maxZoom, controls, locale, mapmlLocale, onFeatureLinkActivate }: RendererInitOptions): void;
    addControl(control: IControl, position?: ControlPosition): void;
    removeControl(control: IControl): void;
    setView(center: [number, number], zoom: number): void;
    getZoom(): number;
    toNativeZoom(zoom: number, lat?: number): number;
    toMapmlZoom(nativeZoom: number, lat?: number): number;
    getZoomRange(): {
        minZoom: number;
        maxZoom: number;
    };
    setZoomRange(minZoom: number, maxZoom: number): void;
    isSettlingZoom(): boolean;
    /**
     * The viewport's PCRS bounds — MapML.js's
     * `Util.pixelToPCRSBounds(map.getPixelBounds(), zoom, projection)`:
     * the viewport in TCRS pixels at the current zoom, its top-left
     * rounded to a whole pixel as Leaflet rounds its pixel origin
     * (unless `round` is false, for the exact viewport). Ignores bearing
     * and pitch, which Leaflet doesn't have. On a globe, the viewport is
     * measured at the scale of its centre. With `zoom`, at that zoom's
     * scale instead (Leaflet's `getPixelBounds(center, zoom)`).
     */
    getViewPcrsBounds({ round, zoom: at }?: {
        round?: boolean;
        zoom?: number;
    }): PcrsBounds | null;
    /**
     * Centre the view on PCRS `bounds` at the deepest whole MapML level
     * that shows all of them, clamped to `minZoom` / `maxZoom` (MapML
     * zooms) — Leaflet's `fitBounds` with `zoomSnap: 1`. Fitting in PCRS
     * rather than through MapLibre's lng/lat `fitBounds` keeps the box a
     * box in a conic or polar CRS, where a lng/lat box bulges.
     */
    fitPcrsBounds(bounds: PcrsBounds, { minZoom, maxZoom }?: {
        minZoom?: number;
        maxZoom?: number;
    }): void;
    getFitZoom(bounds: PcrsBounds): number;
    getMaxZoom(bounds: PcrsBounds, minZoom: number, maxZoom: number): number;
    applyViewMode(view: MapmlView): void;
    /**
     * Draw the map in another MapML projection: MapLibre's projection, the
     * zoom scale and snapping, and the zoom range (the new projection's
     * whole range; the viewer narrows it to its layers'), with the camera
     * on `center` at MapML zoom `zoom` before anything is drawn. Layers
     * already on the map are not converted — the viewer re-attaches them,
     * as MapML.js does when it swaps Leaflet's CRS. Resolves when the map
     * can load sources in the new projection.
     */
    setProjection(projection: MapmlProjection, view: MapmlView, center: [number, number], zoom: number): Promise<void>;
    destroy(): void;
    whenReady(): Promise<void>;
    createRasterTileLayer(options: RasterTileLayerOptions): RendererLayer;
    createWmsTileLayer(options: WmsTileLayerOptions): RendererLayer;
    createMapTileRunLayer(options: MapTileRunLayerOptions): MapTileRunRendererLayer;
    createMapmlTileLayer(options: MapmlTileLayerOptions): MapmlTileRendererLayer;
    createCustomTileLayer(options: CustomTileLayerOptions): RendererLayer;
    createImageLayer(options: ImageLayerOptions): ImageRendererLayer;
    createVectorTileLayer(options: VectorTileLayerOptions): RendererLayer;
    createFeatureCollectionLayer(options: FeatureCollectionLayerOptions): FeatureRendererLayer;
    /**
     * Look up the handle previously stored by an id-keyed `add…Layer`
     * adapter. Used by transitional element shims
     * (`<map-extent>.registerChildLayer`, `<map-layer>.registerChildLayer`)
     * to translate id-based inputs into the handle-based `LayerGroup` API.
     * Returns `undefined` for an unknown id, matching MapLibre's own
     * lookup semantics.
     */
    getHandle(id: string): RendererLayer | undefined;
    addRasterTileLayer(options: RasterTileLayerOptions): void;
    addWmsTileLayer(options: WmsTileLayerOptions): void;
    addImageLayer(options: ImageLayerOptions): void;
    updateImageLayer(id: string, update: ImageLayerUpdate): void;
    addOrUpdateFeatureCollection(options: FeatureCollectionLayerOptions): void;
    removeLayer(id: string): void;
    moveLayer(id: string, beforeId?: string): void;
    setLayerVisibility(id: string, visible: boolean): void;
    setLayerOpacity(id: string, opacity: number): void;
    setFeatureFocusItems(sourceId: string, items: readonly FeatureFocusItem[]): void;
    setFeatureStyle(sourceId: string, overrides: PaintOverrides): void;
    openContentPopup({ lngLat, features, index }: {
        lngLat: [number, number];
        features: ReadonlyArray<Record<string, unknown>>;
        index?: number;
    }): void;
    /**
     * Dismiss the content popup only when it is currently showing a
     * `<map-link rel="query">` response. Called by the viewer when a
     * layer / extent that could have contributed to the query result is
     * unchecked or removed, so a stale query popup doesn't linger over
     * a layer that is no longer on the map. Static `<map-feature>` click
     * popups are left untouched (they close via their own composite
     * teardown / user dismissal).
     */
    closeQueryPopup(): void;
    /** Focus `featureEl`'s focus stop, if it is rendered. */
    focusFeature(featureEl: HTMLElement, options?: FocusOptions): void;
    /** While `featureEl`'s focus stop has focus, focus the map instead. */
    blurFeature(featureEl: HTMLElement): void;
    /**
     * Port of MapML.js `<map-feature>.click()`: follow the feature's link,
     * dispatch a `click` on it whose `originalEvent` is a synthetic
     * `MouseEvent` at its centre, then close its popup if open, else open
     * it unless a handler stopped the `originalEvent`'s propagation.
     */
    clickFeature(featureEl: HTMLElement): void;
    /** Escape hatch for early development; will be replaced by typed APIs. */
    get map(): MapLibreMap | undefined;
    /**
     * The live feature data source for the feature-index a11y overlay
     * ({@link import('./FeatureIndexOverlay').FeatureIndexOverlay}). The
     * {@link FeatureFocusIndex} already tracks the inbound, in-zoom feature
     * set and implements {@link import('./FeatureIndexOverlay').FeatureIndexHost}.
     * `undefined` before {@link init}.
     */
    get featureIndexHost(): FeatureIndexHost | undefined;
}
//# sourceMappingURL=MapLibreRenderer.d.ts.map