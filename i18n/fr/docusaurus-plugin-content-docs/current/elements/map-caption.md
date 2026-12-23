---
id: map-caption
title: "<map-caption>"
slug: /elements/map-caption/
---

L'élément `<map-caption>` est un enfant de `<mapml-viewer>` et est utilisé pour 
définir une simple chaîne de texte qui n'est pas rendue visuellement. 
Le contenu devrait être lu par les lecteurs d'écran lorsque le `<mapml-viewer>` 
est focalisé, car il est utilisé pour générer la valeur de l'attribut 
`<mapml-viewer aria-label="...">`, si l'auteur n'en fournit pas. 
`<map-caption>` peut être le premier ou le dernier élément enfant de `<mapml-viewer>`.

<iframe src="../../../demo/map-caption-demo/" title="MapML Demo" height="410" width="100%" scrolling="no" frameBorder="0"></iframe>

## Légendes en différentes langues

Une carte peut avoir plusieurs éléments `<map-caption>` en différentes langues,
indiquées par leur attribut `lang`. Celui dont la langue convient le mieux à celle
de la carte nomme la carte (la langue de la carte est celle de son interface :
`lang="fr"` ou `lang="en"` sur le visualiseur ou un de ses ancêtres, sinon celle
du navigateur), choisi comme l’est le
[`<map-title>` d’une couche](../layer/#titres-en-différentes-langues) : la même
étiquette de langue ou son préfixe (`fr` pour `fr-CA`), sinon une autre étiquette
de la même langue, sinon une légende sans langue, sinon l’anglais, sinon la
première légende.

Un `<map-caption>` sans `lang` est dans la langue de son plus proche ancêtre qui
en a un, comme en HTML : celle du `<mapml-viewer>` ou de la page. Donnez donc à
_chaque_ légende son propre `lang` lorsque la même carte figure dans des pages en
différentes langues :

```html
<mapml-viewer projection="OSMTILE" zoom="3" lat="56" lon="-96" controls>
  <map-caption lang="en">Canada's provincial and territorial capitals</map-caption>
  <map-caption lang="fr">Les capitales provinciales et territoriales du Canada</map-caption>
  ...
</mapml-viewer>
```

---

## Spécifications

| Specification                                                |
|--------------------------------------------------------------|
| [Pas encore spécifié](https://github.com/Maps4HTML/MapML-Specification/issues/234) |

---

## Exigences

[Signaler les problèmes liés à ces exigences sur GitHub](https://github.com/Maps4HTML/HTML-Map-Element-UseCases-Requirements/issues/new?title=-SUMMARIZE+THE+PROBLEM-&body=-DESCRIBE+THE+PROBLEM-)

<p><b><span class="requirement">exigence</span>
<span class="enhancement">amélioration</span>
<span class="impractical">peu pratique</span>
<span class="undecided">indécis</span>
<span class="discussion">en cours de discussion</span></b></p>

|  | Spéc. | Visualiseur | API |
|:---------------------------------------------------------------------------------|:------: |:-----: |:---: |
| [**Interprétation des lieux et des positions sur la carte (5.3)**](https://maps4html.org/HTML-Map-Element-UseCases-Requirements/#map-viewers-capabilities-locations) |  |  |  |
  |              <div class="discussion">Fournir un nom accessible pour une carte</div>           | [en cours de discussion](https://github.com/Maps4HTML/HTML-Map-Element-UseCases-Requirements/issues/260) | [provisoire](https://maps4html.org/web-map-doc/docs/elements/map-caption/) | [en cours de discussion](https://github.com/Maps4HTML/HTML-Map-Element-UseCases-Requirements/issues/260) |
---

> - [Modifier cette page sur **Github**](https://github.com/Maps4HTML/web-map-doc/edit/main/i18n/fr/docusaurus-plugin-content-docs/current/elements/map-caption.md)
> - [Discutez avec nous sur **Gitter**](https://gitter.im/Maps4HTML/chat)