/**
 * Stylesheet for the {@link DebugOverlay} coordinate panel.
 *
 * Ported from MapML.js's `mapml.css` debug-mode rules (`.mapml-debug*`).
 * The panel is a `<table>` mounted inside the MapLibre map container,
 * *before* the `.maplibregl-control-container` so it stacks below the
 * Coordinates are rendered as `<tr>` rows updated on `mousemove`. The
 * tile grid is a container of positioned `.mapml-debug-tile` divs
 * (one per visible OSMTILE tile), and the layer bounding boxes are
 * GeoJSON line / fill / circle layers that need no CSS.
 */
export declare const debugOverlayCss = "\n.mapml-debug {\n  contain: content;\n  max-height: 100%;\n  max-width: 100%;\n  border-radius: 4px;\n  padding: 5px 10px;\n  background-color: #fff;\n  cursor: default;\n  /* Sit above MapLibre's control wells (z-index:2) so the coordinate\n     panel is not overwritten by the scale bar / attribution, matching\n     MapML.js. The full-map tile grid stays low (z-index:0) so it never\n     obscures popups. */\n  z-index: 3;\n  position: absolute;\n  display: block;\n  top: auto;\n  right: 5px;\n  bottom: 5px;\n  left: 5px;\n  width: fit-content;\n  font: inherit;\n  pointer-events: none;\n}\n\n.mapml-debug-banner {\n  font-weight: bold;\n  text-transform: uppercase;\n  display: inline-block;\n  text-align: left;\n  line-height: 2;\n}\n\n.mapml-debug-panel {\n  font-family: monospace;\n}\n\n.mapml-debug-coordinates {\n  padding-left: 4px;\n  padding-right: 4px;\n}\n\n.mapml-debug,\n.mapml-debug * {\n  border-collapse: collapse;\n  border-spacing: 0;\n}\n\n.mapml-debug-coordinates:empty {\n  display: none;\n}\n\n.mapml-debug-coordinates > * {\n  display: inline;\n}\n\n.mapml-debug-grid {\n  position: absolute;\n  inset: 0;\n  overflow: hidden;\n  pointer-events: none;\n  /* See .mapml-debug: stay below the later-appended feature popup. */\n  z-index: 0;\n  font-family: monospace;\n  color: #f00;\n}\n\n.mapml-debug-tile {\n  position: absolute;\n  box-sizing: border-box;\n  outline: 1px dashed red;\n  text-indent: 6px;\n  line-height: 1.8;\n  white-space: nowrap;\n}\n";
//# sourceMappingURL=debugOverlay.css.d.ts.map