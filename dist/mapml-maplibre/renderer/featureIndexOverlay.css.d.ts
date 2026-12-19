/**
 * Stylesheet for the {@link FeatureIndexOverlay} — the feature-index
 * accessibility overlay (a centred reticle box + an `aria-live` `<output>`
 * listing the features that overlap the reticle, numbered `1`..`7` with
 * `8`/`9` paging).
 *
 * Ported from MapML.js's `src/mapml.css` ("Feature Index" section). Sizes
 * and positions are kept 1:1 so the overlay looks identical across
 * renderers; positions are relative to the map container the overlay
 * appends its reticle box + `<output>` into.
 *
 * Injected into the viewer's shadow styles alongside the other control
 * stylesheets.
 */
export declare const featureIndexOverlayCss = "\n.mapml-feature-index-box {\n  margin: -8% 0 0 -8%;\n  width: 16%;\n  left: 50%;\n  top: 50%;\n  position: absolute;\n  z-index: 10000;\n  outline: 2px solid #fff;\n  pointer-events: none;\n}\n\n.mapml-feature-index-box:after {\n  display: block;\n  content: '';\n  padding-top: 100%;\n}\n\n.mapml-feature-index-box > svg {\n  position: absolute;\n  width: 100%;\n  height: 100%;\n}\n\n.mapml-feature-index {\n  outline: 1px solid #000000;\n  contain: content;\n  border-radius: 4px;\n  background-color: #fff;\n  cursor: default;\n  z-index: 1000;\n  position: absolute;\n  top: auto;\n  left: 50%;\n  transform: translateX(-50%);\n  bottom: 30px;\n  padding-top: 5px;\n  height: 92px;\n  width: 450px;\n  font-size: 16px;\n}\n\n/* Size the results menu to the map's width, as MapML.js's container queries\n   do. MapML.js declares the container on .leaflet-container; here it is the\n   map container. Below 650px the menu tracks the map's width; below 390px it\n   also lifts clear of the centred reticle. */\n.container {\n  container-type: inline-size;\n  container-name: mapmlviewer;\n}\n\n@container mapmlviewer (max-width: 650px) {\n  .mapml-feature-index {\n    width: 70cqw;\n  }\n}\n\n@container mapmlviewer (max-width: 390px) {\n  .mapml-feature-index {\n    bottom: 100px;\n  }\n}\n\n.mapml-feature-index-content > span {\n  width: 140px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  display: inline-block;\n  padding-left: 5px;\n  padding-right: 5px;\n}\n\n.mapml-feature-index-content > span > kbd {\n  background-color: lightgrey;\n  padding-right: 4px;\n  padding-left: 4px;\n  border-radius: 4px;\n}\n\n/* The trailing \", \" node is a screen-reader-only auditory pause. */\n.mapml-feature-index-content > span > span {\n  clip: rect(0 0 0 0);\n  clip-path: inset(50%);\n  height: 1px;\n  overflow: hidden;\n  position: absolute;\n  white-space: nowrap;\n  width: 1px;\n}\n\n/* Hides the aria-live output from sighted users while keeping it in the\n * accessibility tree (screen readers still announce its contents). */\n.mapml-feature-index.mapml-screen-reader-output {\n  clip: rect(0 0 0 0);\n  clip-path: inset(50%);\n  height: 1px;\n  overflow: hidden;\n  position: absolute;\n  white-space: nowrap;\n  width: 1px;\n}\n";
//# sourceMappingURL=featureIndexOverlay.css.d.ts.map