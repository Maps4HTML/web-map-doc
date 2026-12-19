/**
 * Small DOM helpers shared by `<map-layer>` and `<map-extent>` when
 * they emit their layer-control fieldsets. These exist so both elements
 * produce identical markup for things like the settings-gear icon and
 * unique element ids — there's no Leaflet `stamp` available, so we use
 * a module-local monotonic counter.
 */
/** Monotonic id suffix; replaces Leaflet's `stamp()` for layer-control DOM. */
export declare function nextControlId(): number;
/**
 * MapML.js settings-gear SVG (three vertical dots). Produced as an
 * actual SVG node so it round-trips through the shadow root correctly.
 */
export declare function settingsGearSvg(): SVGSVGElement;
//# sourceMappingURL=layerControlDom.d.ts.map