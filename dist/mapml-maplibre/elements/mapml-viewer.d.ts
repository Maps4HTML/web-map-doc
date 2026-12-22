import * as maplibregl from 'maplibre-gl';
import { type MapmlExtent, type PcrsBounds } from '../core/crs';
import { type GeoJsonInput, type Geojson2MapmlOptions } from '../core/geojson2mapml';
import { type MapmlProjection } from '../core/projection';
import { type MapmlView } from '../core/view';
import { MapLibreRenderer } from '../renderer/MapLibreRenderer';
import { LayerControl } from '../controls/LayerControl';
import { ReloadButton } from '../controls/ReloadButton';
import { ViewControl } from '../controls/ViewControl';
import { StaticControl } from '../controls/StaticControl';
import { CompassControl } from '../controls/CompassControl';
import { FeatureIndexControl } from '../controls/FeatureIndexControl';
import { ContextMenu } from '../controls/ContextMenu';
import { LayerContextMenu } from '../controls/LayerContextMenu';
import { DebugOverlay } from '../controls/DebugOverlay';
import { MapmlSearchControl } from '../controls/MapmlSearchControl';
import { ControlsTokenList } from '../core/controlsList';
import { MapmlAttributionControl } from '../controls/MapmlAttributionControl';
import { MapmlGeolocateControl } from '../controls/MapmlGeolocateControl';
import { MapmlScaleControl } from '../controls/MapmlScaleControl';
import { FeatureIndexOverlay } from '../renderer/FeatureIndexOverlay';
import { type Locale } from '../i18n/locale';
import type { MapLayer } from './map-layer';
import type { MapExtent } from './map-extent';
import type { MapLink } from './map-link';
import type { MapCaption } from './map-caption';
/**
 * `<mapml-viewer>` — top-level MapML map element.
 *
 * Wires the element shell to a {@link MapLibreRenderer} and, when the
 * `controls` attribute is set, installs the MapML.js-style control suite:
 *
 *   top-left:    Zoom (`maplibregl.NavigationControl`), Reload, Fullscreen
 *   top-right:   LayerControl
 *   bottom-left: Scale
 *   bottom-right: Attribution (compact) — geolocate stacks above it when
 *                 opted in via `controlslist="geolocation"`
 *
 * The attribution control is **sacred**: it's installed on connect
 * regardless of the `controls` attribute or `controlslist` tokens, and
 * always carries the Maps for HTML Community Group prefix. Every other
 * control can be hidden or opted into via the `controlslist` attribute
 * (subtractive tokens `noreload`, `nofullscreen`, `nozoom`, `nolayer`,
 * `noscale`; additive tokens `geolocation`, `search`), exposed as a live
 * {@link ControlsTokenList} on {@link MapmlViewer.controlsList}.
 *
 * `<map-layer>` children register themselves with this viewer so the
 * LayerControl can list them; changes are broadcast via the
 * `mapml:layerschanged` event.
 *
 * The viewer also maintains a bounded "history ring" of past views (one
 * entry per `moveend`, capped at {@link MapmlViewer.HISTORY_LIMIT}). The
 * ring drives the {@link ReloadButton}: it's enabled whenever the ring
 * has more than one entry, and clicking it calls {@link MapmlViewer.reload}
 * to rewind to the initial entry. Structural changes to the ring are
 * broadcast via `mapml:historychanged`.
 *
 * ## Why a mixin
 *
 * MapML ships two viewer elements: the autonomous `<mapml-viewer>` and
 * the customized built-in `<map is="web-map">`. The latter must extend
 * `HTMLMapElement`, so it cannot extend {@link MapmlViewer} — MapML.js
 * solves this by duplicating its whole 1600-line `mapml-viewer.js` as
 * `web-map.js`. We instead put the implementation in this class-factory
 * mixin and let `web-map.ts` override only the handful of seams that
 * genuinely differ (see `_attachShadowRoot`, `_teardownRenderRoot`).
 *
 * The class body deliberately keeps its original two-space indentation
 * (the `class` keyword sits at column 0) so wrapping it in the factory
 * didn't re-indent ~2700 lines.
 */
/**
 * The controls `controls` and `controlslist` show and hide (MapML.js
 * `_hideControls` / `_showControls`); keys of {@link ControlsBag}. The
 * attribution is not among them: it is always shown.
 */
