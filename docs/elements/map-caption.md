---
id: map-caption
title: "<map-caption>"
slug: /elements/map-caption/
---

The `<map-caption>` element is a child of `<mapml-viewer>` and is used to define 
a simple text string that is not visually rendered (at this time). 
The caption should be read by screen readers when the `<mapml-viewer>` is focused, 
as it generates the `<mapml-viewer aria-label="...">` value, if no aria-label 
has been specified by the HTML author. `<map-caption>` may be the first or last 
element child of `<mapml-viewer>`. 

<iframe src="../../../demo/map-caption-demo/" title="MapML Demo" height="410" width="100%" scrolling="no" frameBorder="0"></iframe>

## Captions in different languages

A map may have several `<map-caption>`s in different languages, each marked with its own `lang`. The one in the map's language names the map, or the English one if no caption is in the map's language. The map's language is fr or en when the viewer or an ancestor says so with `lang`; otherwise, as with `lang=""` below, it is the browser's:

```html
<mapml-viewer lang="" projection="OSMTILE" zoom="3" lat="56" lon="-96" controls>
  <map-caption lang="en">Canada's provincial and territorial capitals</map-caption>
  <map-caption lang="fr">Les capitales provinciales et territoriales du Canada</map-caption>
  ...
</mapml-viewer>
```

---

## Specifications

| Specification                                                |
|--------------------------------------------------------------|
| [MapML caption element](https://maps4html.org/MapML-Specification/spec/#the-map-caption-element-0) |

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
| [**Interpreting locations & map positions (5.3)**](https://maps4html.org/HTML-Map-Element-UseCases-Requirements/#map-viewers-capabilities-locations) |  |  |  |
|              <div class="discussion">Provide an accessible name for a map</div>           | [under discussion](https://github.com/Maps4HTML/HTML-Map-Element-UseCases-Requirements/issues/260) | [provisional](https://maps4html.org/web-map-doc/docs/elements/map-caption/) | [under discussion](https://github.com/Maps4HTML/HTML-Map-Element-UseCases-Requirements/issues/260) |
---

> - [Edit this page on **Github**](https://github.com/Maps4HTML/web-map-doc/edit/main/docs/elements/map-caption.md)
> - [Chat with us on **Gitter**](https://gitter.im/Maps4HTML/chat)