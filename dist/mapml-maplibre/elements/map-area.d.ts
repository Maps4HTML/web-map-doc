export declare class MapArea extends HTMLAreaElement {
    #private;
    static readonly observedAttributes: readonly ["coords", "alt", "href", "shape", "rel", "type", "target"];
    /** As MapML.js's: `default` when the attribute is absent. */
    get shape(): string;
    set shape(value: string);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
}
//# sourceMappingURL=map-area.d.ts.map