import type { PaintOverrides } from '../paintExpressions';
import type { FeatureRendererLayer, FocusItemDraft } from '../RendererHandles';
/**
 * Spy implementation of `FeatureRendererLayer`. Records every
 * `setData` / `setStyle` / `setFocusItems` / `setAttribution` call
 * so aggregator tests can assert the exact push sequence + payload.
 */
export declare class FakeFeatureRendererLayer implements FeatureRendererLayer {
    readonly id: string;
    readonly kind: "feature-collection";
    readonly topStackingId: string;
    readonly visibleLog: boolean[];
    readonly opacityLog: number[];
    readonly moveAboveLog: Array<unknown>;
    removeCount: number;
    readonly dataLog: GeoJSON.FeatureCollection[];
    readonly styleLog: PaintOverrides[];
    readonly focusItemsLog: Array<readonly FocusItemDraft[]>;
    readonly attributionLog: Array<string | undefined>;
    constructor(id: string);
    setVisible(v: boolean): void;
    setOpacity(o: number): void;
    moveAbove(below?: unknown): void;
    remove(): void;
    setData(fc: GeoJSON.FeatureCollection): void;
    setStyle(o: PaintOverrides): void;
    setFocusItems(items: readonly FocusItemDraft[]): void;
    setAttribution(a: string | undefined): void;
}
//# sourceMappingURL=FakeFeatureRendererLayer.d.ts.map