import { type RegridContext } from './regrid';
import type { TileCorner } from '../core/template';
/**
 * Shared plumbing for `<map-link rel="tile" type="text/mapml">` — the
 * "templated MapML tile" variant GeoServer emits with
 * `format_options=…mapmlusetiles:true;mapmlusefeatures:true`. Unlike a
 * plain raster tile (`type="image/*"`) whose tref points straight at an
 * image, a `text/mapml` tref points at a per-tile *MapML document*.
 * Each fetched tile document can contain:
 *
 *   - zero or more raster `<map-tile col row zoom src>` runs (a layer
 *     group can stack more than one raster layer — the DEM base plus,
 *     say, a hillshade), and
 *   - zero or more `<map-feature>` vector features.
 *
 * MapML.js renders this with a Leaflet `TileLayer` subclass
 * (`TemplatedTileLayer`) that fetches each tile in `createTile`, parses
 * the XML, and paints the `<map-tile>`s + `<map-feature>`s into the
 * tile's own SVG. MapLibre has no per-tile DOM hook, so this port
 * bridges the gap the same way the static-`<map-tile>` mosaic does: a
 * custom protocol backing a raster source. MapLibre drives tile
 * coverage, zoom selection, and caching; the handler fetches the tile's
 * MapML, extracts the matching `<map-tile>` `src` for the requested
 * *run index*, and returns its bytes.
 *
 * The tile URL template is
 * `mapmlmetatile://<handle-id>/<run-index>/{z}/{x}/{y}` — MapLibre
 * substitutes the numeric `z`/`x`/`y` before invoking the handler. One
 * raster source is created per run index (run 0, run 1, …), stacked in
 * document order so overlapping raster layers paint back-to-front
 * (painter's model) rather than being flattened into one mosaic.
 *
 * A single MapML document is fetched + parsed *once* per `<id, z/x/y>`
 * even though every run source (and the feature harvester) asks for the
 * same cell — see {@link metaTileParseCache}. When a cell is first
 * parsed, {@link MetaTileConfig.onTileParsed} fires so the owning
 * `<map-link>` can harvest that tile's `<map-feature>`s into its
 * link-owned GeoJSON source and grow its raster-run source set if the
 * document revealed more runs than currently modelled.
 *
 * The tref's `<map-input units="tilematrix">` `col`/`row` are MapML's
 * tile matrix: MapLibre's quad tiles where MapML's levels halve
 * (`zoomOffset`), composed out of MapML's otherwise (`regrid`).
 */
/** Scheme name for the templated-MapML-tile protocol handler. */
export declare const MAPML_META_TILE_PROTOCOL = "mapmlmetatile";
/**
 * Fired once per unique tile after its MapML document is parsed, before
 * any run source's image bytes are resolved. Lets the owning
 * `<map-link>` harvest `<map-feature>`s and react to the discovered run
 * count. `doc` is the parsed tile document (already namespace-adopted
 * as XML); `runCount` is the number of `<map-tile>` elements matching
 * the requested `z/x/y` in document order.
 */
export type MetaTileParsedCallback = (info: {
    key: string;
    z: number;
    x: number;
    y: number;
    doc: XMLDocument;
    /** The tile document's URL, for resolving relative URLs in it. */
    url: string;
    runCount: number;
}) => void;
/** Per-handle configuration, keyed by the handle's id. */
export interface MetaTileConfig {
    /**
     * Tile URL template (already resolved against the link's base),
     * fetched as `text/mapml`. Carries either `{z}`/`{x}`/`{y}` tokens
     * (WMTS GetTile form) or, when {@link cornerMap} is set, the four
     * `{corner}` bbox tokens (WMS GetMap form — see {@link cornerMap}).
     */
    template: string;
    /**
     * When present, {@link template} is a WMS-bbox document URL whose
     * `{token}` placeholders are per-tile bbox corners (the same shape
     * the `mapmlwmstile://` raster handler resolves). The parse resolves
     * them from the requested `z/x/y` before fetching. Absent → the
     * template is a `{z}`/`{x}`/`{y}` WMTS URL.
     */
    cornerMap?: Record<string, TileCorner>;
    /** Tile row scheme for corner resolution. Defaults to `'xyz'`. */
    scheme?: 'xyz' | 'tms';
    /** Fired once per unique tile after parse (feature harvest + run growth). */
    onTileParsed?: MetaTileParsedCallback;
    /** The MapML CRS the tiles are cut in; OSMTILE when absent. */
    projection?: string;
    /**
     * MapLibre quad tile zoom − MapML tile zoom (`zoomScale.ts`
     * `tileZoomOffset`); 0 when absent. The handler takes it off the
     * requested zoom, so everything past it — parse keys,
     * `map-tile[zoom]` matching, {@link harvestMetaTile} — is in MapML's
     * tile matrix.
     */
    zoomOffset?: number;
    /**
     * Present where quad tiles are composed out of MapML's (CBMTILE):
     * each run's quad tile is drawn from the documents of the MapML tiles
     * of the level on screen that it covers, which are fetched, parsed
     * and harvested per MapML tile as MapML.js does.
     */
    regrid?: RegridContext;
}
/**
 * Live meta-tile configs, keyed by handle id. Module-scoped because
 * `maplibregl.addProtocol` is a global registration (see the sibling
 * `mapmltile://` handler). Entries are added when a
 * {@link MapLibreMapmlTileHandle} is created and removed on teardown.
 */
export declare const mapmlMetaTileRegistry: Map<string, MetaTileConfig>;
/**
 * Drop every cached parse for a handle id. Called when its
 * `<map-link>` tears down (or its tref changes) so a re-created handle
 * with the same id starts clean and re-fires `onTileParsed`.
 */
export declare function clearMetaTileCache(id: string): void;
/**
 * Ensure the cell `<id, z/x/y>` has been parsed and its owning
 * `<map-link>`'s {@link MetaTileConfig.onTileParsed} has fired for
 * *this* invocation — fresh parses fire it inside {@link parseMetaTile};
 * cache hits replay it here so a re-viewed area still gets its features
 * harvested. Called from `<map-link>`'s moveend listener because
 * MapLibre's own raster cache short-circuits protocol invocation when a
 * previously-fetched tile is served from bytes, robbing us of the
 * harvest opportunity.
 *
 * Idempotent from the map-link's perspective: `onTileParsed` overwrites
 * its per-tile feature bucket by key, so a duplicate fire is a no-op
 * beyond the recompile of the feature list.
 */
export declare function harvestMetaTile(id: string, z: number, x: number, y: number): Promise<void>;
/**
 * Register the shared `mapmlmetatile://` protocol handler on first use.
 * Idempotent. Parses `mapmlmetatile://<id>/<run>/<z>/<x>/<y>` (MapLibre
 * substitutes `{z}`/`{x}`/`{y}` before invoking us), fetches + parses
 * the tile document (deduped across run sources), and returns the
 * `<map-tile src>` bytes for the requested run index. A cell with no
 * matching run — or a run index past the document's run count — returns
 * a transparent tile so the raster source drops it silently.
 */
export declare function ensureMapmlMetaTileProtocol(): void;
//# sourceMappingURL=mapLibreMapmlTileProtocol.d.ts.map