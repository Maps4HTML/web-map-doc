---
id: link
title: "<map-link>"
slug: /elements/link/
---

The `<map-link>` element is an extended HTML `link` element, for use in Web 
maps.  Most of the extensions center on proposed new values of the `rel` attribute.

`<map-link>` has several uses:

- include layer data attribution / licensing links in the bottom right-hand corner of the map
- provide links to different styles of the layer, via `style` and `self` rel values. These links are rendered as user affordances, and can be used to switch, for example, from satellite to map view of a layer.
- provide links to alternate projections for a layer, via the `alternate` rel value, in conjunction with the `projection="..."` attribute. Such links are automatically followed by the polyfill when appropriate.
- provide alternatives in different languages, via the [`hreflang`](#hreflang) attribute: the polyfill selects the one in the map's language.
- provide a URL template that is processed and converted to a URL and fetched by the polyfill, each time the map requires new content to render, such as a tile, via the `tile`, `image`, `feature` and `query` rel values, in conjunction with the `tref="..."` attribute. Such links are automatically created and followed / imported when appropriate.
- include links to legend graphics for a layer.  Currently such links are rendered as hyperlinks, not as graphics.
- provide links to CSS and pmtiles stylesheets via the `stylesheet` rel value, which are imported by the polyfill automatically.
- links provide URL templates (in the `tref` attribute) for georeferenced search endpoints via the `search` rel value, and for typeahead/autocomplete via the `suggestions` rel value.  These links power the [search control](../../user-guide/search) when it is [enabled](../mapml-viewer/#controlslist) on the viewer.

<!-- demo / example -->
<iframe src="../../../demo/map-link-demo/" title="MapML Demo" height="410" width="100%" scrolling="no" frameBorder="0"></iframe>


## Attributes

### `rel`

The `rel` attribute designates the type of resource that is linked to. MapML 
defines several uses of existing and new `rel` keyword values.

| Value         | Description                                          	  |
|--------------	|--------------------------------------------------------	|
| `license`       | The `href` value links to a license description resource for the layer. The `title` attribute is used as the text to display for the link. The hyperlink is presented in the attribution control, at the lower right corner of the map viewport.
| `alternate`     | The `alternate` rel value is used with the `projection` attribute to provide the link to an equivalent layer resource in a different projection than that provided by the current resource.  This can be very useful for providing an author-friendly experience, where a map document may be added as a layer to a map that declares a different projection than that of the layer.  The polyfill will automatically "redirect" to the alternate projection document that matches that of the map. With the [`hreflang`](#hreflang) attribute, it links to an equivalent layer resource in another language, and the polyfill loads the one in the map's language. |
| `self`       | The `self style` (or `style self`) link rel indicates that the current document is one of a set of named alternate styles for a layer.  Other members of the set are `<map-link>` elements tagged with the `style` link relation. Other members of the set of alternate / different styles for the layer are presented to the user as a set of mutually exclusive choices.  User selection of one of the choices replaces the current layer entirely. |
| `style`      | The `style` link relation by itself designates that link as an alternate or different style of the current layer style. This is often used to switch between, for example, satellite and cartographic views of the same layer. When used in conjunction with the `self` link relation, i.e. `rel="self style"`, the current document is identified as a member of the set of alternate styles, and is selected in the layer control affordance for changing styles. |
| `tile`       | This link relation is used in conjunction with the `tref="..."` attribute to define a URL template that identifies native (server) tile resources. Can be used in conjunction with the `type="..."` attribute to indicate the media type of the remote resource, for example: `type="text/mapml"` tells the polyfill to parse and render the fetched resource as map feature content. This link relation is used with standard Web Map Tile Services (WMTS), and its non-standard equivalents. |
| `image`      | The `image` link relation is used similarly to the `tile` link relation, except it tells the polyfill that the remote resources to be fetched are images that will be trimmed (by the server) to exactly match the width and height of the map viewport.  This link relation is used with standard Web Map Services (WMS) and its non-standard equivalents. |
| `features`    | The `features` link relation tells the polyfill to parse and render the fetched resource as map feature content. |
| ~~`zoomin`~~     | Deprecated. Use the `map-zoom` [map media feature](#media) instead. |
| ~~`zoomout`~~    | Deprecated. Use the `map-zoom` map media feature instead.  |
| `legend`     | The `legend` link relation designates a link to metadata, typically an image, describing the symbology used by the current layer.  Currently, the polyfill creates a hyperlink for the label of the layer in the layer control, which opens in a new browsing context. |
| `query`      | The `query` link relation is used in combination with the `tref="..."` attribute to establish a URL template that composes a map query URL based on user map gestures such as click or touch. These URLs are fetched and the response presented on top of the map as a popup. Such queries can return text/html or text/mapml responses. In the latter case, the response may contain more than one feature, in which case a 'paged' popup is generated, allowing the user to cycle through the features' individual metadata. |
| `stylesheet` | The link imports a CSS or [pmtiles](../../user-guide/creating-styles) stylesheet from the `href` value. |
| `search`     | The `tref` attribute contains a URL template for a georeferenced search endpoint. The `tref` attribute must contain a `{searchTerms}` variable reference that is substituted with the user's query. Only the first `search` link per layer is used. A layer must provide a `search` link for the search control to become enabled. See [Search](../../user-guide/search). |
| `suggestions` | The `tref` attribute contains a URL template for a typeahead / autocomplete endpoint. Uses the same `{searchTerms}` substitution as `search`. A suggestions link is optional but recommended: when present, results appear as the user types (debounced). Only the first `suggestions` link per layer is used. See [Search](../../user-guide/search). |


---

### `type`

The `type` attribute defines the expected 
[MIME media type](https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_types) 
of the remote resource. Depending on the [`rel` value](#rel), the `type` may play a significant role in determining
the polyfill behaviour.

Supported values of `type` and function

| Value         | Description                                          	  |
|--------------	|--------------------------------------------------------	|
| `text/mapml`  | Use in combination with `rel=tile` or `rel=features`, where `tref` refers to a MapML formated data source, often [GeoServer](https://docs.geoserver.org/latest/en/user/extensions/mapml/index.html) or other spatial content management system.|
| `text/mapml` | Use in combination with `rel=self`, `rel=style` and `rel="self style"`, where `href` refers to an alternate or current style of the current MapML document. Supported by [GeoServer](https://docs.geoserver.org/latest/en/user/extensions/mapml/installation.html#styles), but can be readily created in static (remote-only) MapML documents| 
| `image/*` | Use in combination with `rel=image` and `rel=tile` to load full-viewport map images and image tiles, respectively, when `tref` refers to an image-based data source, such as any Web Map Service or Web Map Tile Service. See [Mozilla Developer Network](https://developer.mozilla.org/en-US/docs/Web/Media/Formats/Image_types) for a list of supported types.|
| `application/pmtiles` | Use in combination with `rel=tile`, where `tref` refers to [pmtiles format](https://docs.protomaps.com/pmtiles/) or map resources. * | 
| `application/pmtiles+stylesheet` | Use in combination with `rel=stylesheet`, where `href` refers to a JavaScript module structured in a specific way. * |
| `application/vnd.mapbox-vector-tile` | Use in combination with `rel=tile`, where `tref` refers to a [Mapbox Vector Tiles](https://github.com/mapbox/vector-tile-spec)-format so-called "\{z}\{x}\{y}" [Web Map Tile Service](https://docs.geoserver.org/latest/en/user/extensions/vectortiles/tutorial.html) or [API](https://protomaps.com/other). * |

\* see [Using mvt styles](../../user-guide/using-styles) for details on how to use these `type` values

---
### `title`

The `title` of the linked resource is usually rendered or presented to the user, 
for example, the `<map-link rel="license" title="Copyright FooBar Inc.">` link
is rendered as a hyperlink in the attribution control entry for the current 
layer.

---
### `href`

The `href` of a `<map-link>` must be a URL value of a resource that can be fetched. 
The URL can be absolute or relative.

---
### `disabled`

The read-write `disabled` boolean attribute works with `<map-link rel=stylesheet>` and 
`<map-link rel="tile | image | features | query">`.  When set, it disables and
unloads the stylesheet or map content as applicable.  The read-only `disabled` 
attribute of the `<map-layer>` and `<map-extent>` elements is updated to reflect
the new calculated visibility of the `<map-layer>` or `<map-extent>`. When the 
`disabled` attribute is removed, the linked CSS stylesheet or map content is loaded. 
If the layer and extent content that is loaded is visible, the `<map-layer>` or `<map-extent>` 
`disabled` attribute is removed accordingly.

---

### `hreflang`

The [language](https://datatracker.ietf.org/doc/html/rfc5646) of the linked
resource, e.g. `en`, `fr` or `fr-CA`. Use it to offer the same resource in
several languages: the polyfill uses only the one in the language that matches
the map's language best.

- `<map-link>`s with the same `rel` (e.g. `stylesheet`, `tile`, `image`,
  `features`, `query` or `license`) and an `hreflang`, in the same parent, are
  alternatives: only those whose `hreflang` best matches the map's language
  are enabled; the others are [`disabled`](#disabled). A `<map-link>` without
  `hreflang` is not one of the alternatives, and is always used.
- `<map-link rel="alternate" hreflang="..." href="...">`s in a layer link
  documents that are the layer in other languages: the layer loads the one in
  the map's language. A document should list itself among them, as HTML pages
  do with `<link rel="alternate" hreflang>`, so that its own language is
  known (failing that, it is its layer's
  [`srclang`](../layer#srclang)).

In a page, prefer listing the versions of a layer in different languages as
`<map-layer>`s, with [`srclang`](../layer#srclang), or `lang` for inline
content: the map then fetches only the one it uses. A document's
`rel="alternate"` links are for where there is no page to list them: a MapML
document opened on its own, a layer added by its URL, or a page that links
one URL and lets the document's publisher provide its translations.

The map's language is French or English when the `<mapml-viewer>` or one of
its ancestors (e.g. `<html>`) has `lang="fr"` or `lang="en"`, the languages
the map's controls are available in. Otherwise it is your browser's language:
the one the [MapML extension](../../extension/features) provides, else your
browser's preferred language, else English. The best match is the same language tag, or its prefix (`fr` for
`fr-CA`), or another tag of the same language (`fr-FR` for `fr-CA`); failing
that, `hreflang="x-default"`, then English (`en`), then the first of the
alternatives. `x-default` isn't a language: it marks the alternative to use
when none is in the map's language, a convention that comes from
[Google Search](https://developers.google.com/search/docs/specialty/international/localized-versions#xdefault).

`hreflang` replaces the deprecated `prefers-lang` [media feature](#media).

```html
<map-layer label="Canada Base Map - Transportation" checked>
  <map-link rel="license" hreflang="en" title="Open Government Licence - Canada"
    href="https://open.canada.ca/en/open-government-licence-canada"></map-link>
  <map-link rel="license" hreflang="fr" title="Licence du gouvernement ouvert - Canada"
    href="https://ouvert.canada.ca/fr/licence-du-gouvernement-ouvert-canada"></map-link>
  <map-link rel="stylesheet" type="application/pmtiles+stylesheet" hreflang="en" href="cbmt-en.js"></map-link>
  <map-link rel="stylesheet" type="application/pmtiles+stylesheet" hreflang="fr" href="cbmt-fr.js"></map-link>
  ...
</map-layer>
```

```xml
<!-- cbmt-en.mapml; cbmt-fr.mapml lists the same two links -->
<map-head>
  <map-link rel="alternate" hreflang="en" href="cbmt-en.mapml"></map-link>
  <map-link rel="alternate" hreflang="fr" href="cbmt-fr.mapml"></map-link>
</map-head>
```

---
### `tref`

The `tref` attribute contains a string that, once processed, will be treated as 
a URL and fetched automatically by the polyfill. The string is known as a URL
template.  The processing that takes place prior to a URL template becoming a
valid URL is _variable reference substitution_.  Variables are usually created 
and named by `<map-input name="foo">` elements.  The name of the variable can be
referenced in the URL template string contained in the `tref` value, using the
`{foo}` syntax notation.  A URL template string can contain 0 or more variable
references.  Processing will resolve variable references that are valid. That is,
all variables that have been created by `<map-input>`s that are referenced in the
template will be replaced with the value of the variable at the time of processing.

For link `rel` values `search` or `suggestions`, the variable `searchTerms` is **predefined**
and bound to user text input from the search control form. The variable should be 
used in the `tref` attribute URL template, via the `{searchTerms}` variable reference.

---
### `tms`

The `tms` boolean attribute tells the polyfill that the row (vertical) axis of the
remote tile server follows [the tms convention](https://wiki.osgeo.org/wiki/Tile_Map_Service_Specification)
of the y (row) axis being reversed (compared with [convention](https://gist.github.com/tmcw/4954720#converting)), 
with the positive direction of tile row values being up/north.  This convention is not a 
standard, yet has unfortunately become popular among open source GIS professionals.

---
### `projection`

The `projection` attribute identifies the projection of the remote layer resource.
This attribute is used in conjunction with the [`rel=alternate` rel value](#rel).

Projection values [defined by the polyfill](../mapml-viewer#projection) include: 
`OSMTILE`, `WGS84`, `CBMTILE` and `APSTILE`.  Projection values are case-sensitive.

---


| <!-- -->    | <!-- -->    |
|-------------|-------------|
| [Content categories](https://developer.mozilla.org/en-US/docs/Web/Guide/HTML/Content_categories) | [Metadata content](https://developer.mozilla.org/en-US/docs/Web/Guide/HTML/Content_categories#metadata_content) |
| Permitted content | None. Like the HTML `<link>` element `<map-link>` is an empty element.  |
| Tag omission | While the HTML `<link>` element is a void element, the polyfill must have an end tag. |
| Permitted parents | Any element that accepts metadata element children. |
| Implicit ARIA role   | [link](https://w3c.github.io/aria/#link) with `href` attribute. |
| Permitted ARIA roles | No roles permitted. |
| DOM Interface    | [HTMLLinkElement](https://developer.mozilla.org/en-US/docs/Web/API/HTMLLinkElement) |

---
### `media`

The `media` attribute is used to express media conditions under which the linked 
content should be loaded from its `href` attribute. Media conditions evaluate to `true` or `false`. 
A map-link for which the media condition evaluates to `false` is not loaded / unloaded. 
Content linked via a map-link for which the media condition evaluates to `true` 
is loaded from its `href` attribute; when the condition subsequently evaluates to
`false`, the content is unloaded.

Map media queries can include extended CSS map properties including: 
[projection](../../api/mapml-viewer-api#projection), [zoom](../../api/mapml-viewer-api#zoom), 
and [extent](../../api/mapml-viewer-api#extent).

---

## Examples

### Search and suggestions

In a remote MapML document, `search` and `suggestions` links are children of `<map-head>`:

```xml
<mapml- xmlns="http://www.w3.org/1999/xhtml">
  <map-head>
    <map-title>OpenStreetMap</map-title>
    <map-link rel="search"
              tref="https://photon.komoot.io/api/?q={searchTerms}&amp;limit=5"></map-link>
    <map-link rel="suggestions"
              tref="https://photon.komoot.io/api/?q={searchTerms}&amp;limit=5"></map-link>
  </map-head>
  <map-body>
      <map-extent units="OSMTILE" checked="checked" hidden="hidden">
        <map-input name="z" type="zoom" min="0" max="18" value="3"></map-input>
        <map-input name="x" type="location" axis="column" units="tilematrix"></map-input>
        <map-input name="y" type="location" axis="row" units="tilematrix"></map-input>
        <map-link rel="tile"
                  tref="https://tile.openstreetmap.org/{z}/{x}/{y}.png"></map-link>
      </map-extent>
  </map-body>
</mapml->
```

Within inline in HTML, the `search` and `suggestions` links are direct children of the `<map-layer>` element:

```html
<html lang="en">
  <head>...</head>
  <body>
    <mapml-viewer projection="OSMTILE" zoom="3" lat="45" lon="-75"
                  controls controlslist="search">
      <map-layer label="OpenStreetMap" checked>
        <map-link rel="search"
                  tref="https://photon.komoot.io/api/?q={searchTerms}&limit=5"></map-link>
        <map-link rel="suggestions"
                  tref="https://photon.komoot.io/api/?q={searchTerms}&limit=5"></map-link>
        <map-extent units="OSMTILE" checked hidden>
          <map-input name="z" type="zoom" min="0" max="18" value="3"></map-input>
          <map-input name="x" type="location" axis="column" units="tilematrix"></map-input>
          <map-input name="y" type="location" axis="row" units="tilematrix"></map-input>
          <map-link rel="tile"
                    tref="https://tile.openstreetmap.org/{z}/{x}/{y}.png"></map-link>
        </map-extent>
      </map-layer>
    </mapml-viewer>
  </body>
</html>
```

The search control is disabled until at least one `checked` layer provides
a `<map-link rel="search">`. The `suggestions` link is optional — without it the
control still works but only returns results on submission.

---

### Tile Mapping Specification (tms)

```html
<mapml-viewer  projection="OSMTILE" zoom="1" lat="0" lon="0" controls>
 <map-layer label="OpenStreetMap" src="https://geogratis.gc.ca/mapml/en/osmtile/osm/" checked hidden  ></map-layer>
 <map-layer label="TMS COG Source" checked>
   <map-extent units="OSMTILE" checked>
       <map-input name="zoom" type="zoom"  min="1" max="12"></map-input>
       <map-input name="row" type="location" axis="row" units="tilematrix" ></map-input>
       <map-input name="col" type="location" axis="column" units="tilematrix"></map-input>
       <!-- use the tms attribute to indicate that remote tile cache follows tms conventions -->
       <map-link tms rel="tile" tref="https://s3-eu-west-1.amazonaws.com/vito-lcv/global/2019/cog-grass-colored-fraction_grass/{zoom}/{col}/{row}.png">
   </map-link>
   </map-extent>
   </map-layer>
</mapml-viewer>
```

---

## Accessibility

---

## Specifications

| Specification                                                |
|--------------------------------------------------------------|
| [MapML link element](https://maps4html.org/MapML-Specification/spec/#the-link-element-0) |
| [HTML link element](https://html.spec.whatwg.org/multipage/semantics.html#the-link-element) |

---

## Requirements

[Report problems with these requirements on GitHub](https://github.com/Maps4HTML/HTML-Map-Element-UseCases-Requirements/issues/new?title=-SUMMARIZE+THE+PROBLEM-&body=-DESCRIBE+THE+PROBLEM-)

<p><b><span class="requirement">requirement</span>
<span class="enhancement">enhancement</span>
<span class="impractical">impractical</span>
<span class="undecided">undecided</span>
<span class="discussion">under discussion</span></b></p>

|  | Spec | Viewer | API |
|:---------------------------------------------------------------------------------|:------: |:-----: |:---: |
| [**Interpreting locations and map positions (5.3)**](https://maps4html.org/HTML-Map-Element-UseCases-Requirements/#map-viewers-capabilities-locations) |  |  |  |
|           <div class="undecided">[Select map view from street address or place name (5.3.2)](https://github.com/Maps4HTML/HTML-Map-Element-UseCases-Requirements/issues/145)</div>             | [full](https://maps4html.org/MapML-Specification/spec/#link-rel-search) | [full](https://maps4html.org/web-map-doc/docs/user-guide/search) | [full](https://maps4html.org/web-map-doc/docs/api/mapml-viewer-api#events) |
| [**Vector features and overlays (5.2)**](https://maps4html.org/HTML-Map-Element-UseCases-Requirements/#map-viewers-capabilities-vectors) |  |  |  |
|                        <div class="requirement">Display map data attribution and links (5.2.4)</div>                   | full | full |  |
| [**User navigation (pan and zoom) (5.4)**](https://maps4html.org/HTML-Map-Element-UseCases-Requirements/#map-viewers-capabilities-user-navigation) |  |  |  |
| <div class="discussion">Hide or show (and maybe dynamically load) vector features and labels on zoom (5.4.7)</div> | [full](https://maps4html.org/MapML-Specification/spec/#link-rel-features) | [full](https://maps4html.org/web-map-doc/docs/elements/link/#rel) |  |

---

> - [Edit this page on **Github**](https://github.com/Maps4HTML/web-map-doc/edit/main/docs/elements/link.md)
> - [Chat with us on **Gitter**](https://gitter.im/Maps4HTML/chat)