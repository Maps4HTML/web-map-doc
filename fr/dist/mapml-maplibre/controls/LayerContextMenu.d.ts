import type { MapmlViewer } from '../elements/mapml-viewer';
import type { Locale } from '../i18n/locale';
/**
 * Right-click menu for the {@link LayerControl} fieldsets.
 *
 * Owns two menu panels mounted as siblings of the main {@link ContextMenu}
 * in the viewer's shadow root:
 *
 *   - `.mapml-contextmenu.mapml-layer-menu` shown when the user
 *     right-clicks anywhere on a `fieldset.mapml-layer-item`. Items:
 *     Zoom To Layer (`Z`) and Copy Layer (`L`).
 *   - `.mapml-contextmenu.mapml-extent-menu` shown when the user
 *     right-clicks anywhere on a `fieldset.mapml-layer-extent` (the
 *     extent fieldset is nested inside the layer fieldset, so
 *     `closest()` finds the extent first \u2014 matching MapML.js).
 *
 * Class names + ordering mirror MapML.js's `src/mapml/handlers/ContextMenu.js`
 * so existing layer-context-menu CSS and Playwright selectors keep working.
 *
 * Keyboard semantics (menu open):
 *   - `Z`   activate Zoom To
 *   - `L`   activate Copy
 *   - `Enter` / `Space`  activate focused item
 *   - `Escape`  close
 *   - `ArrowUp` / `ArrowDown` / `Home` / `End`  navigation
 *
 * The menu re-uses the `.mapml-contextmenu` CSS shipped by
 * [`contextMenuCss`](./contextMenu.css.ts).
 */
export declare class LayerContextMenu {
    #private;
    constructor(viewer: MapmlViewer, mountInto: ShadowRoot, locale: Locale);
    destroy(): void;
    /** Close whichever menu is currently open. */
    close(): void;
}
//# sourceMappingURL=LayerContextMenu.d.ts.map