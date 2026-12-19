/** A quad tile's box in CRS (PCRS) units. */
export interface QuadTileBox {
    minx: number;
    miny: number;
    maxx: number;
    maxy: number;
    /** Side length of the square, in CRS units. */
    side: number;
}
/** One MapML tile in a {@link RegridPlan}, placed on the output canvas. */
export interface RegridSourceTile {
    col: number;
    row: number;
    /** Top-left of the tile on the output canvas, in output pixels. */
    dx: number;
    dy: number;
    /** Drawn width and height of the tile, in output pixels. */
    size: number;
}
/** How to compose one quad tile out of one MapML level's tiles. */
export interface RegridPlan {
    /** The MapML zoom level whose tiles are drawn. */
    zoom: number;
    /** Width and height of the output canvas, in pixels. */
    size: number;
    /** The MapML tiles covering the quad tile, clipped to the tile matrix. */
    tiles: RegridSourceTile[];
}
export interface RegridOptions {
    /** The raster source's `tileSize` (MapLibre's default 256). */
    tileSize?: number;
    /**
     * Whether the source rounds MapLibre's zoom to pick its tile zoom
     * (MapLibre's raster default) or floors it (`roundZoom = false`, the
     * GeoServer-aligned `<map-tile>` run and `text/mapml` sources).
     */
    roundZoom?: boolean;
    /** The whole MapML zoom level on screen. */
    level?: number;
    /**
     * The level whose tiles are fetched for a level (`core/tileZoom.ts`
     * {@link clampZoom}), where that isn't always the level itself: a
     * zoom input's `step`, or beyond its native zooms.
     */
    tileLevel?: (level: number) => number;
}
/** The CRS box of MapLibre quad tile `q/x/y` (`y` counted down from the top). */
export declare function quadTileBox(projection: string, q: number, x: number, y: number): QuadTileBox;
/**
 * The quad zoom MapLibre requests a raster source's tiles at while it
 * shows MapML zoom `z`: its `coveringZoomLevel` (rounded for raster
 * sources unless `roundZoom` is off) at the MapLibre zoom
 * {@link toMapLibreZoom} draws `z` at.
 */
export declare function quadZoomForLevel(projection: string, z: number, tileSize?: number, roundZoom?: boolean): number;
/**
 * The MapML level to draw quad tile zoom `q` with: `level` when it is
 * one whose display requests `q`, else the level whose resolution is
 * nearest (in scale) to the quad tile's, ties going to the finer level;
 * then that level's `tileLevel`.
 */
export declare function regridLevel(projection: string, q: number, options?: RegridOptions): number;
/**
 * Plan quad tile `q/x/y`: the MapML level to draw (see
 * {@link regridLevel}), the output size at that level's resolution, and
 * where each covering MapML tile lands on it. Null when the quad tile
 * lies outside the CRS's tile matrix.
 */
export declare function planRegrid(projection: string, q: number, x: number, y: number, options?: RegridOptions): RegridPlan | null;
/** Loads MapML tile `zoom/col/row` as a drawable image, or null for none. */
export type RegridTileLoader = (zoom: number, col: number, row: number) => Promise<CanvasImageSource | null>;
/**
 * Draw `plan`'s tiles onto one canvas. Resolves to the composite, which
 * a MapLibre protocol handler can return as its `data` as is, or null
 * when no tile loaded (the caller answers with a blank tile). A tile
 * whose load fails is left blank, as Leaflet leaves a failed tile.
 */
export declare function composeRegrid(plan: RegridPlan, load: RegridTileLoader, signal?: AbortSignal): Promise<ImageBitmap | null>;
/** Fetches a MapML tile's image bytes, or null when there is no image. */
export type TileBytesFetcher = (url: string, init: RequestInit) => Promise<ArrayBuffer | null>;
/**
 * Fetch and decode a MapML tile image, once: a MapML tile usually
 * straddles several quad tiles, which MapLibre requests together, so
 * each image is requested from the server once (as MapML.js requests
 * it), whichever quad tiles it is drawn into. Not cancelled when one
 * quad tile's request is, since others may be waiting on it. Resolves
 * to null for a failed request or a body that isn't an image (e.g. a
 * WMS exception report); `fetchBytes` (the shared sniffing,
 * warn-once {@link fetchTileImage} by default) decides which those are,
 * and decoding goes through the shared bounded {@link decodeTileImage}.
 */
export declare function loadTileImage(url: string, init?: RequestInit, fetchBytes?: TileBytesFetcher): Promise<ImageBitmap | null>;
/** Forget every cached MapML tile (tests; a layer whose tiles changed). */
export declare function clearRegridTileCache(): void;
/** The MapLibre map a re-gridded source is drawn on. */
export interface RegridMap {
    getZoom(): number;
}
/** One re-gridded source's state, held in its protocol registry entry. */
export interface RegridContext {
    projection: string;
    tileSize: number;
    roundZoom: boolean;
    /** The whole MapML level on screen, read as each tile is requested. */
    level(): number;
    /** Quad zoom → the MapML levels its tiles have been drawn from. */
    drawn: Map<number, Set<number>>;
    /** See {@link RegridOptions.tileLevel}. */
    tileLevel?: (level: number) => number;
}
/**
 * The re-grid state of a source drawn on `map` in `projection`, or null
 * where MapML's tiles are MapLibre's own (`QuadGrid.native`) and
 * each level fetches its own tiles (no `tileLevel`).
 */
export declare function createRegridContext(map: RegridMap, projection: string, options?: {
    tileSize?: number;
    roundZoom?: boolean;
    tileLevel?: (level: number) => number;
}): RegridContext | null;
/**
 * Compose quad tile `q/x/y` of a re-gridded source (see
 * {@link planRegrid}); null when it is outside the tile matrix or none
 * of its MapML tiles loaded.
 */
export declare function regridQuadTile(ctx: RegridContext, q: number, x: number, y: number, load: RegridTileLoader, signal?: AbortSignal): Promise<ImageBitmap | null>;
/**
 * Whether the source's tiles at the quad zoom the level on screen is
 * drawn at came from another level — MapLibre filled them mid-zoom, or
 * the level changed without the quad zoom changing (two CBMTILE levels
 * can share one), so its cache holds the wrong level's tiles. If so the
 * record is reset, and the caller has the source re-request its tiles.
 * Call it when the view settles (`moveend`).
 */
export declare function regridIsStale(ctx: RegridContext): boolean;
//# sourceMappingURL=regrid.d.ts.map