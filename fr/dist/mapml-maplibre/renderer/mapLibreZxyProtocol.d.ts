import { type RegridContext } from './regrid';
/**
 * `{z}/{x}/{y}` raster tiles whose zoom isn't MapLibre's tile zoom.
 *
 * A MapML CRS registered with MapLibre is drawn on a power-of-two quad
 * grid laid over its tile matrix (`core/zoomScale.ts` `quadGrid`). Where
 * MapML's zoom-0 matrix is more than one tile, as WGS84's 2×1 is, the
 * quad grid starts `k` levels above it: quad tile `(z + k)/x/y` is MapML
 * tile `z/x/y`. Where MapML's levels don't halve (CBMTILE), each quad
 * tile is composed out of MapML tiles of the level on screen
 * (`regrid.ts`). A tile URL template can do neither, so such a source's
 * tiles are `mapmlzxytile://<id>/{z}/{x}/{y}`, and this handler fills
 * the layer's own template with MapML's zoom (and, for a TMS layer, its
 * row counted from the bottom of MapML's matrix) and fetches it.
 *
 * Module-scoped registry, like the sibling `mapmlwmstile://` handler:
 * `maplibregl.addProtocol` is a global registration.
 */
export declare const MAPML_ZXY_TILE_PROTOCOL = "mapmlzxytile";
export interface ZxyTileRegistryEntry {
    /** The layer's tile URL, with `{z}` / `{x}` / `{y}` in MapML's tile matrix. */
    template: string;
    /** MapLibre quad zoom − MapML tile zoom, for a native grid. */
    zoomOffset: number;
    /** The MapML CRS, for TMS rows. */
    projection: string;
    scheme: 'xyz' | 'tms';
    /** Present where quad tiles are composed out of MapML's (CBMTILE). */
    regrid?: RegridContext;
}
export declare const mapmlZxyTileRegistry: Map<string, ZxyTileRegistryEntry>;
/** Register the `mapmlzxytile://` handler, once. */
export declare function ensureMapmlZxyTileProtocol(): void;
/**
 * The URL of MapLibre quad tile `q/x/y` in `entry`'s template, or null
 * when it is above MapML's zoom 0 (and so is no MapML tile).
 */
export declare function zxyTileUrl(entry: ZxyTileRegistryEntry, q: number, x: number, y: number): string | null;
/** The URL of MapML tile `z/col/row` (`row` counted down from the top). */
export declare function mapmlTileUrl(entry: ZxyTileRegistryEntry, z: number, col: number, row: number): string;
//# sourceMappingURL=mapLibreZxyProtocol.d.ts.map