import type { FeatureRendererLayer, FocusItemDraft } from '../RendererHandles';
import { MapmlLayerGroup, type MapmlLayerGroupOptions } from './MapmlLayerGroup';
/**
 * Anything the aggregator can pull GeoJSON + focus-item drafts from.
 * `<map-feature>` will implement this in Stage 7; Stage 4 tests use
 * a plain-object stub.
 */
export interface MapFeatureLike {
    /**
     * One `<map-feature>` may resolve to zero or more GeoJSON features
     * (e.g. a `<map-geometry>` group with multiple `<map-line>` shapes).
     * Called on every rebuild; return an empty array to opt out of this
     * cycle (e.g. connected but not yet upgraded).
     */
    toGeoJsonFeatures(): GeoJSON.Feature[];
    /**
     * Focus item draft matching the shape `FeatureFocusIndex` expects,
     * minus `sourceId` (assigned by the aggregator). Optional — a
     * feature with no popup + no caption may skip the draft.
     */
    toFocusItemDraft?(): FocusItemDraft | null;
}
/**
 * Anything that contributes CSS text to the layer's paint. Same
 * shape as the existing `StyleContributor` in `map-layer.ts`.
 */
export interface StyleContributor {
    readonly cssText: string;
    readonly isActive: boolean;
}
export interface FeatureAggregatorOptions extends MapmlLayerGroupOptions {
    /** Factory that produces the composite feature handle on first non-empty rebuild. */
    handleFactory: (id: string) => FeatureRendererLayer;
}
/**
 * `MapmlLayerGroup` subclass that owns:
 *   - a `Set<MapFeatureLike>` of registered features,
 *   - a `Set<StyleContributor>` of registered style contributors,
 *   - a lazily-created `FeatureRendererLayer` handle (via the caller-
 *     provided factory).
 *
 * Any register / unregister / manual `invalidate()` schedules a
 * microtask-coalesced rebuild that:
 *   1. Concatenates GeoJSON from every feature (`toGeoJsonFeatures`).
 *   2. Assigns monotonic ids (0..N-1) to match MapLibre's
 *      `queryRenderedFeatures` pop-up nav expectations.
 *   3. Compiles active `<map-style>` contributors into
 *      `PaintOverrides` and pushes via `handle.setStyle`.
 *   4. Publishes focus item drafts via `handle.setFocusItems` — gated
 *      on `effectiveRendered()` so unchecked / disabled groups clear
 *      their proxies from the tab order.
 *   5. Pushes the current `attribution` string (may be `undefined`).
 *
 * When the aggregate becomes empty, the handle is `.remove()`d and
 * dropped; a subsequent register spins up a fresh handle via the
 * factory.
 */
export declare class FeatureAggregatorGroup extends MapmlLayerGroup {
    #private;
    constructor(id: string, options: FeatureAggregatorOptions);
    registerFeature(f: MapFeatureLike): void;
    unregisterFeature(f: MapFeatureLike): void;
    registerStyle(s: StyleContributor): void;
    unregisterStyle(s: StyleContributor): void;
    setAttribution(attribution: string | undefined): void;
    invalidate(): void;
    get featureCount(): number;
    get styleCount(): number;
    get handle(): FeatureRendererLayer | null;
}
//# sourceMappingURL=FeatureAggregatorGroup.d.ts.map