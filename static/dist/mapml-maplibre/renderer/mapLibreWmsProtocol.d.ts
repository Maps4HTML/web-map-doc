import type { TileCorner } from '../core/template';
import { type RegridContext } from './regrid';
/**
 * Shared WMS-per-tile plumbing extracted from `MapLibreRenderer.ts`
 * so both the transitional id-keyed `addWmsTileLayer` adapter and the
 * new `MapLibreWmsTileHandle` (in `MapLibreLayers.ts`) can share the
 * one module-level registry + protocol handler.
 *
 * The registry is module-scoped rather than instance-scoped because
 * `maplibregl.addProtocol` is a global registration — two
 * `<mapml-viewer>`s on the same page both talk to the same handler,
 * so their per-layer entries live in the same table. Keys stay
 * unique because layer ids come from a monotonic counter in
 * `<map-link>` land.
 */
/** Scheme name for the WMS-per-tile protocol handler. */
export declare const MAPML_WMS_TILE_PROTOCOL = "mapmlwmstile";
export interface WmsTileRegistryEntry {
    templateUrl: string;
    cornerMap: Record<string, TileCorner>;
    scheme: 'xyz' | 'tms';
    tileSize: number;
    /** The MapML CRS the tiles are cut in. */
    projection: string;
    /** MapLibre quad tile zoom − MapML tile zoom (`zoomScale.ts` `tileZoomOffset`). */
    zoomOffset: number;
    /**
     * Present where quad tiles are composed out of MapML's (CBMTILE): the
     * WMS is asked for the boxes of MapML's tiles at the level on screen,
     * the requests MapML.js makes, rather than for the quad tile's box.
     */
    regrid?: RegridContext;
}
export declare const mapmlWmsTileRegistry: Map<string, WmsTileRegistryEntry>;
/**
 * Register the shared `mapmlwmstile://` protocol handler on first
 * use. Idempotent — subsequent calls short-circuit. The handler
 * parses `mapmlwmstile://<encoded-layer-id>/<z>/<x>/<y>` URLs
 * (MapLibre substitutes `{z}`/`{x}`/`{y}` for us before invoking
 * the handler), looks up the registered template, computes the
 * tile's PCRS/GCRS bbox, substitutes the corner tokens, and fetches
 * the resulting URL. Returns the response body as an ArrayBuffer
 * so MapLibre's raster tile decoder can consume it directly.
 */
export declare function ensureMapmlWmsTileProtocol(): void;
/**
 * Compute MapML tile `(z,x,y)`'s bbox corners in `projection` and
 * substitute them into a template carrying `{token}` corner
 * placeholders: a `gcrs-…` corner (an input whose `axis` is `longitude`
 * or `latitude`) with the longitude/latitude box covering the tile's
 * pcrs box, the others with its pcrs box. Shared by the
 * `mapmlwmstile://` raster handler and the `mapmlmetatile://`
 * text/mapml handler (a WMS-bbox `rel="tile" type="text/mapml"` link
 * builds its per-tile document URL the same way a raster tile builds
 * its image URL).
 */
export declare function substituteWmsTileCorners(templateUrl: string, cornerMap: Record<string, TileCorner>, scheme: 'xyz' | 'tms', z: number, x: number, y: number, projection?: string): string;
//# sourceMappingURL=mapLibreWmsProtocol.d.ts.map