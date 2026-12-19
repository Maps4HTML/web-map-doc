import type { MapInputDef } from '../core/template';
import type { MapLayer } from './map-layer';
import type { MapmlViewer } from './mapml-viewer';
/**
 * `<map-input>` — declarative variable referenced by a sibling `<map-link>`'s `tref`.
 *
 * This element carries metadata only; it has no rendering of its own. The URL
 * template engine reads the `name`, `type`, `axis`, `units`, `min`, `max`,
 * `step` and `value` attributes via {@link toDefinition}.
 *
 * v1 of the MapLibre renderer evaluates only the subset needed for OSMTILE
 * raster tile templates (`type="zoom"`, `type="location" axis="column|row"
 * units="tilematrix"`). Unsupported inputs are still parsed; the template
 * engine reports them as errors when referenced.
 */
export declare class MapInput extends HTMLElement {
    #private;
    static readonly observedAttributes: readonly ["name", "type", "axis", "units", "position", "min", "max", "value"];
    get name(): string;
    get type(): string;
    /**
     * MapML.js parity (`map-input.js`): a zoom input's `min`, else the `min`
     * of a zoom `<map-meta>` in its extent, else its layer's extent zoom.
     * Other types return `undefined`, as MapML.js.
     */
    get min(): string | undefined;
    set min(value: string);
    get max(): string | undefined;
    set max(value: string);
    toDefinition(): MapInputDef;
    /**
     * MapML.js JS-API parity: returns the ancestor `<mapml-viewer>`
     * (or `null` when this input is detached). Shadow-crossing so an
     * input hosted inside a `<map-layer src="…">` remote-content
     * shadow root — or a viewer inside another custom element's
     * shadow root — still resolves the enclosing viewer.
     */
    getMapEl(): MapmlViewer | null;
    /**
     * MapML.js JS-API parity: returns the ancestor `<map-layer>` (or
     * `null` when this input is detached). Shadow-crossing so
     * remote-hosted inputs resolve the owning layer through the
     * `<map-layer src>` shadow root.
     */
    getLayerEl(): MapLayer | null;
}
//# sourceMappingURL=map-input.d.ts.map