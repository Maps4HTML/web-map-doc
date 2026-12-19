/**
 * Stylesheet for the {@link FeatureIndexControl} top-right button.
 *
 * Sizes the button to match the rest of our controls (40×40 with a 24px
 * glyph, per `viewControl.css` / `staticControl.css`). The glyph is an inline
 * SVG drawn in the button's `color`, so the disabled state greys it the way
 * MapML.js greys its disabled buttons.
 */
export declare const featureIndexControlCss = "\n.mapml-feature-index-button button.mapml-button {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 40px;\n  height: 40px;\n  padding: 0;\n  color: #333;\n}\n\n/* MapML.js's disabled button: a #bbb glyph on #f4f4f4 (mapml.css). Disabled\n   only when the user's preference sets the index, which the map can't\n   change. */\n.mapml-feature-index-button button.mapml-button[aria-disabled='true'],\n.mapml-feature-index-button button.mapml-button[aria-disabled='true']:hover {\n  cursor: not-allowed;\n  color: #bbb;\n  background-color: #f4f4f4;\n}\n\n.mapml-feature-index-button .mapml-feature-index-button-icon {\n  display: block;\n  width: 24px;\n  height: 24px;\n}\n";
//# sourceMappingURL=featureIndexControl.css.d.ts.map