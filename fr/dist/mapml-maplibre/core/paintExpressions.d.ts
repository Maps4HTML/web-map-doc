/**
 * Translate a {@link CompiledRule}[] (produced by
 * {@link ../core/mapStyleCompiler.compileMapStyle}) into MapLibre
 * paint expressions keyed off each feature's `className` property.
 *
 * Every `<map-feature>` under the layer bakes its `class` attribute
 * into its GeoJSON `properties.className` (see `../elements/map-feature.ts`).
 * The compiled expression walks the rules in reverse DOM order
 * (last-declared wins for the same property) and emits a MapLibre
 * `["case", <predicate>, <value>, …, <default>]` per paint property.
 *
 * Author-facing property surface is SVG-flavoured to match Leaflet /
 * MapML.js author habit (see [demo/geojson.html](../../demo/geojson.html)):
 *
 * | CSS declaration              | MapLibre paint property                          |
 * |------------------------------|--------------------------------------------------|
 * | `fill: <color>`              | `fill-color` (fill sub-layer)                    |
 * | `fill-opacity: <n>`          | `fill-opacity` (fill sub-layer)                  |
 * | `stroke: <color>`            | `line-color` (line sub-layer) + `circle-stroke-color` (circle sub-layer) |
 * | `stroke-opacity: <n>`        | `line-opacity` (line) + `circle-stroke-opacity` (circle) |
 * | `stroke-width: <n>`          | `line-width` (line) + `circle-stroke-width` (circle) |
 * | `stroke-dasharray: <n n …>`  | `line-dasharray` (line, converted from pixels to line-widths) |
 * | `r: <n>`                     | ignored (see below)                              |
 * | `color: <color>`             | `circle-color` (circle — matches SVG `color` fallback for `<circle>`) |
 *
 * `r:` is intentionally ignored for now: point features render at the
 * default `circle-radius` regardless of any author/GeoServer-supplied
 * radius. This matches MapML.js, which draws every point as a fixed-
 * size pin marker and never honours `r`. GeoServer's mapmlfeatures
 * output emits large values (e.g. `r:48`) that would otherwise blow
 * points up to giant circles. Proper CSS styling of geo features
 * (including a real marker/symbol model) is a future task.
 *
 * Unrecognised declarations are ignored silently; there's no author-
 * facing error path yet (a follow-up may surface these in a devtools
 * panel).
 *
 * All expression literals are captured as JSON — MapLibre's expression
 * validator accepts them verbatim, and our unit tests can compare
 * against strict deep-equal fixtures.
 */
import type { CompiledRule } from './mapStyleCompiler';
/**
 * A MapLibre expression is either a scalar literal (colour string,
 * number, boolean) or a `["op", …]` tuple. We deliberately keep the
 * type loose (`unknown`) rather than depending on `maplibre-gl`'s
 * `ExpressionSpecification` — this module is used by the pure
 * compiler and its unit tests, both of which are outside the
 * MapLibre runtime.
 */
export type MaplibreExpression = unknown;
export interface FillOverrides {
    'fill-color'?: MaplibreExpression;
    'fill-opacity'?: MaplibreExpression;
}
export interface LineOverrides {
    'line-color'?: MaplibreExpression;
    'line-opacity'?: MaplibreExpression;
    'line-width'?: MaplibreExpression;
    'line-dasharray'?: MaplibreExpression;
}
export interface CircleOverrides {
    'circle-color'?: MaplibreExpression;
    'circle-radius'?: MaplibreExpression;
    'circle-stroke-color'?: MaplibreExpression;
    'circle-stroke-width'?: MaplibreExpression;
    'circle-stroke-opacity'?: MaplibreExpression;
}
/**
 * Full paint-override bundle for one aggregated feature source. The
 * renderer applies these via `setPaintProperty` on the corresponding
 * fill / line / circle sub-layer, falling back to the layer's initial
 * default when the property is `undefined`.
 */
export interface PaintOverrides {
    fill: FillOverrides;
    line: LineOverrides;
    circle: CircleOverrides;
}
/**
 * Renderer-provided defaults so the emitted `["case", …, <default>]`
 * has a terminal branch matching the layer's baseline paint. Keeps
 * un-classed features (or features whose class no rule matches)
 * looking exactly like they did before `<map-style>` was introduced.
 */
export interface PaintDefaults {
    'fill-color': MaplibreExpression;
    'fill-opacity': MaplibreExpression;
    'line-color': MaplibreExpression;
    'line-opacity': MaplibreExpression;
    'line-width': MaplibreExpression;
    'line-dasharray': MaplibreExpression | undefined;
    'circle-color': MaplibreExpression;
    'circle-radius': MaplibreExpression;
    'circle-stroke-color': MaplibreExpression;
    'circle-stroke-width': MaplibreExpression;
    'circle-stroke-opacity': MaplibreExpression;
}
/**
 * Baseline paint used when the layer has no `<map-style>` rules for
 * a given property. Matches
 * `MapLibreRenderer.addOrUpdateFeatureCollection` in
 * `../renderer/MapLibreRenderer.ts`.
 */
export declare const DEFAULT_FEATURE_PAINT: PaintDefaults;
/**
 * Compile a rule list into a bundle of paint overrides for the three
 * feature sub-layers. Rules are processed in author (DOM) order and
 * folded into per-selector value maps; the emitted `["case", …]`
 * enumerates class-selector matches in CSS cascade order. A `case`
 * takes its FIRST matching branch, while CSS gives a feature matched
 * by several rules the most specific one, and the LAST among equals
 * (a class-only selector's specificity is its number of classes), so
 * branches go most specific first, then latest declared first.
 */
export declare function compilePaintOverrides(rules: CompiledRule[], defaults?: PaintDefaults): PaintOverrides;
/**
 * The paint values an element's inline `style` attribute gives, keyed
 * `style:<paint property>`, to bake into the feature's properties (see
 * {@link withInlineStyle}). MapML.js copies a `<map-span>`'s attributes,
 * `style` among them, onto the SVG path it draws the run with
 * (featureRenderer.js `_createPath`), where the inline style beats every
 * rule.
 */
export declare function inlineStyleProperties(style: string | null): Record<string, unknown>;
/**
 * A feature's inline style (baked by {@link inlineStyleProperties}) ahead
 * of `expr`, the author's rules and the baseline.
 */
export declare function withInlineStyle(paintProp: 'line-color' | 'line-width', expr: MaplibreExpression): MaplibreExpression;
//# sourceMappingURL=paintExpressions.d.ts.map