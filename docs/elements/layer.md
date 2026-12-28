---
id: layer
title: "<map-layer>"
slug: /elements/layer/
---

Maps have one or more layers. Map layers are implemented by the `<map-layer>` custom element.  
All `<mapml-viewer>` content is contained by one or more `<map-layer>` elements, either inline or by remote fetch representing the layer's content.

```html
<map-layer label="My Layer" checked>
  ...layer content goes here...
</map-layer>
```

`<map-layer>` is not a 'void' element - it must be closed with a `</map-layer>` tag.

Map content can either be inline, as shown above - between the beginning `<map-layer>` and ending `</map-layer>` tags -
or fetched, from the `<map-layer src="..."></map-layer>` source attribute URL:

```html
<map-layer label="My Layer" src="https://example.org/mapml/mylayer" checked></map-layer>
```

<iframe src="../../../demo/layer-demo/" title="MapML Demo" height="410" width="100%" scrolling="no" frameBorder="0"></iframe>

This documentation uses the convention of inline content mostly.  Fetched map content
follows similar semantics, except it is parsed with the browser's XML parser and
so must follow both MapML document conventions as well as
[XML syntax rules](https://developer.mozilla.org/en-US/docs/Web/XML/XML_introduction).

## Attributes

### `src`

Contains the path to a MapML document.

---

### `srclang`

The [language](https://datatracker.ietf.org/doc/html/rfc5646) of the MapML
document at `src`, e.g. `en`, `fr` or `fr-CA`, as `srclang` is for a
`<track src>`. Use it, or `lang` on a layer with inline content, to offer the
same layer in several languages: the map uses only the layers in the language
that suits it best.

- A layer with `src` gives its document's language with `srclang`.
- A layer with inline content (no `src`) gives its content's language with its
  own `lang` attribute; one it inherits from the viewer or the page doesn't
  count.

```html
<mapml-viewer projection="OSMTILE" lat="45" lon="-75" zoom="5" controls>
  <map-layer src="https://example.org/mapml/en/roads" srclang="en" checked></map-layer>
  <map-layer src="https://example.org/mapml/fr/roads" srclang="fr" checked></map-layer>
  <map-layer lang="en" checked>
    <map-title>Lakes</map-title>
    ...English content...
  </map-layer>
  <map-layer lang="fr" checked>
    <map-title>Lacs</map-title>
    ...French content...
  </map-layer>
  <map-layer checked>
    <map-title lang="en">Parks</map-title>
    ...content in one language only, used whatever the map's...
  </map-layer>
</mapml-viewer>
```

Of all the languages the viewer's layers give, one is chosen, as for
[`<map-link hreflang>`](../link#hreflang): the map's language tag or its
prefix (`fr` for `fr-CA`), else another tag of the same language, else
`x-default`, else English, else the first. The map's language is that of the
viewer's interface: `lang="fr"` or `lang="en"` on the viewer or an ancestor,
else the browser's. The layers in the other languages are left out: they
aren't fetched, drawn or listed in the layer control, whatever their
`checked`, `media` or `src`. Each layer is chosen or not as it is added to the
map, against the viewer's layers at the time, and the choice is kept: changing
the map's language later doesn't choose again.

:::caution

Give `srclang`, or `lang` on a `<map-layer>` with inline content, **only to a
layer that has versions in other languages**. A layer without it (or with
`srclang=""` or `lang=""`) is always used. A layer that exists in English only,
with `<map-layer lang="en">`, is left out of a French map as soon as another
layer is in French. Mark the language of such a layer's content on the
content instead (`<map-title lang="en">`, `<map-feature lang="en">`, ...), so
that assistive technologies still read it in its own language; a fetched
document marks it with `<mapml- lang>`.

:::

A fetched document that doesn't list itself among its
[`<map-link rel="alternate" hreflang>`](../link#hreflang)s is taken to be in
its layer's `srclang`, which decides whether one of those alternates suits
the map better.

---

### `checked`

The `<map-layer checked>` attribute and property is boolean. When present,
the checked property value is taken to be 'true'; when not present, the property
value is 'false'.  Beware that it is the _presence_ of the attribute that makes it
true, not the value of the attribute. For example, the attribute `checked="false"`
actually turns out to be checked,
[as described by MDN Web docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes#boolean_attributes).

---

### `hidden`

The `<map-layer hidden>` attribute and property is boolean. When present,
the layer is hidden in the layer control.

---

### `label`

The `label` attribute is used by inline content as the displayed text label of the
layer in the layer control.  In fetched content, the `label` attribute is ignored if,
the fetched content contains a `<map-title>` element. Inline content may name the layer
with a child `<map-title>` too, which also takes precedence over `label`.

#### Titles in different languages

A layer may have several `<map-title>`s in different languages, differentiated by their
`lang` attribute. The title in the language that best suits the map's language gives the
layer its name (the map's language is that of the viewer's interface: `lang="fr"` or
`lang="en"` on the viewer or an ancestor, or else the browser's). The best match is
the same language tag or its prefix (e.g. `fr` is the prefix for `fr-CA`), or else 
another tag of the same language with a different suffix, or else a title in no language, 
or else English, or finally, the first `<map-title>` in the layer content, in document order.

A `<map-title>` without a `lang` attribute has the language of its nearest ancestor 
with one, as in HTML: for inline content, the `<map-layer>`'s, the viewer's or the page's;
in a fetched document, its `<mapml- lang>`. So give _every_ title its own `lang`
when the same layer is intended to be used in pages in different languages:

```html
<map-layer checked>
  <map-title lang="en">Roads</map-title>
  <map-title lang="fr">Routes</map-title>
  ...layer content goes here...
</map-layer>
```

In a French page, a `<map-title>Roads</map-title>` without `lang` would be taken
to be French, as would its French sibling, and the first of them would be used.
Mark up titles' languages on the titles, not with `lang` on the `<map-layer>`,
which makes the layer one of the versions of a layer in different languages
(see [`srclang`](#srclang)).

---

### `media`

The `media` attribute is used to express map media conditions under which the layer 
content should be used (if inline content is present), or loaded from the `src` URL, 
if that attribute is present.  Map media conditions evaluate to `true` or `false`. 
A layer for which the map media condition evaluates to `false` is by default hidden. 
A layer for which the map media condition evaluates to `true` is added to the map 
according to its `checked` attribute, and is added to the layer control according
to its `hidden` attribute.

Map media queries can include map properties as documented in the [matchMedia](../../api/mapml-viewer-api#matchmedia) API.

---

### `opacity`

The `opacity` attribute is used to set the initial opacity of the `<map-layer>` element.
Valid `opacity` values range from from "0.0" to "1.0" and are reflected in the layer control
opacity input slider control. When the `opacity` attribute is not present, the opacity is set to "1.0" by default.

---

## Examples

### Layer Opacity

The following example sets the initial `opacity` for a `<map-layer>`. 

```html
<mapml-viewer projection="CBMTILE" zoom="2" lat="45" lon="-90" controls>
      <map-layer opacity = "0.5" label="CBMT" src="https://geogratis.gc.ca/mapml/en/cbmtile/cbmt/" checked></map-layer>
</mapml-viewer>
```

---

## Specifications

| Specification                                                |
|--------------------------------------------------------------|
| [MapML layer element](https://maps4html.org/MapML-Specification/spec/#the-layer-element-0) |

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
| [**Rendering base layers (5.1)**](https://maps4html.org/HTML-Map-Element-UseCases-Requirements/#map-viewers-capabilities-rendering) |  |  |  |
| <div class="enhancement">Display an image file as a map layer (5.1.3)</div> | [under review](https://github.com/Maps4HTML/MapML-Specification/issues/216) | [limited](https://maps4html.org/experiments/painting/) |  |
| [**User navigation (pan and zoom) (5.4)**](https://maps4html.org/HTML-Map-Element-UseCases-Requirements/#map-viewers-capabilities-user-navigation) |  |  |  |
| <div class="discussion">Maintain reasonable scale of labels and lines when zooming (5.4.5)</div> | limited | full |  |

---

> - [Edit this page on **Github**](https://github.com/Maps4HTML/web-map-doc/edit/main/docs/elements/layer.md)
> - [Chat with us on **Gitter**](https://gitter.im/Maps4HTML/chat)
