import type { MapInputDef } from '../core/template';
/**
 * `<map-select>` \u2014 declarative dropdown that binds a template variable
 * to a user-chosen value. Sibling of `<map-input>` inside `<map-extent>`.
 *
 * Renders as a `<details><summary>label</summary><select>\u2026</select></details>`
 * block inside the enclosing extent's layer-control fieldset. When the
 * user picks a different option, every child `<map-link>` of the
 * enclosing extent tears down and re-applies with the new value baked
 * into its template.
 *
 * Mirrors MapML.js's `HTMLSelectElement` (`../MapML.js/src/map-select.js`),
 * which likewise transcribes `<map-option>` children into a live
 * `<select>` element and hooks its `change` handler to redraw the
 * extent's rendered layers. In upstream this is done via
 * `_extentLayer.redraw()`; here the equivalent is
 * {@link MapExtent.refreshLinks}, which uniformly tears down + re-
 * applies every child `<map-link>` (tile / image / features / query).
 *
 * Template-engine integration: {@link toDefinition} synthesises a
 * `MapInputDef` with `type: "hidden"` and `value: currentValue`, so
 * the existing `imageValueFor` fallback picks the current select
 * value up without special-casing.
 */
export declare class MapSelect extends HTMLElement {
    #private;
    static readonly observedAttributes: readonly ["name", "id"];
    get name(): string;
    set name(value: string);
    /**
     * Current selection. Returns the transcribed `<select>`'s live
     * value once the layer control has requested it via
     * {@link getLayerControlDetails}; otherwise falls back to the
     * default-selected `<map-option>` (or the first option if none
     * declared `selected`).
     */
    get value(): string;
    /**
     * Programmatic selection. Updates the transcribed `<select>` when
     * one exists (which fires its `change` handler and cascades to the
     * enclosing extent's `refreshLinks`); otherwise this is a no-op
     * because no layer control has been asked for yet, meaning
     * nothing downstream is listening.
     */
    set value(v: string);
    /**
     * Snapshot as a {@link MapInputDef} for the template engine. Every
     * `<map-select>` appears as a `type: "hidden"` input whose `value`
     * is the current selection; token substitution then flows through
     * the same `imageValueFor` fallback that literal `type="hidden"`
     * inputs use.
     */
    toDefinition(): MapInputDef;
    /**
     * Build (or return the cached) `<details><summary><label></label></summary>
     * <select>\u2026</select></details>` block for the enclosing extent's
     * layer-control fieldset. Mirrors MapML.js's
     * `_createLayerControlForSelect`.
     *
     * The change handler synthesises the redraw cascade via
     * {@link MapExtent.refreshLinks}, which uniformly tears down + re-
     * applies every child `<map-link>` \u2014 the current select value
     * flows back through `toDefinition` on each re-apply.
     */
    getLayerControlDetails(): HTMLDetailsElement;
}
//# sourceMappingURL=map-select.d.ts.map