declare const TOGGLED_CONTROLS: readonly ["search", "fullscreen", "layerControl", "reload", "nav", "geolocate", "scale", "staticControl", "compass", "viewControl", "featureIndexControl"];
type ToggledControl = (typeof TOGGLED_CONTROLS)[number];
type ViewerBase = new (...args: any[]) => HTMLElement;
export declare const MapmlViewerMixin: <T extends ViewerBase>(Base: T) => {
    new (...args: any[]): {
        "__#private@#renderer": MapLibreRenderer;
        /**
         * The shadow root hosting the map chrome, and the div MapLibre draws
         * into. Both are built at connect time rather than in the constructor
         * because `<map is="web-map">` can't be a shadow host (and a
         * customized built-in's constructor may not add children) — see
         * {@link _attachShadowRoot}.
         */
        "__#private@#renderRoot": ShadowRoot | null;
        "__#private@#container": HTMLDivElement | null;
        "__#private@#connected": boolean;
        /** Holds the `width`/`height` attributes' `:host` rule; see {@link _applySize}. */
        "__#private@#sizeStyle": HTMLStyleElement | null;
        /**
         * Set once {@link #initialView} has applied the layers' zoom range; from
         * then on {@link registerLayer} / {@link unregisterLayer} re-apply it
         * (MapML.js only binds its `layeradd`/`layerremove` handler at that point).
         */
        "__#private@#zoomRangeFromLayers": boolean;
        /** {@link #initialView} for the current connection; see {@link whenReady}. */
        "__#private@#viewReady": Promise<void> | null;
        /**
         * While connect waits for the `projection` to be defined: the map's
         * readiness once it has been (see {@link connectedCallback}).
         */
        "__#private@#pendingConnect": Promise<void> | null;
        /** The projection the map is drawn in; trails `projection` during a switch. */
        "__#private@#drawnProjection": MapmlProjection;
        /** Live projection switches, run one after another. */
        "__#private@#projectionSwitch": Promise<void>;
        /** True while {@link #switchProjection} re-attaches the layers. */
        "__#private@#switchingProjection": boolean;
        "__#private@#layers": MapLayer[];
        "__#private@#controls": ControlsBag;
        /** Set once {@link #createControls} has run for the current map. */
        "__#private@#controlsCreated": boolean;
        /**
         * The attribution control. Not part of {@link ControlsBag} because it's
         * installed once on {@link connectedCallback} and only removed on
         * disconnect — the `controls` attribute and `controlslist` tokens have
         * no effect on it. See {@link #installAttribution}.
         */
        "__#private@#attribution": MapmlAttributionControl | null;
        /**
         * The map-level context menu. Sacred (same lifecycle as attribution):
         * installed once on {@link connectedCallback}, torn down on disconnect.
         * It must survive `controls=false` because it hosts the very item
         * ("Toggle Controls") and keyboard shortcut (`T`) that flip the
         * attribute back on — mirroring MapML.js's approach, where the map's
         * context menu lives on the map itself (`contextMenu: true` at
         * construction) rather than on the toggleable control bag.
         */
        "__#private@#contextMenu": ContextMenu | null;
        /**
         * Debug overlay (tile grid + coordinate panel + layer bounding
         * boxes). Lazily created the first time {@link toggleDebug} runs;
         * reachable only via the context menu's "Toggle Debug Mode" item.
         */
        "__#private@#debug": DebugOverlay | null;
        /**
         * Tokenised `controlslist` attribute. Created in {@link connectedCallback}
         * (needs `this` to be in the DOM before we can reflect back to the
         * attribute without hitting an infinite loop via `attributeChangedCallback`).
         */
        "__#private@#controlsList": ControlsTokenList | null;
        "__#private@#history": HistoryEntry[];
        "__#private@#historyIndex": number;
        /**
         * The resolved presentation / camera {@link MapmlView}. Set once on
         * connect (folding the `projection="GLOBE"` alias + warnings there,
         * so `moveend` capture doesn't re-warn) and updated by {@link setView}.
         */
        "__#private@#view": MapmlView;
        /**
         * Counter of upcoming `moveend` events to skip when recording history.
         * Set by {@link MapmlViewer.reload}/{@link MapmlViewer.back}/{@link MapmlViewer.forward}
         * so the resulting moveend doesn't push a duplicate history entry.
         */
        "__#private@#traversalCall": number;
        /** Microtask coalescing flag for {@link notifyLayersChanged}. */
        "__#private@#layersChangedScheduled": boolean;
        /**
         * Set of `<map-link rel="query">` descendants that have registered
         * themselves via {@link registerQueryLink}. Size is the *only*
         * thing consulted \u2014 the actual click-dispatch iteration walks the
         * DOM at click time (via `querySelectorAll`) to guarantee DOM
         * order across layers / extents / templates. The set is here
         * because we install and uninstall the single map-level click
         * listener lazily: no registered query links \u2192 no listener; adding
         * the first one installs it, removing the last one uninstalls it.
         */
        "__#private@#queryLinks": Set<MapLink>;
        /**
         * Bound `click` listener for the query-response coordinator. Stored
         * so {@link #uninstallQueryClickListener} can hand the same
         * function reference to `map.off` \u2014 MapLibre keys listeners by
         * identity.
         */
        "__#private@#queryClickListener": ((e: maplibregl.MapMouseEvent) => void) | undefined;
        /**
         * The `.mapml-crosshair` reticle DOM element. Mounted inside the
         * MapLibre map container (sibling of the canvas) once the renderer
         * is ready; visibility is toggled via the `hidden` attribute in
         * {@link #updateCrosshairVisibility}. Undefined until installed,
         * cleared to undefined on {@link disconnectedCallback}.
         *
         * The crosshair implements Q.28.* of BEHAVIOURS.md \u2014 the keyboard-
         * accessible centre-of-map indicator that lets a keyboard user
         * fire a query at the map centre via Space or Enter. Ports
         * MapML.js's `src/mapml/layers/Crosshair.js`.
         */
        "__#private@#crosshair": HTMLDivElement | undefined;
        /**
         * The map's focus ring, MapML.js's `.mapml-outline`: a sibling of the
         * {@link #crosshair}, shown while the canvas has focus and either
         * {@link #mapOutlined} or the canvas is `:focus-visible` with no
         * {@link #mapOutlineSuppressed}. MapML.js shows two rings that between
         * them make that rule: its `.mapml-outline` (`Crosshair.js`
         * `_addOrRemoveMapOutline`), after a key event on the map, and the
         * browser's `:focus-visible` outline on Leaflet's container, which
         * Leaflet hides after a mouse press on the map until a key is next
         * pressed (`DomUtil.preventOutline`).
         */
        "__#private@#mapOutline": HTMLDivElement | undefined;
        /** The last key event on the canvas wasn't Shift+Tab leaving it. */
        "__#private@#mapOutlined": boolean;
        /** A mouse press on the canvas, until a key is next pressed. */
        "__#private@#mapOutlineSuppressed": boolean;
        /**
         * `true` while the map canvas is in a keyboard-navigation focus
         * state — flipped on `focus` (Tab-in, or programmatic `.focus()`
         * from a keyboard-driven flow such as popup Escape or the popup's
         * zoom-to-here link) and on `keydown` events on the canvas.
         * Mouse users don't see the crosshair since they can just click
         * where they want; the flag is cleared on `mousedown` on the
         * canvas and on `blur`. The `focus`-event path is distinguished
         * from mouse-click focus via {@link #recentPointerDown}, which
         * suppresses the focus handler when a `mousedown` has just fired
         * on the same canvas (browsers dispatch `mousedown` before
         * `focus`). This makes the crosshair appear immediately when a
         * keyboard user Tabs into the map, rather than waiting for the
         * first arrow-key press.
         */
        "__#private@#mapKeyboardFocused": boolean;
        /**
         * Set for one microtask by {@link #onCanvasMouseDown}. Consulted
         * by {@link #onCanvasFocus} to suppress the "focus reveals the
         * crosshair" flip when the focus was triggered by a mouse click
         * (the browser fires `mousedown` then `focus` for a click on a
         * tabbable element). Cleared on a `setTimeout(0)` tick so that
         * subsequent programmatic `.focus()` calls (e.g. popup close
         * restoring focus to the canvas) are treated as keyboard-driven.
         */
        "__#private@#recentPointerDown": boolean;
        /**
         * Attribute-mutation observer for the `checked` / `disabled` /
         * `hidden` attributes anywhere in the viewer subtree. These
         * attributes on `<map-layer>` / `<map-extent>` / `<map-link>`
         * flip whether a query link is "actively queryable" \u2014 which
         * gates crosshair visibility. Distinct from `mapml:layerschanged`
         * because the checked-attribute flow deliberately skips that
         * event (to avoid LayerControl rebuild loops); the observer is
         * a targeted subscription for the crosshair specifically.
         */
        "__#private@#queryableAttrObserver": MutationObserver | null;
        /**
         * Watches this element's subtree for `<map-caption>` additions,
         * removals, and text edits, and mirrors the first caption's
         * `textContent` onto our `aria-label`. Installed once in
         * {@link connectedCallback}, torn down in {@link disconnectedCallback}.
         * See {@link #syncCaptionAriaLabel}.
         */
        "__#private@#captionObserver": MutationObserver | null;
        /**
         * The `<map-caption>` element whose `textContent` we're currently
         * mirroring into `aria-label`. `null` when we don't own the
         * attribute (either no caption exists, or the author set aria-label
         * themselves).
         *
         * We track the element identity — not just the text — because
         * MapML.js's behaviour is to abandon aria-label when the originally
         * adopted caption is removed, even if a sibling caption remains.
         */
        "__#private@#trackedCaption": MapCaption | null;
        /**
         * The last `aria-label` value we wrote. Used to detect author
         * overrides: if `getAttribute('aria-label')` differs from this,
         * the author has taken over and we release management.
         */
        "__#private@#lastWrittenAriaLabel": string | null;
        /**
         * Snapshot of the viewer's `outerHTML` at the moment
         * {@link connectedCallback} first runs. Consumed by
         * {@link MapmlViewer.viewSource}, which opens a new tab containing
         * this text (pretty-printed for readability).
         *
         * Captured once (`null` beforehand) so subsequent runtime mutations
         * of the light DOM — pastes, `<map-layer>` additions, drag-and-drop —
         * don't drift the "source" view away from the author's original
         * markup. Matches MapML.js's `this._source = this.outerHTML`
         * assignment in `src/mapml-viewer.js#connectedCallback`.
         */
        "__#private@#source": string | null;
        /**
         * Bound `drop` / `dragover` handlers installed on the host in
         * {@link connectedCallback} and removed in {@link disconnectedCallback}.
         * Both are stored so `removeEventListener` sees the exact same
         * function reference we added. See {@link #installDragDropHandlers}
         * for the behavioural contract.
         */
        "__#private@#boundDropHandler": ((event: DragEvent) => void) | null;
        "__#private@#boundDragoverHandler": ((event: DragEvent) => void) | null;
        /** Ctrl+V on the host: see {@link #installPasteKeyHandler}. */
        "__#private@#boundPasteKeydownHandler": ((event: KeyboardEvent) => void) | null;
        /** `fullscreenchange` on the document: see {@link #staticForFullscreen}. */
        "__#private@#boundFullscreenChange": (() => void) | null;
        /** Whether the map was static when it entered fullscreen; unset outside it. */
        "__#private@#staticBeforeFullscreen": boolean | undefined;
        /**
         * Live-region `<output>` used by the `announceMovement` feature to
         * spell out movement / zoom / bounds events for screen-reader users.
         *
         * Null unless `M.options.announceMovement === true` at
         * {@link connectedCallback} time. When enabled, appended to the
         * viewer's shadow root as the *first* `<output>` element so that
         * `shadowRoot.querySelector('output')` returns this one (matching
         * MapML.js's fixture-side selector). Text updates funnel through
         * {@link #maybeAnnounceMovement}, invoked from {@link #onMoveEnd}
         * after each real moveend + also on the clamped-to-min-zoom no-op
         * case so users hear "At minimum zoom level, zoom out disabled".
         */
        "__#private@#announceMovementOutput": HTMLOutputElement | null;
        /**
         * Feature-index a11y overlay (reticle + numbered results). Mounted once
         * the map exists ({@link #mountFeatureIndexOverlay}); `null` before that
         * and after {@link disconnectedCallback}.
         */
        "__#private@#featureIndexOverlay": FeatureIndexOverlay | null;
        /**
         * Live source of truth for the feature-index overlay, ignoring the
         * {@link M.options.featureIndexOverlayOption} preference. Seeded from the
         * initial `featureindex` attribute at connect; the {@link featureIndex}
         * getter folds the tri-state preference over this to produce the
         * *effective* state.
         */
        "__#private@#featureIndex": boolean;
        /**
         * Whether {@link featureIndex} property changes mirror back to the
         * `featureindex` attribute. True only when the attribute was present at
         * connect or has since been written by the author, so control-driven
         * toggles don't churn the attribute (mirrors the input `value` vs
         * `defaultValue` pattern).
         */
        "__#private@#reflectFeatureIndexAttr": boolean;
        /** Re-entrancy guard while the setter mirrors to the attribute. */
        "__#private@#reflectingFeatureIndex": boolean;
        /**
         * Attach (or reuse) the shadow root that hosts the map chrome.
         *
         * Overridden by `<map is="web-map">`, which can't host a shadow root
         * itself and puts one on a child div instead.
         */
        _attachShadowRoot(): ShadowRoot;
        /**
         * Build the shadow chrome: the joined stylesheet plus the div the
         * renderer draws into. Idempotent — a disconnect/reconnect cycle
         * reuses the existing root unless {@link _teardownRenderRoot} threw
         * it away.
         *
         * The `:host` rule serves both viewers: it gives the shadow host a
         * block box, which is what establishes the containing block for the
         * absolutely positioned `.container`. (`<map is="web-map">`'s host is
         * an inner div stretched to fill the `<map>`, which gets its default
         * size from `WEB_MAP_DEFAULT_CSS` in `web-map.ts`.)
         *
         * `:host(mapml-viewer)` is MapML.js's default object size for the
         * autonomous element (`src/mapml-viewer.js` `mapDefaultCSS`): 300x150,
         * like `<canvas>`/`<iframe>`. Without it a viewer with no `width`/
         * `height` and no sized ancestor is 0px tall and shows nothing.
         * `contain: layout size` makes that default mandatory: it decouples the
         * element's size from its contents. The `width`/`height` attributes
         * (see {@link _applySize}) and author CSS on the element both override
         * it; author CSS wins over the attributes.
         */
        _initShadowRoot(): void;
        /**
         * Discard the shadow root + container so the next connect rebuilds
         * them. Only `<map is="web-map">` needs this (it removes the child
         * div that hosts the shadow root on disconnect).
         */
        _teardownRenderRoot(): void;
        /**
         * The root the map chrome lives in: this element's own shadow root
         * for `<mapml-viewer>`, the inner div's for `<map is="web-map">`.
         * Consumers must read this rather than `.shadowRoot`, which is null
         * on a customized built-in `<map>`.
         */
        get renderRoot(): ShadowRoot | null;
        /**
         * As MapML.js, a viewer whose `projection` names no projection yet
         * waits for one to be defined (`defineCustomProjection`, typically by a
         * script that runs after the viewer has been parsed) before it builds
         * the map; {@link whenReady} waits with it. If none is within
         * MapML.js's 5 seconds, it warns and draws OSMTILE.
         */
        connectedCallback(): void;
        "__#private@#connect"(): void;
        disconnectedCallback(): void;
        attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void;
        get renderer(): MapLibreRenderer;
        /** True while the map-level context menu is showing. */
        get contextMenuOpen(): boolean;
        /**
         * Toggle the debug overlay on / off. Mirrors MapML.js's
         * `mapEl.toggleDebug()`; wired to the context menu's "Toggle Debug
         * Mode" item (and its `D` shortcut).
         */
        toggleDebug(): void;
        /**
         * Boolean reflection of the `controls` attribute. Assigning a truthy
         * value adds the attribute (which shows the controls via
         * {@link attributeChangedCallback}); assigning a falsy value removes
         * it (hiding them). Mirrors MapML.js's
         * `get controls() / set controls(value)` in `src/mapml-viewer.js`.
         *
         * This is the property surface the context menu's "Toggle Controls"
         * item and the `T` keyboard shortcut flip — all UI state changes
         * flow through the attribute observer, so there is exactly one code
         * path controlling visibility.
         */
        get controls(): boolean;
        set controls(value: boolean);
        /**
         * Boolean reflection of the `static` attribute. When present, disables
         * all user-driven map interaction (drag pan, scroll/touch/double-click
         * zoom, box zoom, keyboard, drag rotate) and disables the zoom-control
         * buttons. Ports MapML.js's `get static() / set static(value)` in
         * `src/mapml-viewer.js`.
         */
        get static(): boolean;
        set static(value: boolean);
        /**
         * Effective feature-index overlay state: the live {@link #featureIndex}
         * property with the tri-state {@link M.options.featureIndexOverlayOption}
         * user / UA preference folded over it. A `'on'` / `'off'` preference wins
         * over author markup and the megaphone control (like
         * `prefers-reduced-motion`); `undefined` defers to the property.
         *
         * Unlike {@link static}, this is NOT a plain attribute reflection: the
         * `featureindex` attribute is only the author's *initial* declaration,
         * and the property is the source of truth. Assigning drives the overlay
         * and, when the attribute was present at connect (or written since),
         * mirrors back to it.
         */
        get featureIndex(): boolean;
        set featureIndex(value: boolean);
        /**
         * Apply a new raw feature-index property value. `fromAttribute` is true
         * when driven by {@link attributeChangedCallback}, in which case we must
         * NOT mirror back to the attribute (it's already the write we're
         * reacting to). Otherwise mirror only when {@link #reflectFeatureIndexAttr}.
         */
        "__#private@#setFeatureIndex"(next: boolean, fromAttribute: boolean): void;
        /**
         * Enable / disable the overlay to match the current *effective* state
         * (preference folded in) and broadcast `mapml:featureindexchanged` so the
         * megaphone control and any author listeners re-render.
         */
        "__#private@#applyFeatureIndex"(): void;
        /**
         * Create the {@link FeatureIndexOverlay} once the map is ready and apply
         * the current effective state. The inbound-feature data source is the
         * renderer's {@link FeatureFocusIndex} (via
         * {@link MapLibreRenderer.featureIndexHost}), which already tracks the
         * in-viewport, in-zoom feature set nearest-to-centre first.
         */
        "__#private@#mountFeatureIndexOverlay"(): void;
        /**
         * Tokenised representation of the `controlslist` attribute. Read/write:
         * assigning a string is equivalent to `setAttribute('controlslist', v)`;
         * use the DOMTokenList methods (`add`, `remove`, `toggle`, `replace`,
         * `contains`, `supports`) for finer-grained mutation.
         *
         * Returns `null` before `connectedCallback` has run.
         */
        get controlsList(): ControlsTokenList | null;
        set controlsList(value: string);
        /**
         * Resolves once the underlying MapLibre map has finished loading and
         * the initial view is applied — so a camera change made after it
         * (e.g. `zoomTo`) isn't overwritten by the authored `lat` / `lon` /
         * `zoom`, as MapML.js's synchronously-built map can't be either.
         */
        whenReady(): Promise<void>;
        /**
         * Resolves once every `<map-layer>` has settled (fulfilled or
         * rejected) and the map is ready (see {@link whenReady}). Ports
         * MapML.js's `whenLayersReady()`.
         */
        whenLayersReady(): Promise<PromiseSettledResult<void>[]>;
        /**
         * Limit the map's zoom range to its layers' combined range
         * (`extent.zoom`). Ports the body of MapML.js's `setMapMinAndMaxZoom`
         * (`src/mapml-viewer.js`), which runs once the layers are ready and
         * again on every `<map-layer>` add/remove. The renderer moves the
         * camera into the new range, as Leaflet's setters do.
         */
        "__#private@#setMapMinAndMaxZoom"(): void;
        /** {@link #setMapMinAndMaxZoom} once the layers are ready. */
        "__#private@#updateZoomRangeFromLayers"(): void;
        /**
         * Active locale for UI strings (context menu, control labels).
         *
         * Resolution mirrors MapML.js's `_setLocale`
         * (`src/mapml-viewer.js`): match the viewer against the CSS
         * `:lang()` selector for every bundled tag (`en`/`fr`/`ja`/`sv`/
         * `uk`), which automatically respects the `lang` attribute inherited
         * from `<html lang="…">` all the way down. Anything that doesn't
         * match a bundled tag (including `lang="browser-language"`) falls
         * through to `M.options.locale` — the browser-picked default or an
         * `<map-options>`-injected bundle.
         *
         * The getter re-reads on every access, so authors can swap
         * `M.options.locale` at runtime — though controls already mounted
         * won't relabel (matches MapML.js, which reads locale once per
         * install).
         */
        get locale(): Locale;
        /**
         * Reflected projection — value is one of {@link MapmlProjection}. As
         * MapML.js, setting it waits for the projection to be defined, then
         * sets the attribute; if none is, it reports `Undefined projection: …`
         * and leaves the viewer as it was.
         */
        get projection(): MapmlProjection;
        set projection(value: string);
        /**
         * Presentation / camera mode: `map` (default), `globe`, or `perspective`.
         * The getter resolves the effective view, folding the deprecated
         * `projection="GLOBE"` alias into `globe` and unknown values into `map`.
         *
         * Unlike the continuous {@link lat} / {@link lon} / {@link zoom} state
         * (reflected back on every `moveend`, so author writes are ignored),
         * `view` is a live mode selector like {@link projection}: assigning
         * `viewer.view = 'globe'` or `setAttribute('view', 'globe')` switches the
         * regime at runtime ({@link attributeChangedCallback}), seeding the target
         * view's default pitch. Use {@link setView} to change the view *and* the
         * camera (lat/lon/zoom/bearing/pitch) in a single call.
         */
        get view(): MapmlView;
        set view(value: string);
        /**
         * Camera rotation, in degrees. State reflection like {@link lat}: written
         * back on every `moveend` in tilt-capable views. Author writes after
         * connect are ignored — use {@link setView}.
         */
        get bearing(): number;
        set bearing(value: number | string);
        /** Camera tilt, in degrees. See {@link bearing}. */
        get pitch(): number;
        set pitch(value: number | string);
        /**
         * The element's computed width, in CSS pixels, as in MapML.js: author
         * CSS beats the `width` attribute, like `<img>`'s, so this can differ
         * from the attribute. The setter writes the attribute.
         */
        get width(): number;
        set width(value: number);
        /** The element's computed height, in CSS pixels; see {@link width}. */
        get height(): number;
        set height(value: number);
        /**
         * Latitude of the current map centre, in degrees. Getter returns the
         * numeric value of the `lat` attribute (0 when absent) — matching
         * MapML.js's `get lat()`.
         *
         * Setter mirrors MapML.js: assigning a falsy value is ignored;
         * assigning any truthy value writes it verbatim via `setAttribute`.
         * The moveend reflection ({@link #updateViewAttrs}) also goes through
         * this setter so all attribute writes share one code path.
         */
        get lat(): number;
        set lat(value: number | string);
        /** Longitude of the current map centre, in degrees. See {@link lat}. */
        get lon(): number;
        set lon(value: number | string);
        /**
         * Current map zoom level. Getter returns the numeric value of the
         * `zoom` attribute (0 when absent).
         *
         * Setter mirrors MapML.js exactly: values that don't `parseInt` to a
         * non-negative integer in `[0, 25]` are silently dropped. That means
         * fractional zooms (which MapLibre supports natively) are truncated
         * to their integer part when reflected — a deliberate choice, since
         * the MapML `zoom` axis is integer-only.
         */
        get zoom(): number;
        set zoom(value: number | string);
        /** Pan + zoom to the given geographic location and zoom level. */
        zoomTo(lat: number, lon: number, zoom: number): void;
        /**
         * Pan + zoom, also setting the camera `bearing` / `pitch`. Angles are
         * only honoured in tilt-capable views (`globe` / `perspective`); in
         * `map` view the renderer keeps the camera flat.
         */
        zoomTo(lat: number, lon: number, zoom: number, bearing: number, pitch: number): void;
        /**
         * Fit the map to a longitude/latitude box. Ports MapML.js's
         * `zoomToExtent`, i.e. Leaflet's `fitBounds`: the deepest whole zoom
         * level, within the map's zoom range, at which the box's projected
         * north-west to south-east corners fit in the map, centred on the
         * middle of its projected south-west and north-east corners.
         */
        zoomToExtent(west: number, south: number, east: number, north: number): void;
        /**
         * Programmatically drive the view + camera in one call. The `view`
         * selector is also settable on its own (live) via `viewer.view = …` /
         * `setAttribute('view', …)`; `bearing` / `pitch` remain write-once
         * attributes ({@link attributeChangedCallback} ignores author writes),
         * so this is the way to set those after connect.
         *
         * - `view` switches the presentation regime (`map` / `globe` /
         *   `perspective`) — its own projection + tilt locks are applied via
         *   {@link MapRenderer.applyViewMode}. Omit to keep the current view.
         * - `lat` / `lon` / `zoom` / `bearing` / `pitch` are each optional and
         *   default to the map's current value, so callers can nudge one axis
         *   without disturbing the rest.
         *
         * When switching *into* a tilt-capable view without an explicit
         * `pitch`, the view's default pitch (e.g. 60° for `perspective`) is
         * applied so the mode is visibly distinct. The resulting `moveend`
         * records a history entry carrying the new view + camera, so
         * back / forward / reload round-trip across views.
         */
        setView(options: {
            view?: MapmlView;
            lat?: number;
            lon?: number;
            zoom?: number;
            bearing?: number;
            pitch?: number;
        }): void;
        /**
         * One-shot geolocation. Ports MapML.js's `mapEl.locate(options)` in
         * `src/mapml-viewer.js`, which delegates to Leaflet's `map.locate`.
         *
         * MapLibre GL JS has no `map.locate` equivalent, so we call the
         * browser's `navigator.geolocation.getCurrentPosition` directly and
         * translate the result into the same DOM events MapML.js emits:
         *
         *   - `maplocationfound` — `detail: { latlng: { lat, lng }, accuracy }`
         *   - `locationerror`    — `detail: { error }`
         *
         * Options mirror the subset of Leaflet's locate-options MapML.js
         * honours:
         *   - `setView` (default `true`) — recentre the map on the fix.
         *   - `zoomTo` — MapML.js's alias for `setView`; wins when both are
         *     given (upstream deletes `setView` and rewrites it from `zoomTo`).
         *   - `maxZoom` (default `16`) — zoom level applied when recentring.
         *   - `enableHighAccuracy` / `timeout` / `maximumAge` — forwarded to
         *     `getCurrentPosition`.
         *
         * As MapML.js does, an active geolocate control is stopped first, so
         * the button goes back to "tracking off" and its watch stops following
         * the user.
         */
        locate(options?: {
            setView?: boolean;
            zoomTo?: boolean;
            maxZoom?: number;
            enableHighAccuracy?: boolean;
            timeout?: number;
            maximumAge?: number;
        }): void;
        /**
         * Open a new window / tab containing the viewer's captured markup
         * for the "View Source" affordance.
         *
         * The source is the snapshot taken by {@link connectedCallback} — so
         * pastes and other runtime mutations don't drift what the user
         * sees away from the original document.
         *
         * MapML.js's `viewSource()` blobs `outerHTML` verbatim (a single
         * long line). MapML-MapLibre pretty-prints it via
         * {@link prettyPrintMapml} so the tab shows a readable, indented
         * tree — the user still sees the same MapML, just formatted.
         *
         * Uses a `blob:` URL + `window.open` so the new tab has an isolated
         * origin (nothing on the source page can script into it). Called
         * from the map-level context menu's "View Source" item and its
         * `V` shortcut.
         */
        viewSource(): void;
        /**
         * Build a `<map-layer>` from GeoJSON and append it to this viewer.
         *
         * Mirrors MapML.js's `mapEl.geojson2mapml` (`src/mapml-viewer.js`).
         * Delegates the actual construction to the renderer-agnostic
         * {@link geojsonToMapmlLayer} helper; the wrapper only supplies the
         * viewer's projection as the default (when the caller didn't
         * override it via `options.projection`) and appends the result.
         * Its default label and property-table headings are in
         * `M.options.locale`, not this viewer's `locale`, as in MapML.js
         * (`Util.geojson2mapml`).
         *
         * @returns The appended `<map-layer>` element, so callers can chain
         *   further mutations (e.g. tweak the label, register listeners).
         */
        geojson2mapml(json: GeoJsonInput | string, options?: Geojson2MapmlOptions): HTMLElement;
        /**
         * MapML-flavoured `matchMedia`. Returns a live `MediaQueryList`-shaped
         * matcher augmented with map-specific features (`map-projection`,
         * `map-zoom`, `map-*-easting` / `map-*-northing`) plus `prefers-lang` (deprecated)
         * / `prefers-color-scheme` / `prefers-map-content`. See
         * [src/elements/matchMedia.ts](./matchMedia.ts) for the full feature
         * list and change-detection cadence. Mirrors MapML.js's
         * `HTMLMapmlViewerElement.prototype.matchMedia`.
         */
        matchMedia(query: string): MediaQueryList;
        /**
         * Define a custom projection (a TCRS) from a JSON template and return
         * its name, for `projection`, `<map-meta name="projection">` and
         * `<map-extent units>`. Ports MapML.js's `defineCustomProjection`; the
         * definition is global, as MapML.js's `M[name]`, so every viewer on the
         * page can use it. See {@link defineCustomTiledCrs}.
         */
        defineCustomProjection(jsonTemplate: string): string;
        /**
         * Resolves once `projection` names a defined projection (built in, or
         * defined with {@link defineCustomProjection}); rejects after 5 seconds.
         * Ports MapML.js's `whenProjectionDefined`, polling included.
         */
        whenProjectionDefined(projection: string): Promise<void>;
        "__#private@#applySizeAttribute"(name: "width" | "height"): void;
        /**
         * Apply a `width`/`height` attribute's size (`null`: the attribute was
         * removed). As in MapML.js `_changeWidth`, `<mapml-viewer>` writes it to
         * a `:host` rule of its own, which author CSS on the element overrides,
         * as it overrides an `<img>`'s attributes. Overridden by
         * `<map is="web-map">`, which, like MapML.js's, uses the inline style.
         */
        _applySize(name: "width" | "height", px: number | null): void;
        /**
         * Warn about a `projection` that names no MapML CRS; the viewer falls
         * back to `OSMTILE` (MapML.js `M.FALLBACK_PROJECTION`). MapML.js throws
         * `Undefined projection: …` from its `whenProjectionDefined` rejection.
         */
        "__#private@#warnIfBadProjection"(value: string): void;
        /**
         * Redraw the map in the CRS `projection` now names. Ports the
         * `projection` case of MapML.js's `attributeChangedCallback`
         * (`src/mapml-viewer.js`): keep the location and the scale (the zoom
         * nearest it, {@link nearestScaleZoom}), switch the map's CRS,
         * re-attach every `<map-layer>` so it rebuilds in the new CRS, wait
         * for them, re-apply the layers' zoom range and the view,
         * start the history over, rebuild the debug overlay, and only then
         * dispatch `map-projectionchange` — on a timer, so each extent's
         * `disabled` has settled by the time listeners read it. A value that
         * names no CRS (drawn as OSMTILE) or the projection already drawn
         * changes nothing and dispatches nothing, as in MapML.js.
         */
        "__#private@#switchProjection"(): Promise<void>;
        /**
         * `view` if the viewer's projection can draw it, else `map`. MapLibre's
         * globe draws Web Mercator tiles on a sphere; a projection registered
         * with `addProjection` (WGS84, CBMTILE, APSTILE) is flat only.
         */
        "__#private@#availableView"(view: MapmlView): MapmlView;
        /**
         * Resolve the effective {@link MapmlView} from the `view` attribute,
         * with two fallbacks:
         *   - An unknown `view` value warns and resolves to `map`.
         *   - When `view` is absent but the deprecated `projection="GLOBE"`
         *     alias is present, resolve to `globe` (with a soft note).
         */
        "__#private@#resolveInitialView"(): MapmlView;
        /** Registered `<map-layer>` children, in document order. */
        get layers(): readonly MapLayer[];
        /**
         * The multi-CRS extent envelope for the *currently visible* map
         * view, in the shape MapML.js exposes on `<mapml-viewer>.extent`.
         * See {@link MapmlExtent} in `src/core/crs.ts` for the field layout.
         *
         *   - `topLeft` / `bottomRight` are derived from MapLibre's
         *     `map.getBounds()` (GCRS lon/lat corners), projected to PCRS,
         *     then handed to {@link formatPcrsExtent} to fill in the
         *     per-zoom `tcrs` / `tilematrix` arrays.
         *   - `zoom.minZoom` / `zoom.maxZoom` aggregate across every
         *     registered `<map-layer>.extent.zoom`, or are the projection's
         *     whole range when no layer gives one.
         *
         * Returns `null` until the underlying MapLibre map is instantiated.
         */
        get extent(): MapmlExtent | null;
        registerLayer(layer: MapLayer): void;
        unregisterLayer(layer: MapLayer): void;
        /**
         * Schedule a `mapml:layerschanged` dispatch on the next microtask.
         * Multiple calls in the same synchronous block (e.g. during HTML-parser
         * insertion of a `<map-layer>` subtree, where the parent's connect fires
         * before the children have finished upgrading) coalesce into a single
         * event so consumers always observe the fully-settled DOM.
         */
        notifyLayersChanged(): void;
        /**
         * Register a `<map-link rel="query">` with the viewer's query-click
         * coordinator. Called from {@link MapLink}'s `#applyQuery` in place
         * of the previous per-link `map.on('click', ...)`.
         *
         * The coordinator maintains a single map-level `click` listener
         * that, on each click, walks the registered query links of the top
         * queryable layer in DOM order, filters by {@link MapLink.isVisible},
         * fires every matching link's fetch in parallel, and opens a *single* popup
         * with the concatenated features. This aggregation is the
         * behaviour authors expect when multiple queryable extents cover
         * the same click point \u2014 matches MapML.js's
         * `QueryHandler._query` which does the same across all templates
         * in the top queryable layer.
         *
         * Registration is idempotent; teardown flows through
         * {@link unregisterQueryLink}. The map click listener installs
         * lazily on the first registration and uninstalls on the last
         * un-registration so viewers with no query links don't pay the
         * cost of a global click listener.
         *
         * @internal Not part of the public custom-element API surface;
         * called by MapLink only.
         */
        registerQueryLink(link: MapLink): void;
        /**
         * Unregister a `<map-link rel="query">` from the coordinator.
         * Uninstalls the map click listener when the last link
         * unregisters. Called from {@link MapLink}'s `#teardown`.
         *
         * @internal Not part of the public custom-element API surface.
         */
        unregisterQueryLink(link: MapLink): void;
        /**
         * Push the licenses of the checked layers, in DOM order, into the
         * attribution control's standalone attributions. As in MapML.js
         * (`MapLayer.getAttribution`), a checked layer's license shows whatever
         * it draws: a query-only or inline-feature layer registers no MapLibre
         * source whose `attribution` would carry it. No-op until the control is
         * installed ({@link #installAttribution} re-syncs).
         *
         * @internal Called by {@link MapLayer} when its `checked` changes.
         */
        syncLayerAttributions(): void;
        "__#private@#installQueryClickListener"(): void;
        "__#private@#uninstallQueryClickListener"(): void;
        /**
         * Dispatch a map-canvas click across the registered query links of
         * the top queryable layer and open a single aggregated popup with
         * the merged results.
         *
         * Iteration walks that layer's `<map-link rel="query">`
         * descendants in document order (rather than the register-time
         * `#queryLinks` set, which doesn't preserve DOM order after
         * append/remove churn). Only registered links whose
         * {@link MapLink.queriesAt} holds for the click participate.
         * Failed fetches or empty
         * responses contribute zero features but don't abort the group;
         * `Promise.allSettled` matches MapML.js's `_query` semantics.
         *
         * The popup opens once with `features = [...link1, ...link2, ...]`
         * so the nav bar's `<` / `>` cycle through them all as `1/N`
         * where N is the sum across links.
         */
        "__#private@#handleQueryClick"(e: maplibregl.MapMouseEvent): Promise<void>;
        /**
         * Mount the `.mapml-crosshair` reticle inside the MapLibre map
         * container (sibling of the canvas) once the renderer is ready.
         * Wires the keyboard-focus tracker and layers-changed observer
         * that together drive {@link #updateCrosshairVisibility}.
         *
         * Called from {@link connectedCallback}; idempotent \u2014 subsequent
         * calls short-circuit when the reticle already exists.
         */
        "__#private@#installCrosshair"(): void;
        /**
         * Uninstall the crosshair reticle and its event listeners. Called
         * from {@link disconnectedCallback}.
         */
        "__#private@#uninstallCrosshair"(): void;
        /**
         * `focus` handler on the canvas. Reveals the crosshair as soon as
         * the map takes keyboard focus, so a Tab-in — or a programmatic
         * focus restore following a keyboard-driven popup dismissal or a
         * zoom-to-here link activation — immediately shows the reticle.
         * Suppressed when a `mousedown` on the same canvas just fired
         * (browsers dispatch `mousedown` before `focus` for a click on a
         * tabbable element, so mouse-triggered focus is filtered here).
         */
        "__#private@#onCanvasFocus": () => void;
        "__#private@#onCanvasKeyDown": (e: KeyboardEvent) => void;
        "__#private@#onCanvasKeyUp": () => void;
        "__#private@#onWindowKeyDown": () => void;
        "__#private@#onCanvasMouseDown": () => void;
        "__#private@#onCanvasBlur": () => void;
        /**
         * Toggle the reticle's `hidden` attribute based on the current
         * (keyboard-focus AND at-least-one-actively-queryable-link) state.
         *
         * The "queryable" check mirrors MapML.js's `layer.queryable()`:
         * a link contributes iff it's registered with the coordinator
         * (i.e. was ever successfully `#applyQuery`-ed), passes
         * {@link MapLink.isVisible} (has a tref, not disabled, its zoom /
         * bounds cover the current view), AND its owning `<map-extent>`
         * currently `renders` (both the extent and parent `<map-layer>`
         * are `checked` and the extent isn't `disabled`). This is the
         * same gate {@link #handleQueryClick} uses to decide which links
         * fire, so the reticle is exactly present when a keyboard query
         * would actually do something.
         */
        "__#private@#updateMapOutline"(): void;
        "__#private@#updateCrosshairVisibility": () => void;
        "__#private@#anyQueryLinkActive"(): boolean;
        /**
         * Fire a synthetic click at the map's current centre through the
         * viewer's query-click coordinator. Reuses the entire click \u2192
         * fetch \u2192 popup pipeline so a Space/Enter keyboard trigger is
         * indistinguishable (from the popup's perspective) from a mouse
         * click at the centre. Ports MapML.js's
         * `QueryHandler._queryTopLayerAtMapCenter`.
         */
        "__#private@#triggerKeyboardQuery"(originalEvent: KeyboardEvent): void;
        /**
         * Commit a `<map-layer>` reorder produced by drag-to-reorder in the
         * layer control. `newOrder` is the intended final DOM order (top of
         * the visible stack last, matching MapML.js's z-index convention).
         *
         * Behaviour, ported from MapML.js's mouse/touch drop handler in
         * `createLayerControlForLayer.js`:
         *   1. Each `<map-layer>` in the new order is re-appended to the
         *      viewer, tagged with `data-moving` first so its connect/
         *      disconnect callbacks (and its extents' and links') no-op —
         *      the renderer layers survive the DOM move intact.
         *   2. The viewer's cached `#layers` array is resorted by document
         *      position.
         *   3. Renderer layers owned by each `<map-layer>` are moved to the
         *      top of the MapLibre stack in the new DOM order. Because
         *      `moveLayer(id)` (no `beforeId`) inserts at the top, iterating
         *      DOM-bottom-to-top leaves the last-moved on top.
         *   4. `mapml:layerschanged` is dispatched so the layer control
         *      (and anyone else observing) rebuilds against the new order.
         */
        applyLayerReorder(newOrder: readonly MapLayer[]): void;
        /**
         * Commit a `<map-extent>` reorder within `owningLayer`. Same
         * mechanics as {@link applyLayerReorder} but scoped to the extents
         * of a single parent `<map-layer>`. Ports the drop handler from
         * MapML.js's `createLayerControlForExtent.js`.
         */
        applyExtentReorder(owningLayer: MapLayer, newOrder: readonly MapExtent[]): void;
        /** Resort `#layers` by document position, without mutating membership. */
        "__#private@#resortLayers"(): void;
        /** Number of entries currently in the history ring. */
        get historyLength(): number;
        /** Zero-based index of the active history entry, or -1 if empty. */
        get historyIndex(): number;
        /**
         * Rewind to the initial (oldest) history entry and reset the ring to
         * contain only that entry.
         */
        reload(): void;
        /** Move one step back through the history ring, if possible. */
        back(): void;
        /** Move one step forward through the history ring, if possible. */
        forward(): void;
        /**
         * Switch the presentation / camera regime to `view`: track the
         * resolved mode, reflect the `view` attribute, apply the renderer's
         * projection + tilt locks, and broadcast `mapml:viewchanged` so the
         * {@link ViewControl} (and any author listener) can update. No-op
         * when already in `view`.
         */
        "__#private@#applyView"(view: MapmlView): void;
        /**
         * Apply a snapshotted {@link HistoryEntry} to the map — the single
         * restore path used by {@link reload}, {@link back}, and
         * {@link forward}.
         *
         * Restores the full camera state: the `view` regime (projection +
         * tilt locks, via {@link MapRenderer.applyViewMode}) plus centre /
         * zoom / bearing / pitch. `projection` (the CRS) is captured on the
         * entry but not re-applied: a projection switch starts the history
         * over (see {@link #switchProjection}), so every entry is in the
         * projection on screen. The `view` camera regime is separate and *is*
         * restored.
         */
        "__#private@#applyHistoryEntry"(entry: HistoryEntry): void;
        /**
         * After MapLibre's first `load` fires, re-assert any authored view,
         * then prime the history ring with it as the first entry.
         */
        "__#private@#initialView"(): Promise<void>;
        "__#private@#captureCurrentView"(): HistoryEntry;
        /**
         * Reflect the map's current centre / zoom / camera back onto the
         * `lat` / `lon` / `zoom` / `bearing` / `pitch` attributes. Ports
         * MapML.js's `_updateMapCenter`, called from its `moveend` handler.
         *
         * Safe to write these attributes freely: {@link attributeChangedCallback}
         * short-circuits them (they're state reflection, not configuration),
         * so no re-entrance is possible.
         *
         * Writes go through the property setters, so MapML.js's parsing /
         * validation semantics apply — notably, fractional MapLibre zooms
         * are truncated to their integer part by {@link zoom}'s setter.
         * `bearing` / `pitch` are only reflected in tilt-capable views; in
         * `map` view they're pinned to 0 and left off the markup to keep it
         * clean.
         */
        "__#private@#updateViewAttrs"(): void;
        "__#private@#onZoomEnd": () => void;
        "__#private@#onMoveEnd": () => void;
        /**
         * Re-run every `<map-extent>`'s disabled check, then let each
         * `<map-layer>` re-tally. Fired on `moveend` (bounds may now
         * overlap / not overlap each extent's declared bounds; current zoom
         * may have entered / left a link's zoom range). Also called once
         * from {@link connectedCallback}'s post-load hook so the initial
         * view already flags any out-of-view extents.
         *
         * The extent's own `<map-input>` and `<map-meta>` don't change per
         * moveend, so `<map-extent>.extent` is stable across this call \u2014
         * only the *intersection* with `<mapml-viewer>.extent` changes. The
         * layer's tally is a pure function of its extents' disabled state,
         * so the layer control only rebuilds if at least one extent flipped
         * (via `notifyLayersChanged`'s coalescer).
         */
        "__#private@#revalidateDisabled": () => void;
        "__#private@#dispatchHistoryChanged"(): void;
        /**
         * Installs the attribution control. Called once from {@link connectedCallback};
         * lives outside {@link #createControls} so the `controls` attribute and
         * `controlslist` tokens can never hide it. Authors who forget
         * `<map-link rel="license">` still get haunted by the Maps for HTML
         * Community Group attribution in the compact popover.
         *
         * The `customAttribution` value is the Maps4HTML Community Group icon
         * (base64-inlined W3C-CG icon, mirrored from MapML.js's `AttributionButton.js`)
         * plus a link. MapLibre appends this to whatever the tile sources supply.
         */
        "__#private@#installAttribution"(): Promise<void>;
        /**
         * Create the map's controls, once per map. Ported from MapML.js
         * `_createControls` (`src/mapml-viewer.js`): every control is created
         * whatever the `controls` / `controlslist` attributes say, and those only
         * ever show or hide controls afterwards (see {@link #toggleControls}).
         * The one thing that decides whether a control exists is room: zoom,
         * reload and fullscreen are created only while they fit the map's height,
         * using MapML.js's per-control heights, so a default 300x150 map gets
         * zoom and reload but no fullscreen.
         *
         * Order matters: MapLibre stacks each position vertically in add order.
         */
        "__#private@#createControls"(): Promise<void>;
        /**
         * Show or hide the controls for the `controls` attribute, and update the
         * context menu's Toggle Controls item. Ported from MapML.js
         * `_toggleControls`, which runs after the controls are created and on
         * every `controlslist` change (a `controls` change calls
         * {@link #showControls} / {@link #hideControls} directly, so, as in
         * MapML.js, it leaves the menu item as it was).
         */
        "__#private@#toggleControls"(): void;
        /** Hide every control. Ported from MapML.js `_hideControls`. */
        "__#private@#hideControls"(): void;
        /**
         * Show the default controls, then apply the `controlslist` tokens: `no*`
         * tokens hide a default control, the others show an opt-in one. An empty
         * layer control stays hidden. Ported from MapML.js `_showControls`.
         */
        "__#private@#showControls"(): void;
        /**
         * Hide or show one control by setting or removing `hidden` on its element
         * and on each of that element's children, as MapML.js
         * `_setControlsVisibility` does. A control that wasn't created (no room
         * for it) is ignored.
         */
        "__#private@#setControlsVisibility"(key: ToggledControl, hide: boolean): void;
        /** The element MapLibre added to the map for a control, if any. */
        "__#private@#controlElement"(key: ToggledControl): HTMLElement | undefined;
        /**
         * Installs the map-level context menu. Sacred lifecycle: called once
         * from {@link connectedCallback}, torn down only on disconnect. Lives
         * outside {@link #createControls} because the menu itself is how the
         * user (via right-click, `Shift+F10`, or the ContextMenu key) or
         * shortcut (`T`) flips the `controls` attribute.
         *
         * Matches MapML.js, where the map's context menu is enabled at map
         * construction (`contextMenu: true`) and individual items are
         * enabled/disabled rather than the whole menu torn down.
         */
        "__#private@#installContextMenu"(): void;
        /**
         * Wire `dragover` + `drop` listeners on the viewer host so authors
         * (or their users) can drag a `<map-layer>` snippet, `<map-feature>`
         * snippet, absolute URL, or GeoJSON blob onto the map and have it
         * appended as a new layer. Ports the `_dropHandler` / `_dragoverHandler`
         * pair from `../MapML.js/src/mapml-viewer.js#_setUpEvents`.
         *
         * Behaviour (parity with MapML.js):
         *   - `dragover`: preventDefault + set `dropEffect = 'copy'` so the
         *     browser shows a "copy" cursor and actually delivers the drop
         *     (the default handler cancels drops on elements that aren't
         *     drop targets).
         *   - `drop`: preventDefault, pull `dataTransfer.getData('text')`,
         *     and hand it to {@link pasteToViewer} — same routing as the
         *     context-menu Paste item and Ctrl+V, so drop / paste / click-
         *     paste all support the same set of inputs.
         *
         * Both listeners are installed on the viewer host (not the shadow-
         * DOM container) so authors can drop anywhere on the map surface,
         * including into gaps between MapLibre-owned controls.
         */
        "__#private@#installDragDropHandlers"(): void;
        /**
         * Ctrl+V on the viewer pastes the clipboard as the map menu's Paste
         * does. Ports the `keydown` listener of MapML.js's
         * `src/mapml-viewer.js#_setUpEvents`; a key in a text field (the
         * search input) is left to that field.
         */
        "__#private@#installPasteKeyHandler"(): void;
        "__#private@#uninstallPasteKeyHandler"(): void;
        "__#private@#uninstallDragDropHandlers"(): void;
        /**
         * Mount the screen-reader live region used by
         * `M.options.announceMovement`. Ports the observable-DOM half of
         * `../MapML.js/src/mapml/handlers/AnnounceMovement.js` \u2014 the
         * actual per-moveend announcement logic lives in
         * {@link #announceMovement}, driven from {@link #onMoveEnd}.
         *
         * The `<output>` is appended to the viewer's shadow root as its
         * first `<output>` child so `shadowRoot.querySelector('output')`
         * returns this one (matching the upstream test selector); it sits
         * ahead of `MapmlScaleControl`'s own hidden output which lives
         * inside the MapLibre container. `role="status"` +
         * `aria-live="polite"` + `aria-atomic="true"` mirror the ARIA
         * shape MapML.js declares in `mapml.css` for
         * `.mapml-screen-reader-output`.
         */
        "__#private@#installAnnounceMovement"(): void;
        "__#private@#uninstallAnnounceMovement"(): void;
        /**
         * Compute the aggregate `<map-layer>` PCRS extent \u2014 union of
         * every registered layer's `extent.topLeft/bottomRight.pcrs`. Used
         * by {@link #announceMovement} to detect out-of-bounds moves so
         * they can be bounced back to the last in-bounds view.
         *
         * Returns `null` when no layer has a computable extent yet
         * (`viewer.extent` before any layer registers, or an empty viewer).
         * Ports the fold done by MapML.js's `AnnounceMovement.totalBounds`.
         */
        "__#private@#totalLayerPcrsBounds"(): PcrsBounds | null;
        /**
         * The view's PCRS bounds as {@link extent} gives them, without its
         * zoom range, which reads every layer's extent (and so can't be asked
         * for while a layer's content is still being parsed). `null` before
         * the map exists.
         */
        viewPcrsBounds(): PcrsBounds | null;
        /**
         * Compute the current map view's PCRS bounds. Mirrors the bounds
         * math in {@link MapmlViewer.extent}'s getter but returns just the
         * `PcrsBounds` needed for overlap testing.
         */
        "__#private@#currentViewPcrsBounds"(): PcrsBounds | null;
        /**
         * The view's PCRS bounds. Outside Web Mercator they are MapML.js's
         * `Util.pixelToPCRSBounds(map.getPixelBounds(), …)`: the centre plus
         * or minus half the viewport at the current resolution — a registered
         * MapLibre projection's `getBounds()` is the lng/lat box around the
         * viewport's corners, which in a conic or polar CRS is not the
         * viewport.
         *
         * A flat, unrotated OSMTILE map's (`viewer.extent`, `wrap: false`)
         * are the same box without the whole-pixel rounding, so that they
         * agree with where MapLibre draws, as they did when they came from
         * `getBounds()`; like MapML.js's, they may lie past the poles or the
         * antimeridian when the viewport does.
         *
         * Otherwise (`wrap: true`, or a globe / tilted / rotated view) OSMTILE
         * keeps MapLibre's `getBounds()`. MapLibre wraps the world when zoomed
         * out, reporting e.g. west < -180° for the visible world copies: with
         * `wrap: false` longitudes are clamped to [-180, 180] so
         * `viewer.extent` stays in the primary world; with `wrap: true` they
         * are left as reported (past the antimeridian, e.g. west 53, east
         * 263), which {@link #viewOverlapsLayers} compares with the layers'
         * world copies.
         */
        "__#private@#viewPcrsBounds"({ wrap }: {
            wrap: boolean;
        }): PcrsBounds | null;
        /**
         * Whether the view overlaps the layers' bounds or one of their world
         * copies. MapML.js's Leaflet map lets the centre longitude run on past
         * ±180 (a view centred at -202 still overlaps a layer at -146..-34),
         * where MapLibre wraps it (to +158, a view of 53..263); shifting the
         * layer bounds a world either way gives the same answer.
         */
        "__#private@#viewOverlapsLayers"(view: PcrsBounds, layers: PcrsBounds): boolean;
        /**
         * Update the screen-reader live region after a moveend. Called from
         * {@link #onMoveEnd} whenever `M.options.announceMovement` is on.
         *
         * Behaviour (parity with MapML.js's `AnnounceMovement.announceBounds`):
         *   - If the new view falls outside the aggregate layer bounds
         *     *or* the current zoom is below the layer minimum, bounce the
         *     map back to the previous history entry (`back()` + tail-pop)
         *     and announce the direction based on how the popped entry
         *     compared to the restored one (`amWestBound` / `amEastBound` /
         *     `amNorthBound` / `amSouthBound` / `amZoomedOut`).
         *   - Otherwise announce `"{amZoom} N"`. When zoom just entered
         *     the min or max zoom level (relative to the previous history
         *     entry), prefix with `amMinZoom` / `amMaxZoom` so the user
         *     hears "At minimum zoom level, zoom out disabled zoom level 0".
         *
         * `isDuplicate` distinguishes the clamped-to-min-zoom no-op case
         * (moveend fired but no entry pushed) from a real move. Duplicates
         * skip the bounce-back path but still re-announce the current zoom
         * with the min / max prefix if applicable.
         */
        "__#private@#announceMovement"(isDuplicate: boolean): void;
        /**
         * Install the `<map-caption>` observer. Watches this element's
         * subtree for caption additions/removals and text-content edits,
         * calling {@link #syncCaptionAriaLabel} on any change. Ports the
         * `mapCaptionObserver` behaviour from `../MapML.js/src/mapml-viewer.js`
         * plus the per-caption `MutationObserver` from `../MapML.js/src/map-caption.js`,
         * but consolidated onto the viewer so `<map-caption>` itself stays
         * a bare tag.
         *
         * Runs an initial sync in case captions were parsed before this
         * observer was hooked up (unlikely — `connectedCallback` fires
         * before children are attached — but harmless and cheap).
         */
        "__#private@#installCaptionObserver"(): void;
        /**
         * Reconcile our `aria-label` with the first `<map-caption>`
         * descendant. Rules (mirroring MapML.js):
         *
         *   - Adopt the first `<map-caption>` descendant only when
         *     aria-label is absent — never clobber an author-set value.
         *   - Once adopted, mirror text edits to the adopted caption onto
         *     aria-label.
         *   - When the adopted caption is removed, remove aria-label —
         *     don't re-elect a sibling caption (matches MapML.js's
         *     `mapCaptionObserver`, which watches for the original caption
         *     identity and clears the attribute when it disappears).
         *   - If the author sets aria-label out from under us (value
         *     differs from what we last wrote), release management and
         *     never touch aria-label again unless it's cleared.
         *
         * "First" means the first descendant in tree order — same as
         * MapML.js's `this.querySelector('map-caption')`. Nested captions
         * inside `<map-layer>` are eligible if they precede any top-level
         * caption, matching MapML.js.
         */
        "__#private@#syncCaptionAriaLabel"(): void;
        /**
         * Remove every control when the viewer disconnects (MapML.js
         * `_deleteControls`), so a re-attached viewer creates them afresh for
         * its new map.
         */
        "__#private@#uninstallControls"(): void;
        /**
         * Toggle MapLibre interaction handlers and the zoom-control buttons
         * based on whether the `static` attribute is present. Ports MapML.js's
         * `_toggleStatic` in `src/mapml-viewer.js`. Called from
         * {@link attributeChangedCallback} and once from {@link connectedCallback}
         * after the renderer is initialised so the initial attribute state is
         * honoured.
         *
         * `map.keyboard` is deliberately excluded: the renderer disables
         * MapLibre's stock keyboard handler for good (its Shift/Ctrl+Arrow
         * bindings tilt/rotate rather than pan) and the viewer owns keyboard
         * input via {@link #onCanvasKeyDown}. Re-enabling it here would make
         * the stock handler fire *alongside* ours (double zoom, phantom
         * pitch, wrong pan step), so keyboard is left untouched.
         */
        "__#private@#toggleStatic"(): void;
        /**
         * Fullscreen is for using the map, so a static map isn't static while
         * it is fullscreen. Leaving fullscreen brings back the state from
         * before. Ports MapML.js's `_staticForFullscreen` in
         * `src/mapml-viewer.js`. Fullscreen is read with `:fullscreen`, not
         * `document.fullscreenElement`, which is the outermost shadow host when
         * the viewer is in another element's shadow root.
         */
        "__#private@#staticForFullscreen"(): void;
        accessKey: string;
        readonly accessKeyLabel: string;
        autocapitalize: string;
        autocorrect: boolean;
        dir: string;
        draggable: boolean;
        hidden: boolean;
        inert: boolean;
        innerText: string;
        lang: string;
        readonly offsetHeight: number;
        readonly offsetLeft: number;
        readonly offsetParent: Element | null;
        readonly offsetTop: number;
        readonly offsetWidth: number;
        outerText: string;
        popover: string | null;
        spellcheck: boolean;
        title: string;
        translate: boolean;
        writingSuggestions: string;
        attachInternals(): ElementInternals;
        click(): void;
        hidePopover(): void;
        showPopover(): void;
        togglePopover(options?: boolean): boolean;
        addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
        addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
        removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
        removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
        readonly attributes: NamedNodeMap;
        get classList(): DOMTokenList;
        set classList(value: string);
        className: string;
        readonly clientHeight: number;
        readonly clientLeft: number;
        readonly clientTop: number;
        readonly clientWidth: number;
        readonly currentCSSZoom: number;
        id: string;
        innerHTML: string;
        readonly localName: string;
        readonly namespaceURI: string | null;
        onfullscreenchange: ((this: Element, ev: Event) => any) | null;
        onfullscreenerror: ((this: Element, ev: Event) => any) | null;
        outerHTML: string;
        readonly ownerDocument: Document;
        get part(): DOMTokenList;
        set part(value: string);
        readonly prefix: string | null;
        readonly scrollHeight: number;
        scrollLeft: number;
        scrollTop: number;
        readonly scrollWidth: number;
        readonly shadowRoot: ShadowRoot | null;
        slot: string;
        readonly tagName: string;
        attachShadow(init: ShadowRootInit): ShadowRoot;
        checkVisibility(options?: CheckVisibilityOptions): boolean;
        closest<K extends keyof HTMLElementTagNameMap>(selector: K): HTMLElementTagNameMap[K] | null;
        closest<K extends keyof SVGElementTagNameMap>(selector: K): SVGElementTagNameMap[K] | null;
        closest<K extends keyof MathMLElementTagNameMap>(selector: K): MathMLElementTagNameMap[K] | null;
        closest<E extends Element = Element>(selectors: string): E | null;
        computedStyleMap(): StylePropertyMapReadOnly;
        getAttribute(qualifiedName: string): string | null;
        getAttributeNS(namespace: string | null, localName: string): string | null;
        getAttributeNames(): string[];
        getAttributeNode(qualifiedName: string): Attr | null;
        getAttributeNodeNS(namespace: string | null, localName: string): Attr | null;
        getBoundingClientRect(): DOMRect;
        getClientRects(): DOMRectList;
        getElementsByClassName(classNames: string): HTMLCollectionOf<Element>;
        getElementsByTagName<K extends keyof HTMLElementTagNameMap>(qualifiedName: K): HTMLCollectionOf<HTMLElementTagNameMap[K]>;
        getElementsByTagName<K extends keyof SVGElementTagNameMap>(qualifiedName: K): HTMLCollectionOf<SVGElementTagNameMap[K]>;
        getElementsByTagName<K extends keyof MathMLElementTagNameMap>(qualifiedName: K): HTMLCollectionOf<MathMLElementTagNameMap[K]>;
        getElementsByTagName<K extends keyof HTMLElementDeprecatedTagNameMap>(qualifiedName: K): HTMLCollectionOf<HTMLElementDeprecatedTagNameMap[K]>;
        getElementsByTagName(qualifiedName: string): HTMLCollectionOf<Element>;
        getElementsByTagNameNS(namespaceURI: "http://www.w3.org/1999/xhtml", localName: string): HTMLCollectionOf<HTMLElement>;
        getElementsByTagNameNS(namespaceURI: "http://www.w3.org/2000/svg", localName: string): HTMLCollectionOf<SVGElement>;
        getElementsByTagNameNS(namespaceURI: "http://www.w3.org/1998/Math/MathML", localName: string): HTMLCollectionOf<MathMLElement>;
        getElementsByTagNameNS(namespace: string | null, localName: string): HTMLCollectionOf<Element>;
        getHTML(options?: GetHTMLOptions): string;
        hasAttribute(qualifiedName: string): boolean;
        hasAttributeNS(namespace: string | null, localName: string): boolean;
        hasAttributes(): boolean;
        hasPointerCapture(pointerId: number): boolean;
        insertAdjacentElement(where: InsertPosition, element: Element): Element | null;
        insertAdjacentHTML(position: InsertPosition, string: string): void;
        insertAdjacentText(where: InsertPosition, data: string): void;
        matches(selectors: string): boolean;
        releasePointerCapture(pointerId: number): void;
        removeAttribute(qualifiedName: string): void;
        removeAttributeNS(namespace: string | null, localName: string): void;
        removeAttributeNode(attr: Attr): Attr;
        requestFullscreen(options?: FullscreenOptions): Promise<void>;
        requestPointerLock(options?: PointerLockOptions): Promise<void>;
        scroll(options?: ScrollToOptions): void;
        scroll(x: number, y: number): void;
        scrollBy(options?: ScrollToOptions): void;
        scrollBy(x: number, y: number): void;
        scrollIntoView(arg?: boolean | ScrollIntoViewOptions): void;
        scrollTo(options?: ScrollToOptions): void;
        scrollTo(x: number, y: number): void;
        setAttribute(qualifiedName: string, value: string): void;
        setAttributeNS(namespace: string | null, qualifiedName: string, value: string): void;
        setAttributeNode(attr: Attr): Attr | null;
        setAttributeNodeNS(attr: Attr): Attr | null;
        setHTMLUnsafe(html: string): void;
        setPointerCapture(pointerId: number): void;
        toggleAttribute(qualifiedName: string, force?: boolean): boolean;
        webkitMatchesSelector(selectors: string): boolean;
        get textContent(): string;
        set textContent(value: string | null);
        readonly baseURI: string;
        readonly childNodes: NodeListOf<ChildNode>;
        readonly firstChild: ChildNode | null;
        readonly isConnected: boolean;
        readonly lastChild: ChildNode | null;
        readonly nextSibling: ChildNode | null;
        readonly nodeName: string;
        readonly nodeType: number;
        nodeValue: string | null;
        readonly parentElement: HTMLElement | null;
        readonly parentNode: ParentNode | null;
        readonly previousSibling: ChildNode | null;
        appendChild<T_1 extends Node>(node: T_1): T_1;
        cloneNode(subtree?: boolean): Node;
        compareDocumentPosition(other: Node): number;
        contains(other: Node | null): boolean;
        getRootNode(options?: GetRootNodeOptions): Node;
        hasChildNodes(): boolean;
        insertBefore<T_1 extends Node>(node: T_1, child: Node | null): T_1;
        isDefaultNamespace(namespace: string | null): boolean;
        isEqualNode(otherNode: Node | null): boolean;
        isSameNode(otherNode: Node | null): boolean;
        lookupNamespaceURI(prefix: string | null): string | null;
        lookupPrefix(namespace: string | null): string | null;
        normalize(): void;
        removeChild<T_1 extends Node>(child: T_1): T_1;
        replaceChild<T_1 extends Node>(node: Node, child: T_1): T_1;
        readonly ELEMENT_NODE: 1;
        readonly ATTRIBUTE_NODE: 2;
        readonly TEXT_NODE: 3;
        readonly CDATA_SECTION_NODE: 4;
        readonly ENTITY_REFERENCE_NODE: 5;
        readonly ENTITY_NODE: 6;
        readonly PROCESSING_INSTRUCTION_NODE: 7;
        readonly COMMENT_NODE: 8;
        readonly DOCUMENT_NODE: 9;
        readonly DOCUMENT_TYPE_NODE: 10;
        readonly DOCUMENT_FRAGMENT_NODE: 11;
        readonly NOTATION_NODE: 12;
        readonly DOCUMENT_POSITION_DISCONNECTED: 1;
        readonly DOCUMENT_POSITION_PRECEDING: 2;
        readonly DOCUMENT_POSITION_FOLLOWING: 4;
        readonly DOCUMENT_POSITION_CONTAINS: 8;
        readonly DOCUMENT_POSITION_CONTAINED_BY: 16;
        readonly DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC: 32;
        dispatchEvent(event: Event): boolean;
        ariaActiveDescendantElement: Element | null;
        ariaAtomic: string | null;
        ariaAutoComplete: string | null;
        ariaBrailleLabel: string | null;
        ariaBrailleRoleDescription: string | null;
        ariaBusy: string | null;
        ariaChecked: string | null;
        ariaColCount: string | null;
        ariaColIndex: string | null;
        ariaColIndexText: string | null;
        ariaColSpan: string | null;
        ariaControlsElements: ReadonlyArray<Element> | null;
        ariaCurrent: string | null;
        ariaDescribedByElements: ReadonlyArray<Element> | null;
        ariaDescription: string | null;
        ariaDetailsElements: ReadonlyArray<Element> | null;
        ariaDisabled: string | null;
        ariaErrorMessageElements: ReadonlyArray<Element> | null;
        ariaExpanded: string | null;
        ariaFlowToElements: ReadonlyArray<Element> | null;
        ariaHasPopup: string | null;
        ariaHidden: string | null;
        ariaInvalid: string | null;
        ariaKeyShortcuts: string | null;
        ariaLabel: string | null;
        ariaLabelledByElements: ReadonlyArray<Element> | null;
        ariaLevel: string | null;
        ariaLive: string | null;
        ariaModal: string | null;
        ariaMultiLine: string | null;
        ariaMultiSelectable: string | null;
        ariaOrientation: string | null;
        ariaOwnsElements: ReadonlyArray<Element> | null;
        ariaPlaceholder: string | null;
        ariaPosInSet: string | null;
        ariaPressed: string | null;
        ariaReadOnly: string | null;
        ariaRelevant: string | null;
        ariaRequired: string | null;
        ariaRoleDescription: string | null;
        ariaRowCount: string | null;
        ariaRowIndex: string | null;
        ariaRowIndexText: string | null;
        ariaRowSpan: string | null;
        ariaSelected: string | null;
        ariaSetSize: string | null;
        ariaSort: string | null;
        ariaValueMax: string | null;
        ariaValueMin: string | null;
        ariaValueNow: string | null;
        ariaValueText: string | null;
        role: string | null;
        animate(keyframes: Keyframe[] | PropertyIndexedKeyframes | null, options?: number | KeyframeAnimationOptions): Animation;
        getAnimations(options?: GetAnimationsOptions): Animation[];
        after(...nodes: (Node | string)[]): void;
        before(...nodes: (Node | string)[]): void;
        remove(): void;
        replaceWith(...nodes: (Node | string)[]): void;
        readonly nextElementSibling: Element | null;
        readonly previousElementSibling: Element | null;
        readonly childElementCount: number;
        readonly children: HTMLCollection;
        readonly firstElementChild: Element | null;
        readonly lastElementChild: Element | null;
        append(...nodes: (Node | string)[]): void;
        prepend(...nodes: (Node | string)[]): void;
        querySelector<K extends keyof HTMLElementTagNameMap>(selectors: K): HTMLElementTagNameMap[K] | null;
        querySelector<K extends keyof SVGElementTagNameMap>(selectors: K): SVGElementTagNameMap[K] | null;
        querySelector<K extends keyof MathMLElementTagNameMap>(selectors: K): MathMLElementTagNameMap[K] | null;
        querySelector<K extends keyof HTMLElementDeprecatedTagNameMap>(selectors: K): HTMLElementDeprecatedTagNameMap[K] | null;
        querySelector<E extends Element = Element>(selectors: string): E | null;
        querySelectorAll<K extends keyof HTMLElementTagNameMap>(selectors: K): NodeListOf<HTMLElementTagNameMap[K]>;
        querySelectorAll<K extends keyof SVGElementTagNameMap>(selectors: K): NodeListOf<SVGElementTagNameMap[K]>;
        querySelectorAll<K extends keyof MathMLElementTagNameMap>(selectors: K): NodeListOf<MathMLElementTagNameMap[K]>;
        querySelectorAll<K extends keyof HTMLElementDeprecatedTagNameMap>(selectors: K): NodeListOf<HTMLElementDeprecatedTagNameMap[K]>;
        querySelectorAll<E extends Element = Element>(selectors: string): NodeListOf<E>;
        replaceChildren(...nodes: (Node | string)[]): void;
        readonly assignedSlot: HTMLSlotElement | null;
        readonly attributeStyleMap: StylePropertyMap;
        get style(): CSSStyleDeclaration;
        set style(cssText: string);
        contentEditable: string;
        enterKeyHint: string;
        inputMode: string;
        readonly isContentEditable: boolean;
        onabort: ((this: GlobalEventHandlers, ev: UIEvent) => any) | null;
        onanimationcancel: ((this: GlobalEventHandlers, ev: AnimationEvent) => any) | null;
        onanimationend: ((this: GlobalEventHandlers, ev: AnimationEvent) => any) | null;
        onanimationiteration: ((this: GlobalEventHandlers, ev: AnimationEvent) => any) | null;
        onanimationstart: ((this: GlobalEventHandlers, ev: AnimationEvent) => any) | null;
        onauxclick: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onbeforeinput: ((this: GlobalEventHandlers, ev: InputEvent) => any) | null;
        onbeforematch: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onbeforetoggle: ((this: GlobalEventHandlers, ev: ToggleEvent) => any) | null;
        onblur: ((this: GlobalEventHandlers, ev: FocusEvent) => any) | null;
        oncancel: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncanplay: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncanplaythrough: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onchange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onclick: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onclose: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncontextlost: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncontextmenu: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        oncontextrestored: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncopy: ((this: GlobalEventHandlers, ev: ClipboardEvent) => any) | null;
        oncuechange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncut: ((this: GlobalEventHandlers, ev: ClipboardEvent) => any) | null;
        ondblclick: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        ondrag: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondragend: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondragenter: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondragleave: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondragover: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondragstart: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondrop: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondurationchange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onemptied: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onended: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onerror: OnErrorEventHandler;
        onfocus: ((this: GlobalEventHandlers, ev: FocusEvent) => any) | null;
        onformdata: ((this: GlobalEventHandlers, ev: FormDataEvent) => any) | null;
        ongotpointercapture: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        oninput: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oninvalid: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onkeydown: ((this: GlobalEventHandlers, ev: KeyboardEvent) => any) | null;
        onkeypress: ((this: GlobalEventHandlers, ev: KeyboardEvent) => any) | null;
        onkeyup: ((this: GlobalEventHandlers, ev: KeyboardEvent) => any) | null;
        onload: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onloadeddata: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onloadedmetadata: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onloadstart: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onlostpointercapture: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onmousedown: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmouseenter: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmouseleave: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmousemove: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmouseout: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmouseover: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmouseup: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onpaste: ((this: GlobalEventHandlers, ev: ClipboardEvent) => any) | null;
        onpause: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onplay: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onplaying: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onpointercancel: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerdown: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerenter: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerleave: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointermove: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerout: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerover: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerrawupdate: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onpointerup: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onprogress: ((this: GlobalEventHandlers, ev: ProgressEvent) => any) | null;
        onratechange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onreset: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onresize: ((this: GlobalEventHandlers, ev: UIEvent) => any) | null;
        onscroll: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onscrollend: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onsecuritypolicyviolation: ((this: GlobalEventHandlers, ev: SecurityPolicyViolationEvent) => any) | null;
        onseeked: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onseeking: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onselect: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onselectionchange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onselectstart: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onslotchange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onstalled: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onsubmit: ((this: GlobalEventHandlers, ev: SubmitEvent) => any) | null;
        onsuspend: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        ontimeupdate: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        ontoggle: ((this: GlobalEventHandlers, ev: ToggleEvent) => any) | null;
        ontouchcancel?: ((this: GlobalEventHandlers, ev: TouchEvent) => any) | null | undefined;
        ontouchend?: ((this: GlobalEventHandlers, ev: TouchEvent) => any) | null | undefined;
        ontouchmove?: ((this: GlobalEventHandlers, ev: TouchEvent) => any) | null | undefined;
        ontouchstart?: ((this: GlobalEventHandlers, ev: TouchEvent) => any) | null | undefined;
        ontransitioncancel: ((this: GlobalEventHandlers, ev: TransitionEvent) => any) | null;
        ontransitionend: ((this: GlobalEventHandlers, ev: TransitionEvent) => any) | null;
        ontransitionrun: ((this: GlobalEventHandlers, ev: TransitionEvent) => any) | null;
        ontransitionstart: ((this: GlobalEventHandlers, ev: TransitionEvent) => any) | null;
        onvolumechange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwaiting: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwebkitanimationend: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwebkitanimationiteration: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwebkitanimationstart: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwebkittransitionend: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwheel: ((this: GlobalEventHandlers, ev: WheelEvent) => any) | null;
        autofocus: boolean;
        readonly dataset: DOMStringMap;
        nonce?: string;
        tabIndex: number;
        blur(): void;
        focus(options?: FocusOptions): void;
    };
    readonly observedAttributes: readonly ["lat", "lon", "zoom", "bearing", "pitch", "view", "projection", "controls", "controlslist", "width", "height", "static", "featureindex"];
    readonly HISTORY_LIMIT: 64;
} & T;
declare const MapmlViewer_base: {
    new (...args: any[]): {
        "__#private@#renderer": MapLibreRenderer;
        /**
         * The shadow root hosting the map chrome, and the div MapLibre draws
         * into. Both are built at connect time rather than in the constructor
         * because `<map is="web-map">` can't be a shadow host (and a
         * customized built-in's constructor may not add children) — see
         * {@link _attachShadowRoot}.
         */
        "__#private@#renderRoot": ShadowRoot | null;
        "__#private@#container": HTMLDivElement | null;
        "__#private@#connected": boolean;
        /** Holds the `width`/`height` attributes' `:host` rule; see {@link _applySize}. */
        "__#private@#sizeStyle": HTMLStyleElement | null;
        /**
         * Set once {@link #initialView} has applied the layers' zoom range; from
         * then on {@link registerLayer} / {@link unregisterLayer} re-apply it
         * (MapML.js only binds its `layeradd`/`layerremove` handler at that point).
         */
        "__#private@#zoomRangeFromLayers": boolean;
        /** {@link #initialView} for the current connection; see {@link whenReady}. */
        "__#private@#viewReady": Promise<void> | null;
        /**
         * While connect waits for the `projection` to be defined: the map's
         * readiness once it has been (see {@link connectedCallback}).
         */
        "__#private@#pendingConnect": Promise<void> | null;
        /** The projection the map is drawn in; trails `projection` during a switch. */
        "__#private@#drawnProjection": MapmlProjection;
        /** Live projection switches, run one after another. */
        "__#private@#projectionSwitch": Promise<void>;
        /** True while {@link #switchProjection} re-attaches the layers. */
        "__#private@#switchingProjection": boolean;
        "__#private@#layers": MapLayer[];
        "__#private@#controls": ControlsBag;
        /** Set once {@link #createControls} has run for the current map. */
        "__#private@#controlsCreated": boolean;
        /**
         * The attribution control. Not part of {@link ControlsBag} because it's
         * installed once on {@link connectedCallback} and only removed on
         * disconnect — the `controls` attribute and `controlslist` tokens have
         * no effect on it. See {@link #installAttribution}.
         */
        "__#private@#attribution": MapmlAttributionControl | null;
        /**
         * The map-level context menu. Sacred (same lifecycle as attribution):
         * installed once on {@link connectedCallback}, torn down on disconnect.
         * It must survive `controls=false` because it hosts the very item
         * ("Toggle Controls") and keyboard shortcut (`T`) that flip the
         * attribute back on — mirroring MapML.js's approach, where the map's
         * context menu lives on the map itself (`contextMenu: true` at
         * construction) rather than on the toggleable control bag.
         */
        "__#private@#contextMenu": ContextMenu | null;
        /**
         * Debug overlay (tile grid + coordinate panel + layer bounding
         * boxes). Lazily created the first time {@link toggleDebug} runs;
         * reachable only via the context menu's "Toggle Debug Mode" item.
         */
        "__#private@#debug": DebugOverlay | null;
        /**
         * Tokenised `controlslist` attribute. Created in {@link connectedCallback}
         * (needs `this` to be in the DOM before we can reflect back to the
         * attribute without hitting an infinite loop via `attributeChangedCallback`).
         */
        "__#private@#controlsList": ControlsTokenList | null;
        "__#private@#history": HistoryEntry[];
        "__#private@#historyIndex": number;
        /**
         * The resolved presentation / camera {@link MapmlView}. Set once on
         * connect (folding the `projection="GLOBE"` alias + warnings there,
         * so `moveend` capture doesn't re-warn) and updated by {@link setView}.
         */
        "__#private@#view": MapmlView;
        /**
         * Counter of upcoming `moveend` events to skip when recording history.
         * Set by {@link MapmlViewer.reload}/{@link MapmlViewer.back}/{@link MapmlViewer.forward}
         * so the resulting moveend doesn't push a duplicate history entry.
         */
        "__#private@#traversalCall": number;
        /** Microtask coalescing flag for {@link notifyLayersChanged}. */
        "__#private@#layersChangedScheduled": boolean;
        /**
         * Set of `<map-link rel="query">` descendants that have registered
         * themselves via {@link registerQueryLink}. Size is the *only*
         * thing consulted \u2014 the actual click-dispatch iteration walks the
         * DOM at click time (via `querySelectorAll`) to guarantee DOM
         * order across layers / extents / templates. The set is here
         * because we install and uninstall the single map-level click
         * listener lazily: no registered query links \u2192 no listener; adding
         * the first one installs it, removing the last one uninstalls it.
         */
        "__#private@#queryLinks": Set<MapLink>;
        /**
         * Bound `click` listener for the query-response coordinator. Stored
         * so {@link #uninstallQueryClickListener} can hand the same
         * function reference to `map.off` \u2014 MapLibre keys listeners by
         * identity.
         */
        "__#private@#queryClickListener": ((e: maplibregl.MapMouseEvent) => void) | undefined;
        /**
         * The `.mapml-crosshair` reticle DOM element. Mounted inside the
         * MapLibre map container (sibling of the canvas) once the renderer
         * is ready; visibility is toggled via the `hidden` attribute in
         * {@link #updateCrosshairVisibility}. Undefined until installed,
         * cleared to undefined on {@link disconnectedCallback}.
         *
         * The crosshair implements Q.28.* of BEHAVIOURS.md \u2014 the keyboard-
         * accessible centre-of-map indicator that lets a keyboard user
         * fire a query at the map centre via Space or Enter. Ports
         * MapML.js's `src/mapml/layers/Crosshair.js`.
         */
        "__#private@#crosshair": HTMLDivElement | undefined;
        /**
         * The map's focus ring, MapML.js's `.mapml-outline`: a sibling of the
         * {@link #crosshair}, shown while the canvas has focus and either
         * {@link #mapOutlined} or the canvas is `:focus-visible` with no
         * {@link #mapOutlineSuppressed}. MapML.js shows two rings that between
         * them make that rule: its `.mapml-outline` (`Crosshair.js`
         * `_addOrRemoveMapOutline`), after a key event on the map, and the
         * browser's `:focus-visible` outline on Leaflet's container, which
         * Leaflet hides after a mouse press on the map until a key is next
         * pressed (`DomUtil.preventOutline`).
         */
        "__#private@#mapOutline": HTMLDivElement | undefined;
        /** The last key event on the canvas wasn't Shift+Tab leaving it. */
        "__#private@#mapOutlined": boolean;
        /** A mouse press on the canvas, until a key is next pressed. */
        "__#private@#mapOutlineSuppressed": boolean;
        /**
         * `true` while the map canvas is in a keyboard-navigation focus
         * state — flipped on `focus` (Tab-in, or programmatic `.focus()`
         * from a keyboard-driven flow such as popup Escape or the popup's
         * zoom-to-here link) and on `keydown` events on the canvas.
         * Mouse users don't see the crosshair since they can just click
         * where they want; the flag is cleared on `mousedown` on the
         * canvas and on `blur`. The `focus`-event path is distinguished
         * from mouse-click focus via {@link #recentPointerDown}, which
         * suppresses the focus handler when a `mousedown` has just fired
         * on the same canvas (browsers dispatch `mousedown` before
         * `focus`). This makes the crosshair appear immediately when a
         * keyboard user Tabs into the map, rather than waiting for the
         * first arrow-key press.
         */
        "__#private@#mapKeyboardFocused": boolean;
        /**
         * Set for one microtask by {@link #onCanvasMouseDown}. Consulted
         * by {@link #onCanvasFocus} to suppress the "focus reveals the
         * crosshair" flip when the focus was triggered by a mouse click
         * (the browser fires `mousedown` then `focus` for a click on a
         * tabbable element). Cleared on a `setTimeout(0)` tick so that
         * subsequent programmatic `.focus()` calls (e.g. popup close
         * restoring focus to the canvas) are treated as keyboard-driven.
         */
        "__#private@#recentPointerDown": boolean;
        /**
         * Attribute-mutation observer for the `checked` / `disabled` /
         * `hidden` attributes anywhere in the viewer subtree. These
         * attributes on `<map-layer>` / `<map-extent>` / `<map-link>`
         * flip whether a query link is "actively queryable" \u2014 which
         * gates crosshair visibility. Distinct from `mapml:layerschanged`
         * because the checked-attribute flow deliberately skips that
         * event (to avoid LayerControl rebuild loops); the observer is
         * a targeted subscription for the crosshair specifically.
         */
        "__#private@#queryableAttrObserver": MutationObserver | null;
        /**
         * Watches this element's subtree for `<map-caption>` additions,
         * removals, and text edits, and mirrors the first caption's
         * `textContent` onto our `aria-label`. Installed once in
         * {@link connectedCallback}, torn down in {@link disconnectedCallback}.
         * See {@link #syncCaptionAriaLabel}.
         */
        "__#private@#captionObserver": MutationObserver | null;
        /**
         * The `<map-caption>` element whose `textContent` we're currently
         * mirroring into `aria-label`. `null` when we don't own the
         * attribute (either no caption exists, or the author set aria-label
         * themselves).
         *
         * We track the element identity — not just the text — because
         * MapML.js's behaviour is to abandon aria-label when the originally
         * adopted caption is removed, even if a sibling caption remains.
         */
        "__#private@#trackedCaption": MapCaption | null;
        /**
         * The last `aria-label` value we wrote. Used to detect author
         * overrides: if `getAttribute('aria-label')` differs from this,
         * the author has taken over and we release management.
         */
        "__#private@#lastWrittenAriaLabel": string | null;
        /**
         * Snapshot of the viewer's `outerHTML` at the moment
         * {@link connectedCallback} first runs. Consumed by
         * {@link MapmlViewer.viewSource}, which opens a new tab containing
         * this text (pretty-printed for readability).
         *
         * Captured once (`null` beforehand) so subsequent runtime mutations
         * of the light DOM — pastes, `<map-layer>` additions, drag-and-drop —
         * don't drift the "source" view away from the author's original
         * markup. Matches MapML.js's `this._source = this.outerHTML`
         * assignment in `src/mapml-viewer.js#connectedCallback`.
         */
        "__#private@#source": string | null;
        /**
         * Bound `drop` / `dragover` handlers installed on the host in
         * {@link connectedCallback} and removed in {@link disconnectedCallback}.
         * Both are stored so `removeEventListener` sees the exact same
         * function reference we added. See {@link #installDragDropHandlers}
         * for the behavioural contract.
         */
        "__#private@#boundDropHandler": ((event: DragEvent) => void) | null;
        "__#private@#boundDragoverHandler": ((event: DragEvent) => void) | null;
        /** Ctrl+V on the host: see {@link #installPasteKeyHandler}. */
        "__#private@#boundPasteKeydownHandler": ((event: KeyboardEvent) => void) | null;
        /** `fullscreenchange` on the document: see {@link #staticForFullscreen}. */
        "__#private@#boundFullscreenChange": (() => void) | null;
        /** Whether the map was static when it entered fullscreen; unset outside it. */
        "__#private@#staticBeforeFullscreen": boolean | undefined;
        /**
         * Live-region `<output>` used by the `announceMovement` feature to
         * spell out movement / zoom / bounds events for screen-reader users.
         *
         * Null unless `M.options.announceMovement === true` at
         * {@link connectedCallback} time. When enabled, appended to the
         * viewer's shadow root as the *first* `<output>` element so that
         * `shadowRoot.querySelector('output')` returns this one (matching
         * MapML.js's fixture-side selector). Text updates funnel through
         * {@link #maybeAnnounceMovement}, invoked from {@link #onMoveEnd}
         * after each real moveend + also on the clamped-to-min-zoom no-op
         * case so users hear "At minimum zoom level, zoom out disabled".
         */
        "__#private@#announceMovementOutput": HTMLOutputElement | null;
        /**
         * Feature-index a11y overlay (reticle + numbered results). Mounted once
         * the map exists ({@link #mountFeatureIndexOverlay}); `null` before that
         * and after {@link disconnectedCallback}.
         */
        "__#private@#featureIndexOverlay": FeatureIndexOverlay | null;
        /**
         * Live source of truth for the feature-index overlay, ignoring the
         * {@link M.options.featureIndexOverlayOption} preference. Seeded from the
         * initial `featureindex` attribute at connect; the {@link featureIndex}
         * getter folds the tri-state preference over this to produce the
         * *effective* state.
         */
        "__#private@#featureIndex": boolean;
        /**
         * Whether {@link featureIndex} property changes mirror back to the
         * `featureindex` attribute. True only when the attribute was present at
         * connect or has since been written by the author, so control-driven
         * toggles don't churn the attribute (mirrors the input `value` vs
         * `defaultValue` pattern).
         */
        "__#private@#reflectFeatureIndexAttr": boolean;
        /** Re-entrancy guard while the setter mirrors to the attribute. */
        "__#private@#reflectingFeatureIndex": boolean;
        /**
         * Attach (or reuse) the shadow root that hosts the map chrome.
         *
         * Overridden by `<map is="web-map">`, which can't host a shadow root
         * itself and puts one on a child div instead.
         */
        _attachShadowRoot(): ShadowRoot;
        /**
         * Build the shadow chrome: the joined stylesheet plus the div the
         * renderer draws into. Idempotent — a disconnect/reconnect cycle
         * reuses the existing root unless {@link _teardownRenderRoot} threw
         * it away.
         *
         * The `:host` rule serves both viewers: it gives the shadow host a
         * block box, which is what establishes the containing block for the
         * absolutely positioned `.container`. (`<map is="web-map">`'s host is
         * an inner div stretched to fill the `<map>`, which gets its default
         * size from `WEB_MAP_DEFAULT_CSS` in `web-map.ts`.)
         *
         * `:host(mapml-viewer)` is MapML.js's default object size for the
         * autonomous element (`src/mapml-viewer.js` `mapDefaultCSS`): 300x150,
         * like `<canvas>`/`<iframe>`. Without it a viewer with no `width`/
         * `height` and no sized ancestor is 0px tall and shows nothing.
         * `contain: layout size` makes that default mandatory: it decouples the
         * element's size from its contents. The `width`/`height` attributes
         * (see {@link _applySize}) and author CSS on the element both override
         * it; author CSS wins over the attributes.
         */
        _initShadowRoot(): void;
        /**
         * Discard the shadow root + container so the next connect rebuilds
         * them. Only `<map is="web-map">` needs this (it removes the child
         * div that hosts the shadow root on disconnect).
         */
        _teardownRenderRoot(): void;
        /**
         * The root the map chrome lives in: this element's own shadow root
         * for `<mapml-viewer>`, the inner div's for `<map is="web-map">`.
         * Consumers must read this rather than `.shadowRoot`, which is null
         * on a customized built-in `<map>`.
         */
        get renderRoot(): ShadowRoot | null;
        /**
         * As MapML.js, a viewer whose `projection` names no projection yet
         * waits for one to be defined (`defineCustomProjection`, typically by a
         * script that runs after the viewer has been parsed) before it builds
         * the map; {@link whenReady} waits with it. If none is within
         * MapML.js's 5 seconds, it warns and draws OSMTILE.
         */
        connectedCallback(): void;
        "__#private@#connect"(): void;
        disconnectedCallback(): void;
        attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void;
        get renderer(): MapLibreRenderer;
        /** True while the map-level context menu is showing. */
        get contextMenuOpen(): boolean;
        /**
         * Toggle the debug overlay on / off. Mirrors MapML.js's
         * `mapEl.toggleDebug()`; wired to the context menu's "Toggle Debug
         * Mode" item (and its `D` shortcut).
         */
        toggleDebug(): void;
        /**
         * Boolean reflection of the `controls` attribute. Assigning a truthy
         * value adds the attribute (which shows the controls via
         * {@link attributeChangedCallback}); assigning a falsy value removes
         * it (hiding them). Mirrors MapML.js's
         * `get controls() / set controls(value)` in `src/mapml-viewer.js`.
         *
         * This is the property surface the context menu's "Toggle Controls"
         * item and the `T` keyboard shortcut flip — all UI state changes
         * flow through the attribute observer, so there is exactly one code
         * path controlling visibility.
         */
        get controls(): boolean;
        set controls(value: boolean);
        /**
         * Boolean reflection of the `static` attribute. When present, disables
         * all user-driven map interaction (drag pan, scroll/touch/double-click
         * zoom, box zoom, keyboard, drag rotate) and disables the zoom-control
         * buttons. Ports MapML.js's `get static() / set static(value)` in
         * `src/mapml-viewer.js`.
         */
        get static(): boolean;
        set static(value: boolean);
        /**
         * Effective feature-index overlay state: the live {@link #featureIndex}
         * property with the tri-state {@link M.options.featureIndexOverlayOption}
         * user / UA preference folded over it. A `'on'` / `'off'` preference wins
         * over author markup and the megaphone control (like
         * `prefers-reduced-motion`); `undefined` defers to the property.
         *
         * Unlike {@link static}, this is NOT a plain attribute reflection: the
         * `featureindex` attribute is only the author's *initial* declaration,
         * and the property is the source of truth. Assigning drives the overlay
         * and, when the attribute was present at connect (or written since),
         * mirrors back to it.
         */
        get featureIndex(): boolean;
        set featureIndex(value: boolean);
        /**
         * Apply a new raw feature-index property value. `fromAttribute` is true
         * when driven by {@link attributeChangedCallback}, in which case we must
         * NOT mirror back to the attribute (it's already the write we're
         * reacting to). Otherwise mirror only when {@link #reflectFeatureIndexAttr}.
         */
        "__#private@#setFeatureIndex"(next: boolean, fromAttribute: boolean): void;
        /**
         * Enable / disable the overlay to match the current *effective* state
         * (preference folded in) and broadcast `mapml:featureindexchanged` so the
         * megaphone control and any author listeners re-render.
         */
        "__#private@#applyFeatureIndex"(): void;
        /**
         * Create the {@link FeatureIndexOverlay} once the map is ready and apply
         * the current effective state. The inbound-feature data source is the
         * renderer's {@link FeatureFocusIndex} (via
         * {@link MapLibreRenderer.featureIndexHost}), which already tracks the
         * in-viewport, in-zoom feature set nearest-to-centre first.
         */
        "__#private@#mountFeatureIndexOverlay"(): void;
        /**
         * Tokenised representation of the `controlslist` attribute. Read/write:
         * assigning a string is equivalent to `setAttribute('controlslist', v)`;
         * use the DOMTokenList methods (`add`, `remove`, `toggle`, `replace`,
         * `contains`, `supports`) for finer-grained mutation.
         *
         * Returns `null` before `connectedCallback` has run.
         */
        get controlsList(): ControlsTokenList | null;
        set controlsList(value: string);
        /**
         * Resolves once the underlying MapLibre map has finished loading and
         * the initial view is applied — so a camera change made after it
         * (e.g. `zoomTo`) isn't overwritten by the authored `lat` / `lon` /
         * `zoom`, as MapML.js's synchronously-built map can't be either.
         */
        whenReady(): Promise<void>;
        /**
         * Resolves once every `<map-layer>` has settled (fulfilled or
         * rejected) and the map is ready (see {@link whenReady}). Ports
         * MapML.js's `whenLayersReady()`.
         */
        whenLayersReady(): Promise<PromiseSettledResult<void>[]>;
        /**
         * Limit the map's zoom range to its layers' combined range
         * (`extent.zoom`). Ports the body of MapML.js's `setMapMinAndMaxZoom`
         * (`src/mapml-viewer.js`), which runs once the layers are ready and
         * again on every `<map-layer>` add/remove. The renderer moves the
         * camera into the new range, as Leaflet's setters do.
         */
        "__#private@#setMapMinAndMaxZoom"(): void;
        /** {@link #setMapMinAndMaxZoom} once the layers are ready. */
        "__#private@#updateZoomRangeFromLayers"(): void;
        /**
         * Active locale for UI strings (context menu, control labels).
         *
         * Resolution mirrors MapML.js's `_setLocale`
         * (`src/mapml-viewer.js`): match the viewer against the CSS
         * `:lang()` selector for every bundled tag (`en`/`fr`/`ja`/`sv`/
         * `uk`), which automatically respects the `lang` attribute inherited
         * from `<html lang="…">` all the way down. Anything that doesn't
         * match a bundled tag (including `lang="browser-language"`) falls
         * through to `M.options.locale` — the browser-picked default or an
         * `<map-options>`-injected bundle.
         *
         * The getter re-reads on every access, so authors can swap
         * `M.options.locale` at runtime — though controls already mounted
         * won't relabel (matches MapML.js, which reads locale once per
         * install).
         */
        get locale(): Locale;
        /**
         * Reflected projection — value is one of {@link MapmlProjection}. As
         * MapML.js, setting it waits for the projection to be defined, then
         * sets the attribute; if none is, it reports `Undefined projection: …`
         * and leaves the viewer as it was.
         */
        get projection(): MapmlProjection;
        set projection(value: string);
        /**
         * Presentation / camera mode: `map` (default), `globe`, or `perspective`.
         * The getter resolves the effective view, folding the deprecated
         * `projection="GLOBE"` alias into `globe` and unknown values into `map`.
         *
         * Unlike the continuous {@link lat} / {@link lon} / {@link zoom} state
         * (reflected back on every `moveend`, so author writes are ignored),
         * `view` is a live mode selector like {@link projection}: assigning
         * `viewer.view = 'globe'` or `setAttribute('view', 'globe')` switches the
         * regime at runtime ({@link attributeChangedCallback}), seeding the target
         * view's default pitch. Use {@link setView} to change the view *and* the
         * camera (lat/lon/zoom/bearing/pitch) in a single call.
         */
        get view(): MapmlView;
        set view(value: string);
        /**
         * Camera rotation, in degrees. State reflection like {@link lat}: written
         * back on every `moveend` in tilt-capable views. Author writes after
         * connect are ignored — use {@link setView}.
         */
        get bearing(): number;
        set bearing(value: number | string);
        /** Camera tilt, in degrees. See {@link bearing}. */
        get pitch(): number;
        set pitch(value: number | string);
        /**
         * The element's computed width, in CSS pixels, as in MapML.js: author
         * CSS beats the `width` attribute, like `<img>`'s, so this can differ
         * from the attribute. The setter writes the attribute.
         */
        get width(): number;
        set width(value: number);
        /** The element's computed height, in CSS pixels; see {@link width}. */
        get height(): number;
        set height(value: number);
        /**
         * Latitude of the current map centre, in degrees. Getter returns the
         * numeric value of the `lat` attribute (0 when absent) — matching
         * MapML.js's `get lat()`.
         *
         * Setter mirrors MapML.js: assigning a falsy value is ignored;
         * assigning any truthy value writes it verbatim via `setAttribute`.
         * The moveend reflection ({@link #updateViewAttrs}) also goes through
         * this setter so all attribute writes share one code path.
         */
        get lat(): number;
        set lat(value: number | string);
        /** Longitude of the current map centre, in degrees. See {@link lat}. */
        get lon(): number;
        set lon(value: number | string);
        /**
         * Current map zoom level. Getter returns the numeric value of the
         * `zoom` attribute (0 when absent).
         *
         * Setter mirrors MapML.js exactly: values that don't `parseInt` to a
         * non-negative integer in `[0, 25]` are silently dropped. That means
         * fractional zooms (which MapLibre supports natively) are truncated
         * to their integer part when reflected — a deliberate choice, since
         * the MapML `zoom` axis is integer-only.
         */
        get zoom(): number;
        set zoom(value: number | string);
        /** Pan + zoom to the given geographic location and zoom level. */
        zoomTo(lat: number, lon: number, zoom: number): void;
        /**
         * Pan + zoom, also setting the camera `bearing` / `pitch`. Angles are
         * only honoured in tilt-capable views (`globe` / `perspective`); in
         * `map` view the renderer keeps the camera flat.
         */
        zoomTo(lat: number, lon: number, zoom: number, bearing: number, pitch: number): void;
        /**
         * Fit the map to a longitude/latitude box. Ports MapML.js's
         * `zoomToExtent`, i.e. Leaflet's `fitBounds`: the deepest whole zoom
         * level, within the map's zoom range, at which the box's projected
         * north-west to south-east corners fit in the map, centred on the
         * middle of its projected south-west and north-east corners.
         */
        zoomToExtent(west: number, south: number, east: number, north: number): void;
        /**
         * Programmatically drive the view + camera in one call. The `view`
         * selector is also settable on its own (live) via `viewer.view = …` /
         * `setAttribute('view', …)`; `bearing` / `pitch` remain write-once
         * attributes ({@link attributeChangedCallback} ignores author writes),
         * so this is the way to set those after connect.
         *
         * - `view` switches the presentation regime (`map` / `globe` /
         *   `perspective`) — its own projection + tilt locks are applied via
         *   {@link MapRenderer.applyViewMode}. Omit to keep the current view.
         * - `lat` / `lon` / `zoom` / `bearing` / `pitch` are each optional and
         *   default to the map's current value, so callers can nudge one axis
         *   without disturbing the rest.
         *
         * When switching *into* a tilt-capable view without an explicit
         * `pitch`, the view's default pitch (e.g. 60° for `perspective`) is
         * applied so the mode is visibly distinct. The resulting `moveend`
         * records a history entry carrying the new view + camera, so
         * back / forward / reload round-trip across views.
         */
        setView(options: {
            view?: MapmlView;
            lat?: number;
            lon?: number;
            zoom?: number;
            bearing?: number;
            pitch?: number;
        }): void;
        /**
         * One-shot geolocation. Ports MapML.js's `mapEl.locate(options)` in
         * `src/mapml-viewer.js`, which delegates to Leaflet's `map.locate`.
         *
         * MapLibre GL JS has no `map.locate` equivalent, so we call the
         * browser's `navigator.geolocation.getCurrentPosition` directly and
         * translate the result into the same DOM events MapML.js emits:
         *
         *   - `maplocationfound` — `detail: { latlng: { lat, lng }, accuracy }`
         *   - `locationerror`    — `detail: { error }`
         *
         * Options mirror the subset of Leaflet's locate-options MapML.js
         * honours:
         *   - `setView` (default `true`) — recentre the map on the fix.
         *   - `zoomTo` — MapML.js's alias for `setView`; wins when both are
         *     given (upstream deletes `setView` and rewrites it from `zoomTo`).
         *   - `maxZoom` (default `16`) — zoom level applied when recentring.
         *   - `enableHighAccuracy` / `timeout` / `maximumAge` — forwarded to
         *     `getCurrentPosition`.
         *
         * As MapML.js does, an active geolocate control is stopped first, so
         * the button goes back to "tracking off" and its watch stops following
         * the user.
         */
        locate(options?: {
            setView?: boolean;
            zoomTo?: boolean;
            maxZoom?: number;
            enableHighAccuracy?: boolean;
            timeout?: number;
            maximumAge?: number;
        }): void;
        /**
         * Open a new window / tab containing the viewer's captured markup
         * for the "View Source" affordance.
         *
         * The source is the snapshot taken by {@link connectedCallback} — so
         * pastes and other runtime mutations don't drift what the user
         * sees away from the original document.
         *
         * MapML.js's `viewSource()` blobs `outerHTML` verbatim (a single
         * long line). MapML-MapLibre pretty-prints it via
         * {@link prettyPrintMapml} so the tab shows a readable, indented
         * tree — the user still sees the same MapML, just formatted.
         *
         * Uses a `blob:` URL + `window.open` so the new tab has an isolated
         * origin (nothing on the source page can script into it). Called
         * from the map-level context menu's "View Source" item and its
         * `V` shortcut.
         */
        viewSource(): void;
        /**
         * Build a `<map-layer>` from GeoJSON and append it to this viewer.
         *
         * Mirrors MapML.js's `mapEl.geojson2mapml` (`src/mapml-viewer.js`).
         * Delegates the actual construction to the renderer-agnostic
         * {@link geojsonToMapmlLayer} helper; the wrapper only supplies the
         * viewer's projection as the default (when the caller didn't
         * override it via `options.projection`) and appends the result.
         * Its default label and property-table headings are in
         * `M.options.locale`, not this viewer's `locale`, as in MapML.js
         * (`Util.geojson2mapml`).
         *
         * @returns The appended `<map-layer>` element, so callers can chain
         *   further mutations (e.g. tweak the label, register listeners).
         */
        geojson2mapml(json: GeoJsonInput | string, options?: Geojson2MapmlOptions): HTMLElement;
        /**
         * MapML-flavoured `matchMedia`. Returns a live `MediaQueryList`-shaped
         * matcher augmented with map-specific features (`map-projection`,
         * `map-zoom`, `map-*-easting` / `map-*-northing`) plus `prefers-lang` (deprecated)
         * / `prefers-color-scheme` / `prefers-map-content`. See
         * [src/elements/matchMedia.ts](./matchMedia.ts) for the full feature
         * list and change-detection cadence. Mirrors MapML.js's
         * `HTMLMapmlViewerElement.prototype.matchMedia`.
         */
        matchMedia(query: string): MediaQueryList;
        /**
         * Define a custom projection (a TCRS) from a JSON template and return
         * its name, for `projection`, `<map-meta name="projection">` and
         * `<map-extent units>`. Ports MapML.js's `defineCustomProjection`; the
         * definition is global, as MapML.js's `M[name]`, so every viewer on the
         * page can use it. See {@link defineCustomTiledCrs}.
         */
        defineCustomProjection(jsonTemplate: string): string;
        /**
         * Resolves once `projection` names a defined projection (built in, or
         * defined with {@link defineCustomProjection}); rejects after 5 seconds.
         * Ports MapML.js's `whenProjectionDefined`, polling included.
         */
        whenProjectionDefined(projection: string): Promise<void>;
        "__#private@#applySizeAttribute"(name: "width" | "height"): void;
        /**
         * Apply a `width`/`height` attribute's size (`null`: the attribute was
         * removed). As in MapML.js `_changeWidth`, `<mapml-viewer>` writes it to
         * a `:host` rule of its own, which author CSS on the element overrides,
         * as it overrides an `<img>`'s attributes. Overridden by
         * `<map is="web-map">`, which, like MapML.js's, uses the inline style.
         */
        _applySize(name: "width" | "height", px: number | null): void;
        /**
         * Warn about a `projection` that names no MapML CRS; the viewer falls
         * back to `OSMTILE` (MapML.js `M.FALLBACK_PROJECTION`). MapML.js throws
         * `Undefined projection: …` from its `whenProjectionDefined` rejection.
         */
        "__#private@#warnIfBadProjection"(value: string): void;
        /**
         * Redraw the map in the CRS `projection` now names. Ports the
         * `projection` case of MapML.js's `attributeChangedCallback`
         * (`src/mapml-viewer.js`): keep the location and the scale (the zoom
         * nearest it, {@link nearestScaleZoom}), switch the map's CRS,
         * re-attach every `<map-layer>` so it rebuilds in the new CRS, wait
         * for them, re-apply the layers' zoom range and the view,
         * start the history over, rebuild the debug overlay, and only then
         * dispatch `map-projectionchange` — on a timer, so each extent's
         * `disabled` has settled by the time listeners read it. A value that
         * names no CRS (drawn as OSMTILE) or the projection already drawn
         * changes nothing and dispatches nothing, as in MapML.js.
         */
        "__#private@#switchProjection"(): Promise<void>;
        /**
         * `view` if the viewer's projection can draw it, else `map`. MapLibre's
         * globe draws Web Mercator tiles on a sphere; a projection registered
         * with `addProjection` (WGS84, CBMTILE, APSTILE) is flat only.
         */
        "__#private@#availableView"(view: MapmlView): MapmlView;
        /**
         * Resolve the effective {@link MapmlView} from the `view` attribute,
         * with two fallbacks:
         *   - An unknown `view` value warns and resolves to `map`.
         *   - When `view` is absent but the deprecated `projection="GLOBE"`
         *     alias is present, resolve to `globe` (with a soft note).
         */
        "__#private@#resolveInitialView"(): MapmlView;
        /** Registered `<map-layer>` children, in document order. */
        get layers(): readonly MapLayer[];
        /**
         * The multi-CRS extent envelope for the *currently visible* map
         * view, in the shape MapML.js exposes on `<mapml-viewer>.extent`.
         * See {@link MapmlExtent} in `src/core/crs.ts` for the field layout.
         *
         *   - `topLeft` / `bottomRight` are derived from MapLibre's
         *     `map.getBounds()` (GCRS lon/lat corners), projected to PCRS,
         *     then handed to {@link formatPcrsExtent} to fill in the
         *     per-zoom `tcrs` / `tilematrix` arrays.
         *   - `zoom.minZoom` / `zoom.maxZoom` aggregate across every
         *     registered `<map-layer>.extent.zoom`, or are the projection's
         *     whole range when no layer gives one.
         *
         * Returns `null` until the underlying MapLibre map is instantiated.
         */
        get extent(): MapmlExtent | null;
        registerLayer(layer: MapLayer): void;
        unregisterLayer(layer: MapLayer): void;
        /**
         * Schedule a `mapml:layerschanged` dispatch on the next microtask.
         * Multiple calls in the same synchronous block (e.g. during HTML-parser
         * insertion of a `<map-layer>` subtree, where the parent's connect fires
         * before the children have finished upgrading) coalesce into a single
         * event so consumers always observe the fully-settled DOM.
         */
        notifyLayersChanged(): void;
        /**
         * Register a `<map-link rel="query">` with the viewer's query-click
         * coordinator. Called from {@link MapLink}'s `#applyQuery` in place
         * of the previous per-link `map.on('click', ...)`.
         *
         * The coordinator maintains a single map-level `click` listener
         * that, on each click, walks the registered query links of the top
         * queryable layer in DOM order, filters by {@link MapLink.isVisible},
         * fires every matching link's fetch in parallel, and opens a *single* popup
         * with the concatenated features. This aggregation is the
         * behaviour authors expect when multiple queryable extents cover
         * the same click point \u2014 matches MapML.js's
         * `QueryHandler._query` which does the same across all templates
         * in the top queryable layer.
         *
         * Registration is idempotent; teardown flows through
         * {@link unregisterQueryLink}. The map click listener installs
         * lazily on the first registration and uninstalls on the last
         * un-registration so viewers with no query links don't pay the
         * cost of a global click listener.
         *
         * @internal Not part of the public custom-element API surface;
         * called by MapLink only.
         */
        registerQueryLink(link: MapLink): void;
        /**
         * Unregister a `<map-link rel="query">` from the coordinator.
         * Uninstalls the map click listener when the last link
         * unregisters. Called from {@link MapLink}'s `#teardown`.
         *
         * @internal Not part of the public custom-element API surface.
         */
        unregisterQueryLink(link: MapLink): void;
        /**
         * Push the licenses of the checked layers, in DOM order, into the
         * attribution control's standalone attributions. As in MapML.js
         * (`MapLayer.getAttribution`), a checked layer's license shows whatever
         * it draws: a query-only or inline-feature layer registers no MapLibre
         * source whose `attribution` would carry it. No-op until the control is
         * installed ({@link #installAttribution} re-syncs).
         *
         * @internal Called by {@link MapLayer} when its `checked` changes.
         */
        syncLayerAttributions(): void;
        "__#private@#installQueryClickListener"(): void;
        "__#private@#uninstallQueryClickListener"(): void;
        /**
         * Dispatch a map-canvas click across the registered query links of
         * the top queryable layer and open a single aggregated popup with
         * the merged results.
         *
         * Iteration walks that layer's `<map-link rel="query">`
         * descendants in document order (rather than the register-time
         * `#queryLinks` set, which doesn't preserve DOM order after
         * append/remove churn). Only registered links whose
         * {@link MapLink.queriesAt} holds for the click participate.
         * Failed fetches or empty
         * responses contribute zero features but don't abort the group;
         * `Promise.allSettled` matches MapML.js's `_query` semantics.
         *
         * The popup opens once with `features = [...link1, ...link2, ...]`
         * so the nav bar's `<` / `>` cycle through them all as `1/N`
         * where N is the sum across links.
         */
        "__#private@#handleQueryClick"(e: maplibregl.MapMouseEvent): Promise<void>;
        /**
         * Mount the `.mapml-crosshair` reticle inside the MapLibre map
         * container (sibling of the canvas) once the renderer is ready.
         * Wires the keyboard-focus tracker and layers-changed observer
         * that together drive {@link #updateCrosshairVisibility}.
         *
         * Called from {@link connectedCallback}; idempotent \u2014 subsequent
         * calls short-circuit when the reticle already exists.
         */
        "__#private@#installCrosshair"(): void;
        /**
         * Uninstall the crosshair reticle and its event listeners. Called
         * from {@link disconnectedCallback}.
         */
        "__#private@#uninstallCrosshair"(): void;
        /**
         * `focus` handler on the canvas. Reveals the crosshair as soon as
         * the map takes keyboard focus, so a Tab-in — or a programmatic
         * focus restore following a keyboard-driven popup dismissal or a
         * zoom-to-here link activation — immediately shows the reticle.
         * Suppressed when a `mousedown` on the same canvas just fired
         * (browsers dispatch `mousedown` before `focus` for a click on a
         * tabbable element, so mouse-triggered focus is filtered here).
         */
        "__#private@#onCanvasFocus": () => void;
        "__#private@#onCanvasKeyDown": (e: KeyboardEvent) => void;
        "__#private@#onCanvasKeyUp": () => void;
        "__#private@#onWindowKeyDown": () => void;
        "__#private@#onCanvasMouseDown": () => void;
        "__#private@#onCanvasBlur": () => void;
        /**
         * Toggle the reticle's `hidden` attribute based on the current
         * (keyboard-focus AND at-least-one-actively-queryable-link) state.
         *
         * The "queryable" check mirrors MapML.js's `layer.queryable()`:
         * a link contributes iff it's registered with the coordinator
         * (i.e. was ever successfully `#applyQuery`-ed), passes
         * {@link MapLink.isVisible} (has a tref, not disabled, its zoom /
         * bounds cover the current view), AND its owning `<map-extent>`
         * currently `renders` (both the extent and parent `<map-layer>`
         * are `checked` and the extent isn't `disabled`). This is the
         * same gate {@link #handleQueryClick} uses to decide which links
         * fire, so the reticle is exactly present when a keyboard query
         * would actually do something.
         */
        "__#private@#updateMapOutline"(): void;
        "__#private@#updateCrosshairVisibility": () => void;
        "__#private@#anyQueryLinkActive"(): boolean;
        /**
         * Fire a synthetic click at the map's current centre through the
         * viewer's query-click coordinator. Reuses the entire click \u2192
         * fetch \u2192 popup pipeline so a Space/Enter keyboard trigger is
         * indistinguishable (from the popup's perspective) from a mouse
         * click at the centre. Ports MapML.js's
         * `QueryHandler._queryTopLayerAtMapCenter`.
         */
        "__#private@#triggerKeyboardQuery"(originalEvent: KeyboardEvent): void;
        /**
         * Commit a `<map-layer>` reorder produced by drag-to-reorder in the
         * layer control. `newOrder` is the intended final DOM order (top of
         * the visible stack last, matching MapML.js's z-index convention).
         *
         * Behaviour, ported from MapML.js's mouse/touch drop handler in
         * `createLayerControlForLayer.js`:
         *   1. Each `<map-layer>` in the new order is re-appended to the
         *      viewer, tagged with `data-moving` first so its connect/
         *      disconnect callbacks (and its extents' and links') no-op —
         *      the renderer layers survive the DOM move intact.
         *   2. The viewer's cached `#layers` array is resorted by document
         *      position.
         *   3. Renderer layers owned by each `<map-layer>` are moved to the
         *      top of the MapLibre stack in the new DOM order. Because
         *      `moveLayer(id)` (no `beforeId`) inserts at the top, iterating
         *      DOM-bottom-to-top leaves the last-moved on top.
         *   4. `mapml:layerschanged` is dispatched so the layer control
         *      (and anyone else observing) rebuilds against the new order.
         */
        applyLayerReorder(newOrder: readonly MapLayer[]): void;
        /**
         * Commit a `<map-extent>` reorder within `owningLayer`. Same
         * mechanics as {@link applyLayerReorder} but scoped to the extents
         * of a single parent `<map-layer>`. Ports the drop handler from
         * MapML.js's `createLayerControlForExtent.js`.
         */
        applyExtentReorder(owningLayer: MapLayer, newOrder: readonly MapExtent[]): void;
        /** Resort `#layers` by document position, without mutating membership. */
        "__#private@#resortLayers"(): void;
        /** Number of entries currently in the history ring. */
        get historyLength(): number;
        /** Zero-based index of the active history entry, or -1 if empty. */
        get historyIndex(): number;
        /**
         * Rewind to the initial (oldest) history entry and reset the ring to
         * contain only that entry.
         */
        reload(): void;
        /** Move one step back through the history ring, if possible. */
        back(): void;
        /** Move one step forward through the history ring, if possible. */
        forward(): void;
        /**
         * Switch the presentation / camera regime to `view`: track the
         * resolved mode, reflect the `view` attribute, apply the renderer's
         * projection + tilt locks, and broadcast `mapml:viewchanged` so the
         * {@link ViewControl} (and any author listener) can update. No-op
         * when already in `view`.
         */
        "__#private@#applyView"(view: MapmlView): void;
        /**
         * Apply a snapshotted {@link HistoryEntry} to the map — the single
         * restore path used by {@link reload}, {@link back}, and
         * {@link forward}.
         *
         * Restores the full camera state: the `view` regime (projection +
         * tilt locks, via {@link MapRenderer.applyViewMode}) plus centre /
         * zoom / bearing / pitch. `projection` (the CRS) is captured on the
         * entry but not re-applied: a projection switch starts the history
         * over (see {@link #switchProjection}), so every entry is in the
         * projection on screen. The `view` camera regime is separate and *is*
         * restored.
         */
        "__#private@#applyHistoryEntry"(entry: HistoryEntry): void;
        /**
         * After MapLibre's first `load` fires, re-assert any authored view,
         * then prime the history ring with it as the first entry.
         */
        "__#private@#initialView"(): Promise<void>;
        "__#private@#captureCurrentView"(): HistoryEntry;
        /**
         * Reflect the map's current centre / zoom / camera back onto the
         * `lat` / `lon` / `zoom` / `bearing` / `pitch` attributes. Ports
         * MapML.js's `_updateMapCenter`, called from its `moveend` handler.
         *
         * Safe to write these attributes freely: {@link attributeChangedCallback}
         * short-circuits them (they're state reflection, not configuration),
         * so no re-entrance is possible.
         *
         * Writes go through the property setters, so MapML.js's parsing /
         * validation semantics apply — notably, fractional MapLibre zooms
         * are truncated to their integer part by {@link zoom}'s setter.
         * `bearing` / `pitch` are only reflected in tilt-capable views; in
         * `map` view they're pinned to 0 and left off the markup to keep it
         * clean.
         */
        "__#private@#updateViewAttrs"(): void;
        "__#private@#onZoomEnd": () => void;
        "__#private@#onMoveEnd": () => void;
        /**
         * Re-run every `<map-extent>`'s disabled check, then let each
         * `<map-layer>` re-tally. Fired on `moveend` (bounds may now
         * overlap / not overlap each extent's declared bounds; current zoom
         * may have entered / left a link's zoom range). Also called once
         * from {@link connectedCallback}'s post-load hook so the initial
         * view already flags any out-of-view extents.
         *
         * The extent's own `<map-input>` and `<map-meta>` don't change per
         * moveend, so `<map-extent>.extent` is stable across this call \u2014
         * only the *intersection* with `<mapml-viewer>.extent` changes. The
         * layer's tally is a pure function of its extents' disabled state,
         * so the layer control only rebuilds if at least one extent flipped
         * (via `notifyLayersChanged`'s coalescer).
         */
        "__#private@#revalidateDisabled": () => void;
        "__#private@#dispatchHistoryChanged"(): void;
        /**
         * Installs the attribution control. Called once from {@link connectedCallback};
         * lives outside {@link #createControls} so the `controls` attribute and
         * `controlslist` tokens can never hide it. Authors who forget
         * `<map-link rel="license">` still get haunted by the Maps for HTML
         * Community Group attribution in the compact popover.
         *
         * The `customAttribution` value is the Maps4HTML Community Group icon
         * (base64-inlined W3C-CG icon, mirrored from MapML.js's `AttributionButton.js`)
         * plus a link. MapLibre appends this to whatever the tile sources supply.
         */
        "__#private@#installAttribution"(): Promise<void>;
        /**
         * Create the map's controls, once per map. Ported from MapML.js
         * `_createControls` (`src/mapml-viewer.js`): every control is created
         * whatever the `controls` / `controlslist` attributes say, and those only
         * ever show or hide controls afterwards (see {@link #toggleControls}).
         * The one thing that decides whether a control exists is room: zoom,
         * reload and fullscreen are created only while they fit the map's height,
         * using MapML.js's per-control heights, so a default 300x150 map gets
         * zoom and reload but no fullscreen.
         *
         * Order matters: MapLibre stacks each position vertically in add order.
         */
        "__#private@#createControls"(): Promise<void>;
        /**
         * Show or hide the controls for the `controls` attribute, and update the
         * context menu's Toggle Controls item. Ported from MapML.js
         * `_toggleControls`, which runs after the controls are created and on
         * every `controlslist` change (a `controls` change calls
         * {@link #showControls} / {@link #hideControls} directly, so, as in
         * MapML.js, it leaves the menu item as it was).
         */
        "__#private@#toggleControls"(): void;
        /** Hide every control. Ported from MapML.js `_hideControls`. */
        "__#private@#hideControls"(): void;
        /**
         * Show the default controls, then apply the `controlslist` tokens: `no*`
         * tokens hide a default control, the others show an opt-in one. An empty
         * layer control stays hidden. Ported from MapML.js `_showControls`.
         */
        "__#private@#showControls"(): void;
        /**
         * Hide or show one control by setting or removing `hidden` on its element
         * and on each of that element's children, as MapML.js
         * `_setControlsVisibility` does. A control that wasn't created (no room
         * for it) is ignored.
         */
        "__#private@#setControlsVisibility"(key: ToggledControl, hide: boolean): void;
        /** The element MapLibre added to the map for a control, if any. */
        "__#private@#controlElement"(key: ToggledControl): HTMLElement | undefined;
        /**
         * Installs the map-level context menu. Sacred lifecycle: called once
         * from {@link connectedCallback}, torn down only on disconnect. Lives
         * outside {@link #createControls} because the menu itself is how the
         * user (via right-click, `Shift+F10`, or the ContextMenu key) or
         * shortcut (`T`) flips the `controls` attribute.
         *
         * Matches MapML.js, where the map's context menu is enabled at map
         * construction (`contextMenu: true`) and individual items are
         * enabled/disabled rather than the whole menu torn down.
         */
        "__#private@#installContextMenu"(): void;
        /**
         * Wire `dragover` + `drop` listeners on the viewer host so authors
         * (or their users) can drag a `<map-layer>` snippet, `<map-feature>`
         * snippet, absolute URL, or GeoJSON blob onto the map and have it
         * appended as a new layer. Ports the `_dropHandler` / `_dragoverHandler`
         * pair from `../MapML.js/src/mapml-viewer.js#_setUpEvents`.
         *
         * Behaviour (parity with MapML.js):
         *   - `dragover`: preventDefault + set `dropEffect = 'copy'` so the
         *     browser shows a "copy" cursor and actually delivers the drop
         *     (the default handler cancels drops on elements that aren't
         *     drop targets).
         *   - `drop`: preventDefault, pull `dataTransfer.getData('text')`,
         *     and hand it to {@link pasteToViewer} — same routing as the
         *     context-menu Paste item and Ctrl+V, so drop / paste / click-
         *     paste all support the same set of inputs.
         *
         * Both listeners are installed on the viewer host (not the shadow-
         * DOM container) so authors can drop anywhere on the map surface,
         * including into gaps between MapLibre-owned controls.
         */
        "__#private@#installDragDropHandlers"(): void;
        /**
         * Ctrl+V on the viewer pastes the clipboard as the map menu's Paste
         * does. Ports the `keydown` listener of MapML.js's
         * `src/mapml-viewer.js#_setUpEvents`; a key in a text field (the
         * search input) is left to that field.
         */
        "__#private@#installPasteKeyHandler"(): void;
        "__#private@#uninstallPasteKeyHandler"(): void;
        "__#private@#uninstallDragDropHandlers"(): void;
        /**
         * Mount the screen-reader live region used by
         * `M.options.announceMovement`. Ports the observable-DOM half of
         * `../MapML.js/src/mapml/handlers/AnnounceMovement.js` \u2014 the
         * actual per-moveend announcement logic lives in
         * {@link #announceMovement}, driven from {@link #onMoveEnd}.
         *
         * The `<output>` is appended to the viewer's shadow root as its
         * first `<output>` child so `shadowRoot.querySelector('output')`
         * returns this one (matching the upstream test selector); it sits
         * ahead of `MapmlScaleControl`'s own hidden output which lives
         * inside the MapLibre container. `role="status"` +
         * `aria-live="polite"` + `aria-atomic="true"` mirror the ARIA
         * shape MapML.js declares in `mapml.css` for
         * `.mapml-screen-reader-output`.
         */
        "__#private@#installAnnounceMovement"(): void;
        "__#private@#uninstallAnnounceMovement"(): void;
        /**
         * Compute the aggregate `<map-layer>` PCRS extent \u2014 union of
         * every registered layer's `extent.topLeft/bottomRight.pcrs`. Used
         * by {@link #announceMovement} to detect out-of-bounds moves so
         * they can be bounced back to the last in-bounds view.
         *
         * Returns `null` when no layer has a computable extent yet
         * (`viewer.extent` before any layer registers, or an empty viewer).
         * Ports the fold done by MapML.js's `AnnounceMovement.totalBounds`.
         */
        "__#private@#totalLayerPcrsBounds"(): PcrsBounds | null;
        /**
         * The view's PCRS bounds as {@link extent} gives them, without its
         * zoom range, which reads every layer's extent (and so can't be asked
         * for while a layer's content is still being parsed). `null` before
         * the map exists.
         */
        viewPcrsBounds(): PcrsBounds | null;
        /**
         * Compute the current map view's PCRS bounds. Mirrors the bounds
         * math in {@link MapmlViewer.extent}'s getter but returns just the
         * `PcrsBounds` needed for overlap testing.
         */
        "__#private@#currentViewPcrsBounds"(): PcrsBounds | null;
        /**
         * The view's PCRS bounds. Outside Web Mercator they are MapML.js's
         * `Util.pixelToPCRSBounds(map.getPixelBounds(), …)`: the centre plus
         * or minus half the viewport at the current resolution — a registered
         * MapLibre projection's `getBounds()` is the lng/lat box around the
         * viewport's corners, which in a conic or polar CRS is not the
         * viewport.
         *
         * A flat, unrotated OSMTILE map's (`viewer.extent`, `wrap: false`)
         * are the same box without the whole-pixel rounding, so that they
         * agree with where MapLibre draws, as they did when they came from
         * `getBounds()`; like MapML.js's, they may lie past the poles or the
         * antimeridian when the viewport does.
         *
         * Otherwise (`wrap: true`, or a globe / tilted / rotated view) OSMTILE
         * keeps MapLibre's `getBounds()`. MapLibre wraps the world when zoomed
         * out, reporting e.g. west < -180° for the visible world copies: with
         * `wrap: false` longitudes are clamped to [-180, 180] so
         * `viewer.extent` stays in the primary world; with `wrap: true` they
         * are left as reported (past the antimeridian, e.g. west 53, east
         * 263), which {@link #viewOverlapsLayers} compares with the layers'
         * world copies.
         */
        "__#private@#viewPcrsBounds"({ wrap }: {
            wrap: boolean;
        }): PcrsBounds | null;
        /**
         * Whether the view overlaps the layers' bounds or one of their world
         * copies. MapML.js's Leaflet map lets the centre longitude run on past
         * ±180 (a view centred at -202 still overlaps a layer at -146..-34),
         * where MapLibre wraps it (to +158, a view of 53..263); shifting the
         * layer bounds a world either way gives the same answer.
         */
        "__#private@#viewOverlapsLayers"(view: PcrsBounds, layers: PcrsBounds): boolean;
        /**
         * Update the screen-reader live region after a moveend. Called from
         * {@link #onMoveEnd} whenever `M.options.announceMovement` is on.
         *
         * Behaviour (parity with MapML.js's `AnnounceMovement.announceBounds`):
         *   - If the new view falls outside the aggregate layer bounds
         *     *or* the current zoom is below the layer minimum, bounce the
         *     map back to the previous history entry (`back()` + tail-pop)
         *     and announce the direction based on how the popped entry
         *     compared to the restored one (`amWestBound` / `amEastBound` /
         *     `amNorthBound` / `amSouthBound` / `amZoomedOut`).
         *   - Otherwise announce `"{amZoom} N"`. When zoom just entered
         *     the min or max zoom level (relative to the previous history
         *     entry), prefix with `amMinZoom` / `amMaxZoom` so the user
         *     hears "At minimum zoom level, zoom out disabled zoom level 0".
         *
         * `isDuplicate` distinguishes the clamped-to-min-zoom no-op case
         * (moveend fired but no entry pushed) from a real move. Duplicates
         * skip the bounce-back path but still re-announce the current zoom
         * with the min / max prefix if applicable.
         */
        "__#private@#announceMovement"(isDuplicate: boolean): void;
        /**
         * Install the `<map-caption>` observer. Watches this element's
         * subtree for caption additions/removals and text-content edits,
         * calling {@link #syncCaptionAriaLabel} on any change. Ports the
         * `mapCaptionObserver` behaviour from `../MapML.js/src/mapml-viewer.js`
         * plus the per-caption `MutationObserver` from `../MapML.js/src/map-caption.js`,
         * but consolidated onto the viewer so `<map-caption>` itself stays
         * a bare tag.
         *
         * Runs an initial sync in case captions were parsed before this
         * observer was hooked up (unlikely — `connectedCallback` fires
         * before children are attached — but harmless and cheap).
         */
        "__#private@#installCaptionObserver"(): void;
        /**
         * Reconcile our `aria-label` with the first `<map-caption>`
         * descendant. Rules (mirroring MapML.js):
         *
         *   - Adopt the first `<map-caption>` descendant only when
         *     aria-label is absent — never clobber an author-set value.
         *   - Once adopted, mirror text edits to the adopted caption onto
         *     aria-label.
         *   - When the adopted caption is removed, remove aria-label —
         *     don't re-elect a sibling caption (matches MapML.js's
         *     `mapCaptionObserver`, which watches for the original caption
         *     identity and clears the attribute when it disappears).
         *   - If the author sets aria-label out from under us (value
         *     differs from what we last wrote), release management and
         *     never touch aria-label again unless it's cleared.
         *
         * "First" means the first descendant in tree order — same as
         * MapML.js's `this.querySelector('map-caption')`. Nested captions
         * inside `<map-layer>` are eligible if they precede any top-level
         * caption, matching MapML.js.
         */
        "__#private@#syncCaptionAriaLabel"(): void;
        /**
         * Remove every control when the viewer disconnects (MapML.js
         * `_deleteControls`), so a re-attached viewer creates them afresh for
         * its new map.
         */
        "__#private@#uninstallControls"(): void;
        /**
         * Toggle MapLibre interaction handlers and the zoom-control buttons
         * based on whether the `static` attribute is present. Ports MapML.js's
         * `_toggleStatic` in `src/mapml-viewer.js`. Called from
         * {@link attributeChangedCallback} and once from {@link connectedCallback}
         * after the renderer is initialised so the initial attribute state is
         * honoured.
         *
         * `map.keyboard` is deliberately excluded: the renderer disables
         * MapLibre's stock keyboard handler for good (its Shift/Ctrl+Arrow
         * bindings tilt/rotate rather than pan) and the viewer owns keyboard
         * input via {@link #onCanvasKeyDown}. Re-enabling it here would make
         * the stock handler fire *alongside* ours (double zoom, phantom
         * pitch, wrong pan step), so keyboard is left untouched.
         */
        "__#private@#toggleStatic"(): void;
        /**
         * Fullscreen is for using the map, so a static map isn't static while
         * it is fullscreen. Leaving fullscreen brings back the state from
         * before. Ports MapML.js's `_staticForFullscreen` in
         * `src/mapml-viewer.js`. Fullscreen is read with `:fullscreen`, not
         * `document.fullscreenElement`, which is the outermost shadow host when
         * the viewer is in another element's shadow root.
         */
        "__#private@#staticForFullscreen"(): void;
        accessKey: string;
        readonly accessKeyLabel: string;
        autocapitalize: string;
        autocorrect: boolean;
        dir: string;
        draggable: boolean;
        hidden: boolean;
        inert: boolean;
        innerText: string;
        lang: string;
        readonly offsetHeight: number;
        readonly offsetLeft: number;
        readonly offsetParent: Element | null;
        readonly offsetTop: number;
        readonly offsetWidth: number;
        outerText: string;
        popover: string | null;
        spellcheck: boolean;
        title: string;
        translate: boolean;
        writingSuggestions: string;
        attachInternals(): ElementInternals;
        click(): void;
        hidePopover(): void;
        showPopover(): void;
        togglePopover(options?: boolean): boolean;
        addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
        addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
        removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
        removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
        readonly attributes: NamedNodeMap;
        get classList(): DOMTokenList;
        set classList(value: string);
        className: string;
        readonly clientHeight: number;
        readonly clientLeft: number;
        readonly clientTop: number;
        readonly clientWidth: number;
        readonly currentCSSZoom: number;
        id: string;
        innerHTML: string;
        readonly localName: string;
        readonly namespaceURI: string | null;
        onfullscreenchange: ((this: Element, ev: Event) => any) | null;
        onfullscreenerror: ((this: Element, ev: Event) => any) | null;
        outerHTML: string;
        readonly ownerDocument: Document;
        get part(): DOMTokenList;
        set part(value: string);
        readonly prefix: string | null;
        readonly scrollHeight: number;
        scrollLeft: number;
        scrollTop: number;
        readonly scrollWidth: number;
        readonly shadowRoot: ShadowRoot | null;
        slot: string;
        readonly tagName: string;
        attachShadow(init: ShadowRootInit): ShadowRoot;
        checkVisibility(options?: CheckVisibilityOptions): boolean;
        closest<K extends keyof HTMLElementTagNameMap>(selector: K): HTMLElementTagNameMap[K] | null;
        closest<K extends keyof SVGElementTagNameMap>(selector: K): SVGElementTagNameMap[K] | null;
        closest<K extends keyof MathMLElementTagNameMap>(selector: K): MathMLElementTagNameMap[K] | null;
        closest<E extends Element = Element>(selectors: string): E | null;
        computedStyleMap(): StylePropertyMapReadOnly;
        getAttribute(qualifiedName: string): string | null;
        getAttributeNS(namespace: string | null, localName: string): string | null;
        getAttributeNames(): string[];
        getAttributeNode(qualifiedName: string): Attr | null;
        getAttributeNodeNS(namespace: string | null, localName: string): Attr | null;
        getBoundingClientRect(): DOMRect;
        getClientRects(): DOMRectList;
        getElementsByClassName(classNames: string): HTMLCollectionOf<Element>;
        getElementsByTagName<K extends keyof HTMLElementTagNameMap>(qualifiedName: K): HTMLCollectionOf<HTMLElementTagNameMap[K]>;
        getElementsByTagName<K extends keyof SVGElementTagNameMap>(qualifiedName: K): HTMLCollectionOf<SVGElementTagNameMap[K]>;
        getElementsByTagName<K extends keyof MathMLElementTagNameMap>(qualifiedName: K): HTMLCollectionOf<MathMLElementTagNameMap[K]>;
        getElementsByTagName<K extends keyof HTMLElementDeprecatedTagNameMap>(qualifiedName: K): HTMLCollectionOf<HTMLElementDeprecatedTagNameMap[K]>;
        getElementsByTagName(qualifiedName: string): HTMLCollectionOf<Element>;
        getElementsByTagNameNS(namespaceURI: "http://www.w3.org/1999/xhtml", localName: string): HTMLCollectionOf<HTMLElement>;
        getElementsByTagNameNS(namespaceURI: "http://www.w3.org/2000/svg", localName: string): HTMLCollectionOf<SVGElement>;
        getElementsByTagNameNS(namespaceURI: "http://www.w3.org/1998/Math/MathML", localName: string): HTMLCollectionOf<MathMLElement>;
        getElementsByTagNameNS(namespace: string | null, localName: string): HTMLCollectionOf<Element>;
        getHTML(options?: GetHTMLOptions): string;
        hasAttribute(qualifiedName: string): boolean;
        hasAttributeNS(namespace: string | null, localName: string): boolean;
        hasAttributes(): boolean;
        hasPointerCapture(pointerId: number): boolean;
        insertAdjacentElement(where: InsertPosition, element: Element): Element | null;
        insertAdjacentHTML(position: InsertPosition, string: string): void;
        insertAdjacentText(where: InsertPosition, data: string): void;
        matches(selectors: string): boolean;
        releasePointerCapture(pointerId: number): void;
        removeAttribute(qualifiedName: string): void;
        removeAttributeNS(namespace: string | null, localName: string): void;
        removeAttributeNode(attr: Attr): Attr;
        requestFullscreen(options?: FullscreenOptions): Promise<void>;
        requestPointerLock(options?: PointerLockOptions): Promise<void>;
        scroll(options?: ScrollToOptions): void;
        scroll(x: number, y: number): void;
        scrollBy(options?: ScrollToOptions): void;
        scrollBy(x: number, y: number): void;
        scrollIntoView(arg?: boolean | ScrollIntoViewOptions): void;
        scrollTo(options?: ScrollToOptions): void;
        scrollTo(x: number, y: number): void;
        setAttribute(qualifiedName: string, value: string): void;
        setAttributeNS(namespace: string | null, qualifiedName: string, value: string): void;
        setAttributeNode(attr: Attr): Attr | null;
        setAttributeNodeNS(attr: Attr): Attr | null;
        setHTMLUnsafe(html: string): void;
        setPointerCapture(pointerId: number): void;
        toggleAttribute(qualifiedName: string, force?: boolean): boolean;
        webkitMatchesSelector(selectors: string): boolean;
        get textContent(): string;
        set textContent(value: string | null);
        readonly baseURI: string;
        readonly childNodes: NodeListOf<ChildNode>;
        readonly firstChild: ChildNode | null;
        readonly isConnected: boolean;
        readonly lastChild: ChildNode | null;
        readonly nextSibling: ChildNode | null;
        readonly nodeName: string;
        readonly nodeType: number;
        nodeValue: string | null;
        readonly parentElement: HTMLElement | null;
        readonly parentNode: ParentNode | null;
        readonly previousSibling: ChildNode | null;
        appendChild<T extends Node>(node: T): T;
        cloneNode(subtree?: boolean): Node;
        compareDocumentPosition(other: Node): number;
        contains(other: Node | null): boolean;
        getRootNode(options?: GetRootNodeOptions): Node;
        hasChildNodes(): boolean;
        insertBefore<T extends Node>(node: T, child: Node | null): T;
        isDefaultNamespace(namespace: string | null): boolean;
        isEqualNode(otherNode: Node | null): boolean;
        isSameNode(otherNode: Node | null): boolean;
        lookupNamespaceURI(prefix: string | null): string | null;
        lookupPrefix(namespace: string | null): string | null;
        normalize(): void;
        removeChild<T extends Node>(child: T): T;
        replaceChild<T extends Node>(node: Node, child: T): T;
        readonly ELEMENT_NODE: 1;
        readonly ATTRIBUTE_NODE: 2;
        readonly TEXT_NODE: 3;
        readonly CDATA_SECTION_NODE: 4;
        readonly ENTITY_REFERENCE_NODE: 5;
        readonly ENTITY_NODE: 6;
        readonly PROCESSING_INSTRUCTION_NODE: 7;
        readonly COMMENT_NODE: 8;
        readonly DOCUMENT_NODE: 9;
        readonly DOCUMENT_TYPE_NODE: 10;
        readonly DOCUMENT_FRAGMENT_NODE: 11;
        readonly NOTATION_NODE: 12;
        readonly DOCUMENT_POSITION_DISCONNECTED: 1;
        readonly DOCUMENT_POSITION_PRECEDING: 2;
        readonly DOCUMENT_POSITION_FOLLOWING: 4;
        readonly DOCUMENT_POSITION_CONTAINS: 8;
        readonly DOCUMENT_POSITION_CONTAINED_BY: 16;
        readonly DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC: 32;
        dispatchEvent(event: Event): boolean;
        ariaActiveDescendantElement: Element | null;
        ariaAtomic: string | null;
        ariaAutoComplete: string | null;
        ariaBrailleLabel: string | null;
        ariaBrailleRoleDescription: string | null;
        ariaBusy: string | null;
        ariaChecked: string | null;
        ariaColCount: string | null;
        ariaColIndex: string | null;
        ariaColIndexText: string | null;
        ariaColSpan: string | null;
        ariaControlsElements: ReadonlyArray<Element> | null;
        ariaCurrent: string | null;
        ariaDescribedByElements: ReadonlyArray<Element> | null;
        ariaDescription: string | null;
        ariaDetailsElements: ReadonlyArray<Element> | null;
        ariaDisabled: string | null;
        ariaErrorMessageElements: ReadonlyArray<Element> | null;
        ariaExpanded: string | null;
        ariaFlowToElements: ReadonlyArray<Element> | null;
        ariaHasPopup: string | null;
        ariaHidden: string | null;
        ariaInvalid: string | null;
        ariaKeyShortcuts: string | null;
        ariaLabel: string | null;
        ariaLabelledByElements: ReadonlyArray<Element> | null;
        ariaLevel: string | null;
        ariaLive: string | null;
        ariaModal: string | null;
        ariaMultiLine: string | null;
        ariaMultiSelectable: string | null;
        ariaOrientation: string | null;
        ariaOwnsElements: ReadonlyArray<Element> | null;
        ariaPlaceholder: string | null;
        ariaPosInSet: string | null;
        ariaPressed: string | null;
        ariaReadOnly: string | null;
        ariaRelevant: string | null;
        ariaRequired: string | null;
        ariaRoleDescription: string | null;
        ariaRowCount: string | null;
        ariaRowIndex: string | null;
        ariaRowIndexText: string | null;
        ariaRowSpan: string | null;
        ariaSelected: string | null;
        ariaSetSize: string | null;
        ariaSort: string | null;
        ariaValueMax: string | null;
        ariaValueMin: string | null;
        ariaValueNow: string | null;
        ariaValueText: string | null;
        role: string | null;
        animate(keyframes: Keyframe[] | PropertyIndexedKeyframes | null, options?: number | KeyframeAnimationOptions): Animation;
        getAnimations(options?: GetAnimationsOptions): Animation[];
        after(...nodes: (Node | string)[]): void;
        before(...nodes: (Node | string)[]): void;
        remove(): void;
        replaceWith(...nodes: (Node | string)[]): void;
        readonly nextElementSibling: Element | null;
        readonly previousElementSibling: Element | null;
        readonly childElementCount: number;
        readonly children: HTMLCollection;
        readonly firstElementChild: Element | null;
        readonly lastElementChild: Element | null;
        append(...nodes: (Node | string)[]): void;
        prepend(...nodes: (Node | string)[]): void;
        querySelector<K extends keyof HTMLElementTagNameMap>(selectors: K): HTMLElementTagNameMap[K] | null;
        querySelector<K extends keyof SVGElementTagNameMap>(selectors: K): SVGElementTagNameMap[K] | null;
        querySelector<K extends keyof MathMLElementTagNameMap>(selectors: K): MathMLElementTagNameMap[K] | null;
        querySelector<K extends keyof HTMLElementDeprecatedTagNameMap>(selectors: K): HTMLElementDeprecatedTagNameMap[K] | null;
        querySelector<E extends Element = Element>(selectors: string): E | null;
        querySelectorAll<K extends keyof HTMLElementTagNameMap>(selectors: K): NodeListOf<HTMLElementTagNameMap[K]>;
        querySelectorAll<K extends keyof SVGElementTagNameMap>(selectors: K): NodeListOf<SVGElementTagNameMap[K]>;
        querySelectorAll<K extends keyof MathMLElementTagNameMap>(selectors: K): NodeListOf<MathMLElementTagNameMap[K]>;
        querySelectorAll<K extends keyof HTMLElementDeprecatedTagNameMap>(selectors: K): NodeListOf<HTMLElementDeprecatedTagNameMap[K]>;
        querySelectorAll<E extends Element = Element>(selectors: string): NodeListOf<E>;
        replaceChildren(...nodes: (Node | string)[]): void;
        readonly assignedSlot: HTMLSlotElement | null;
        readonly attributeStyleMap: StylePropertyMap;
        get style(): CSSStyleDeclaration;
        set style(cssText: string);
        contentEditable: string;
        enterKeyHint: string;
        inputMode: string;
        readonly isContentEditable: boolean;
        onabort: ((this: GlobalEventHandlers, ev: UIEvent) => any) | null;
        onanimationcancel: ((this: GlobalEventHandlers, ev: AnimationEvent) => any) | null;
        onanimationend: ((this: GlobalEventHandlers, ev: AnimationEvent) => any) | null;
        onanimationiteration: ((this: GlobalEventHandlers, ev: AnimationEvent) => any) | null;
        onanimationstart: ((this: GlobalEventHandlers, ev: AnimationEvent) => any) | null;
        onauxclick: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onbeforeinput: ((this: GlobalEventHandlers, ev: InputEvent) => any) | null;
        onbeforematch: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onbeforetoggle: ((this: GlobalEventHandlers, ev: ToggleEvent) => any) | null;
        onblur: ((this: GlobalEventHandlers, ev: FocusEvent) => any) | null;
        oncancel: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncanplay: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncanplaythrough: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onchange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onclick: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onclose: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncontextlost: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncontextmenu: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        oncontextrestored: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncopy: ((this: GlobalEventHandlers, ev: ClipboardEvent) => any) | null;
        oncuechange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oncut: ((this: GlobalEventHandlers, ev: ClipboardEvent) => any) | null;
        ondblclick: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        ondrag: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondragend: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondragenter: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondragleave: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondragover: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondragstart: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondrop: ((this: GlobalEventHandlers, ev: DragEvent) => any) | null;
        ondurationchange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onemptied: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onended: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onerror: OnErrorEventHandler;
        onfocus: ((this: GlobalEventHandlers, ev: FocusEvent) => any) | null;
        onformdata: ((this: GlobalEventHandlers, ev: FormDataEvent) => any) | null;
        ongotpointercapture: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        oninput: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        oninvalid: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onkeydown: ((this: GlobalEventHandlers, ev: KeyboardEvent) => any) | null;
        onkeypress: ((this: GlobalEventHandlers, ev: KeyboardEvent) => any) | null;
        onkeyup: ((this: GlobalEventHandlers, ev: KeyboardEvent) => any) | null;
        onload: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onloadeddata: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onloadedmetadata: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onloadstart: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onlostpointercapture: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onmousedown: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmouseenter: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmouseleave: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmousemove: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmouseout: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmouseover: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onmouseup: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null;
        onpaste: ((this: GlobalEventHandlers, ev: ClipboardEvent) => any) | null;
        onpause: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onplay: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onplaying: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onpointercancel: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerdown: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerenter: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerleave: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointermove: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerout: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerover: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onpointerrawupdate: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onpointerup: ((this: GlobalEventHandlers, ev: PointerEvent) => any) | null;
        onprogress: ((this: GlobalEventHandlers, ev: ProgressEvent) => any) | null;
        onratechange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onreset: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onresize: ((this: GlobalEventHandlers, ev: UIEvent) => any) | null;
        onscroll: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onscrollend: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onsecuritypolicyviolation: ((this: GlobalEventHandlers, ev: SecurityPolicyViolationEvent) => any) | null;
        onseeked: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onseeking: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onselect: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onselectionchange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onselectstart: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onslotchange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onstalled: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onsubmit: ((this: GlobalEventHandlers, ev: SubmitEvent) => any) | null;
        onsuspend: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        ontimeupdate: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        ontoggle: ((this: GlobalEventHandlers, ev: ToggleEvent) => any) | null;
        ontouchcancel?: ((this: GlobalEventHandlers, ev: TouchEvent) => any) | null | undefined;
        ontouchend?: ((this: GlobalEventHandlers, ev: TouchEvent) => any) | null | undefined;
        ontouchmove?: ((this: GlobalEventHandlers, ev: TouchEvent) => any) | null | undefined;
        ontouchstart?: ((this: GlobalEventHandlers, ev: TouchEvent) => any) | null | undefined;
        ontransitioncancel: ((this: GlobalEventHandlers, ev: TransitionEvent) => any) | null;
        ontransitionend: ((this: GlobalEventHandlers, ev: TransitionEvent) => any) | null;
        ontransitionrun: ((this: GlobalEventHandlers, ev: TransitionEvent) => any) | null;
        ontransitionstart: ((this: GlobalEventHandlers, ev: TransitionEvent) => any) | null;
        onvolumechange: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwaiting: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwebkitanimationend: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwebkitanimationiteration: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwebkitanimationstart: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwebkittransitionend: ((this: GlobalEventHandlers, ev: Event) => any) | null;
        onwheel: ((this: GlobalEventHandlers, ev: WheelEvent) => any) | null;
        autofocus: boolean;
        readonly dataset: DOMStringMap;
        nonce?: string;
        tabIndex: number;
        blur(): void;
        focus(options?: FocusOptions): void;
    };
    readonly observedAttributes: readonly ["lat", "lon", "zoom", "bearing", "pitch", "view", "projection", "controls", "controlslist", "width", "height", "static", "featureindex"];
    readonly HISTORY_LIMIT: 64;
} & {
    new (): HTMLElement;
    prototype: HTMLElement;
};
/** `<mapml-viewer>` — the autonomous custom element viewer. */
export declare class MapmlViewer extends MapmlViewer_base {
}
/**
 * Structural type of any MapML viewer host element. `<map is="web-map">`
 * is a different mixin instantiation, so it is not a `MapmlViewer`
 * subclass — but it is structurally identical (TypeScript treats the
 * mixin's `#private` brand as shared across instantiations), which is
 * why every consumer can keep typing its viewer as {@link MapmlViewer}.
 */
export type MapmlViewerElement = InstanceType<typeof MapmlViewer>;
export interface ControlsBag {
    nav?: maplibregl.NavigationControl;
    reload?: ReloadButton;
    fullscreen?: maplibregl.FullscreenControl;
    layerControl?: LayerControl;
    compass?: CompassControl;
    viewControl?: ViewControl;
    staticControl?: StaticControl;
    featureIndexControl?: FeatureIndexControl;
    scale?: MapmlScaleControl;
    geolocate?: MapmlGeolocateControl;
    layerContextMenu?: LayerContextMenu;
    search?: MapmlSearchControl;
}
export interface HistoryEntry {
    center: [number, number];
    zoom: number;
    bearing: number;
    pitch: number;
    view: MapmlView;
    projection: MapmlProjection;
}
export {};
//# sourceMappingURL=mapml-viewer.d.ts.map