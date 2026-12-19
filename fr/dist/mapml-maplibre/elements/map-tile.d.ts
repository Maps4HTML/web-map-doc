import { type MapmlExtent } from '../core/crs';
/**
 * Something that owns a contiguous run of `<map-tile>` elements and
 * turns it into a rendered layer. Implemented in a later slice by the
 * `<map-link rel="features">` run-group (fetched GeoServer LayerGroup
 * content) and, optionally, by `<map-layer>` (inline authored tiles).
 *
 * A `<map-tile>` registers with the nearest owner on connect and
 * unregisters on disconnect; `notifyMapTilesChanged` is the coalesced
 * "a `src` changed, re-upload the run" signal. The owner is
 * responsible for partitioning its children into contiguous
 * tile/feature runs (DOM order === paint order) and building one
 * renderer handle per run.
 */
export interface MapTileRunOwner {
    registerMapTile(tile: MapTile): void;
    unregisterMapTile(tile: MapTile): void;
    notifyMapTilesChanged(): void;
}
/** Geographic (WGS84) bounding box of a tile, `[west, south, east, north]`. */
export type MapTileGcrsBounds = [number, number, number, number];
/**
 * The URL of the `<map-link>` response a `<map-tile>` was copied from,
 * which its relative `src` resolves against (the tile's own document,
 * as MapML.js's `map-tile.js` `getBase()`). Set by the link before the
 * tile is grafted, so before it upgrades: a class field would be
 * redefined by the upgrade.
 */
export declare const tileResponseURL: WeakMap<Element, string>;
/**
 * `<map-tile>` — a single statically-placed raster tile.
 *
 * MapML.js renders these with a Leaflet `GridLayer` subclass
 * (`MapTileLayer`) keyed by `col:row:zoom`. This port has no per-tile
 * DOM; a contiguous run of `<map-tile>` siblings is rendered as one
 * MapLibre raster source whose cells resolve to each tile's `src` via
 * the shared `mapmltile://` protocol handler (see
 * `../renderer/mapLibreMapTileProtocol.ts`).
 *
 * `row` / `col` / `zoom` are **immutable** once the element connects
 * (they identify the tile's cell in the pyramid and can't change
 * without becoming a different tile) — matches MapML.js's
 * `HTMLTileElement`, which snapshots them in `connectedCallback` and
 * ignores later writes. Only `src` is mutable.
 *
 * `col` / `row` / `zoom` are a tile of the viewer's projection's tile
 * matrix (OSMTILE's is the standard Web-Mercator `x` / `y` / `z` grid).
 */
export declare class MapTile extends HTMLElement {
    #private;
    static readonly observedAttributes: readonly ["row", "col", "zoom", "src"];
    /** Immutable tile row (Web-Mercator `y`). Snapshotted at connect. */
    get row(): number;
    set row(val: number);
    /** Immutable tile column (Web-Mercator `x`). Snapshotted at connect. */
    get col(): number;
    set col(val: number);
    /** Immutable tile zoom (Web-Mercator `z`). Snapshotted at connect. */
    get zoom(): number;
    set zoom(val: number);
    /** Mutable tile image URL. */
    get src(): string;
    set src(val: string);
    /**
     * Registry sub-key this tile occupies in the `mapmltile://`
     * protocol table: its `"zoom/col/row"` (the renderer moves the zoom
     * onto MapLibre's quad grid where they differ).
     */
    get tileKey(): string;
    /**
     * WGS84 bounding box `[west, south, east, north]` of the tile's
     * footprint, in the viewer's projection (a lng/lat box containing it
     * outside Web Mercator). Owners union these across a run to set the
     * raster source's `bounds`.
     */
    get gcrsBounds(): MapTileGcrsBounds;
    /**
     * The tile's cell of its viewer's tile matrix, as MapML.js's extent
     * object, its zoom range the tile's zoom alone (MapML.js `map-tile.js`
     * `_calculateExtent`). `null` until the tile is in a viewer.
     */
    get extent(): MapmlExtent | null;
    getAttribute(name: string): string | null;
    setAttribute(name: string, value: string): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void;
}
//# sourceMappingURL=map-tile.d.ts.map