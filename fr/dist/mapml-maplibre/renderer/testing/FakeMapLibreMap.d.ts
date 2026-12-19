import type * as maplibregl from 'maplibre-gl';
import type { MapLibreMapLike } from '../mapLibreMap';
/**
 * Spy `MapLibreMapLike` for handle-class unit tests. Records every
 * mutation as a labelled entry in `callLog` so tests can assert the
 * exact sequence, and maintains just enough internal state
 * (`sources`, `layers`, `#layerOrder`) to satisfy the handles'
 * follow-up reads (`getLayer`, `getSource`, `getPaintProperty`,
 * `getLayoutProperty`, `getLayersOrder()`).
 *
 * Not a full MapLibre emulation — it deliberately omits WebGL,
 * projection, events beyond the ones handles bind, and any tile
 * loading. The bar is: satisfy every call `MapLibreLayers.ts` makes.
 */
/** Payload for an addSource / addLayer / setXProperty / on / off entry. */
export interface CallEntry {
    method: string;
    args: readonly unknown[];
}
interface FakeSource {
    id: string;
    spec: maplibregl.SourceSpecification;
    /** GeoJSON sources record setData payloads; other kinds ignore. */
    data?: GeoJSON.FeatureCollection;
    /** Image sources record updateImage payloads; other kinds ignore. */
    imageUpdates?: Array<{
        url?: string;
        coordinates?: unknown;
    }>;
}
interface FakeLayer {
    id: string;
    spec: maplibregl.LayerSpecification;
    layout: Record<string, unknown>;
    paint: Record<string, unknown>;
}
interface HoverBinding {
    type: string;
    layerId: string;
    listener: (e: maplibregl.MapLayerMouseEvent) => void;
}
export declare class FakeMapLibreMap implements MapLibreMapLike {
    #private;
    readonly callLog: CallEntry[];
    readonly sources: Map<string, FakeSource>;
    readonly layers: Map<string, FakeLayer>;
    readonly hoverBindings: HoverBinding[];
    addSource(id: string, source: maplibregl.SourceSpecification): void;
    getSource(id: string): maplibregl.Source | undefined;
    removeSource(id: string): void;
    addLayer(spec: maplibregl.LayerSpecification, beforeId?: string): void;
    getLayer(id: string): maplibregl.StyleLayer | undefined;
    removeLayer(id: string): void;
    moveLayer(id: string, beforeId?: string): void;
    /** Layer ids in current stacking order, bottom → top. */
    layerOrder(): readonly string[];
    setLayoutProperty(id: string, prop: string, value: unknown): void;
    getLayoutProperty(id: string, prop: string): unknown;
    setPaintProperty(id: string, prop: string, value: unknown): void;
    getPaintProperty(id: string, prop: string): unknown;
    /** Map-level listeners (`on(type, listener)`), by event type. */
    readonly mapListeners: Map<string, (() => void)[]>;
    /** What {@link getZoom} answers. */
    zoom: number;
    on(type: string, listener: () => void): void;
    on(type: string, layer: string, listener: (e: maplibregl.MapLayerMouseEvent) => void): void;
    off(type: string, listener: () => void): void;
    off(type: string, layer: string, listener: (e: maplibregl.MapLayerMouseEvent) => void): void;
    /** Call the map-level listeners for `type`. */
    fire(type: string): void;
    getZoom(): number;
    getLayersOrder(): string[];
    setGlyphs(glyphsUrl: string | null | undefined): void;
    setSprite(spriteUrl: unknown): void;
    /**
     * Filter `callLog` down to entries whose method name matches the
     * predicate. Convenient in `expect(map.calls('addLayer')).toHaveLength(3)`.
     */
    calls(method: string): CallEntry[];
    /** Convenience: was `setLayoutProperty(id, 'visibility', 'none')` ever called? */
    visibilityOf(id: string): 'visible' | 'none' | undefined;
}
export {};
//# sourceMappingURL=FakeMapLibreMap.d.ts.map