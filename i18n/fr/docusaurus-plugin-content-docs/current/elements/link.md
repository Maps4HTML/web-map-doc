---
id: link
title: "<map-link>"
slug: /elements/link/
---

L’élément `<map-link>` est un élément HTML `link` étendu utilisé dans les cartes Web. La majorité des extensions se concentrent sur les nouvelles valeurs proposées de l’attribut `rel`.

L'élément `<map-link>` a plusieurs usages :

- inclure des liens d’attribution des données de couche/d’attribution de licences dans le coin inférieur droit de la carte;
- fournir des liens vers différents styles d’une couche, au moyen des valeurs rel `style` et `self`. Ces liens sont présentés à l’utilisateur sous forme d’affordances et peuvent être utilisés pour passer, par exemple, de la vue satellite à la vue carte d’une couche;
- fournir des liens vers d’autres projections d’une couche, en utilisant la valeur rel `alternate`, conjointement avec l’attribut `projection="..."`. Ces liens sont automatiquement suivis par le polyfill, s’il y a lieu;
- fournir des solutions de rechange dans différentes langues, avec l’attribut [`hreflang`](#hreflang) : le polyfill utilise celle qui est dans la langue de la carte;
- fournir un modèle URL traité et converti en URL et extrait par le polyfill chaque fois que la carte requiert le rendu d’un nouveau contenu, comme un pavé, en utilisant les valeurs rel `tile`, `image`, `feature` et `query`, conjointement avec l’attribut  `tref="..."`. Ces liens sont automatiquement créés et suivis/importés, s’il y a lieu;
- inclure des liens vers des graphiques de légende pour une couche. À l’heure actuelle, ces liens sont présentés comme des hyperliens, et non comme des graphiques;
- fournir des liens vers des feuilles de style en cascade (CSS) et pmtiles en utilisant la valeur rel `stylesheet`, lesquelles sont importées automatiquement par le polyfill;
- les liens fournissent des gabarits d'URL (dans l'attribut `tref`) pour des points de terminaison de recherche géoréférencée via la valeur rel `search`, et pour l'autocomplétion par anticipation via la valeur rel `suggestions`. Ces liens alimentent le [contrôle de recherche](../../user-guide/search) lorsqu'il est [activé](../mapml-viewer/#controlslist) sur le visualiseur.
<!-- démo/exemple -->
<iframe src="../../../demo/map-link-demo/" title="MapML Demo" height="410" width="100%" scrolling="no" frameBorder="0"></iframe>


## Attributs

### `rel`

L’attribut `rel` désigne le type de ressource auquel il est lié. MapML définit les différentes utilisations des valeurs des mots-clés `rel` nouveaux et existants.

| Value         | Description                                          	  |
|--------------	|--------------------------------------------------------	|
| `license`       | La valeur `href` renvoie à une ressource de description de licence pour la couche. L’attribut `title` est utilisé comme texte à afficher pour le lien. L’hyperlien est présenté dans le contrôle d’attribution, dans le coin inférieur droit de la fenêtre d’affichage de la carte.
| `alternate`     | La valeur rel `alternate` est utilisée avec l’attribut `projection` pour fournir le lien vers une ressource de couche équivalente dans une projection différente de celle fournie par la ressource actuelle. Cette fonction peut être très utile pour offrir une expérience conviviale aux auteurs, lorsqu’un document cartographique peut être ajouté comme une couche à une carte qui affiche une projection différente de celle de la couche. Le polyfill « renverra » automatiquement à l’autre document de projection correspondant à celui de la carte. Avec l’attribut [`hreflang`](#hreflang), elle fournit le lien vers une ressource de couche équivalente dans une autre langue, et le polyfill charge celle qui est dans la langue de la carte. |
| `self`       | Le lien `self style` (ou `style self`) rel indique que le document actuel fait partie d’un ensemble d’autres styles nommés pour une couche. Les autres parties de l’ensemble sont des éléments `<map-link>` étiquetés avec la relation de lien `style`. Les autres parties de l’ensemble de styles autres ou différents pour la couche sont présentées à l’utilisateur comme un ensemble de choix mutuellement exclusifs. La couche actuelle est remplacée entièrement dès que l’utilisateur sélectionne l’un des choix. |
| `style`      | La relation de lien `style` en soi désigne ce lien comme un style différent du style de la couche actuelle. Elle est souvent utilisée pour passer, par exemple, de la vue satellite à la vue cartographique d’une même couche. S’il est utilisé avec la relation de lien `self`, c.-à-d. `rel="self style"`, le document actuel est désigné comme une partie de l’ensemble des autres styles, et il est sélectionné dans l’affordance liée au contrôle de la couche pour le changement de style. |
| `tile`       | Cette relation de lien est utilisée conjointement avec l’attribut `tref="..."` pour définir un modèle URL qui définit les ressources natives des pavés (serveur). Elle peut être utilisée conjointement avec l’attribut `type="..."` pour indiquer le type de support de la ressource distante, par exemple : `type="text/mapml"` indique au polyfill d’analyser la ressource extraite et de la présenter sous forme d’entités de carte. Cette relation de lien est utilisée avec les services des pavés cartographiques Web (WMTS) normalisés et leurs équivalents non normalisés. |
| `image`      | La relation de lien `image` est utilisée de façon similaire à la relation de lien `tile`, à la différence qu’elle indique au polyfill que les ressources distantes à extraire sont des images qui seront réduites (par le serveur) afin de correspondre parfaitement à la largeur et à la hauteur de la fenêtre d’affichage de la carte. Cette relation de lien est utilisée avec les services de cartes Web normalisés (SCW) et leurs équivalents non normalisés. |
| `features`    | La relation de lien `features` indique au polyfill d’analyser la ressource extraite et de la présenter sous forme d’entités de carte. |
| ~~`zoomin`~~     | Déclassé. Utilisez plutôt la fonctionnalité `map-zoom` de la carte.  |
| ~~`zoomout`~~    | Déclassé. Utilisez plutôt la fonctionnalité `map-zoom` de la carte.  |
| `legend`     | La relation de lien `legend` désigne un lien vers des métadonnées, habituellement une image, décrivant les symboles utilisés dans la couche actuelle. Actuellement, le polyfill crée un hyperlien pour l’étiquette de la couche dans le contrôle des couches, lequel hyperlien s’ouvre dans un nouveau contexte de navigation. |
| `query`      | La relation de lien `query` est utilisée conjointement avec l’attribut `tref="..."` pour établir un modèle URL permettant de créer une URL de requête de carte en fonction des gestes de l’utilisateur dans la carte, par exemple cliquer ou appuyer sur la carte. Ces URL sont extraites et la réponse est présentée dans une fenêtre contextuelle dans le haut de la carte. Ces requêtes peuvent retourner des réponses text/html ou text/mapml. Dans ce dernier cas, la réponse peut contenir plus d’une entité. Le cas échéant, une fenêtre contextuelle paginée est générée pour permettre à l’utilisateur de parcourir les métadonnées de chaque entité. |
| `stylesheet` | Le lien importe une feuille de style en cascade (CSS) ou pmtiles à partir de la valeur `href`. |
| `search`     | L'attribut `tref` contient un gabarit d'URL pour un point de terminaison de recherche géoréférencée. L'attribut `tref` doit contenir une référence de variable `{searchTerms}` qui est substituée par la requête de l'utilisateur. Seul le premier lien `search` par couche est utilisé. Une couche doit fournir un lien `search` pour que le contrôle de recherche devienne activé. Voir [Recherche](../../user-guide/search). |
| `suggestions` | L'attribut `tref` contient un gabarit d'URL pour un point de terminaison d'autocomplétion par anticipation. Utilise la même substitution `{searchTerms}` que `search`. Un lien de suggestions est optionnel mais recommandé : lorsqu'il est présent, les résultats apparaissent au fur et à mesure que l'utilisateur tape (avec rebond). Seul le premier lien `suggestions` par couche est utilisé. Voir [Recherche](../../user-guide/search). |


---

### `type`

L’attribut `type` définit le type [MIME media type](https://developer.mozilla.org/fr/docs/Web/HTTP/Basics_of_HTTP/MIME_types) prévu de la ressource distante. Selon la valeur [`rel` value](#rel), l’attribut `type` peut jouer un rôle important dans la détermination du comportement du polyfill.

Valeurs supportées pour `type` et fonction :

| Valeur | Description |
|-------------- |-------------------------------------------------------- |
| `text/mapml` | A utiliser en combinaison avec `rel=tile` ou `rel=features`, où `tref` fait référence à une source de données au format [MapML](https://docs.geoserver.org/latest/en/user/extensions/mapml/index.html).
| `text/mapml` | A utiliser en combinaison avec `rel=self`, `rel=style` et `rel=« self style »`, où `href` fait référence à un style alternatif ou courant du document MapML actuel. Supporté par [GeoServer](https://docs.geoserver.org/latest/en/user/extensions/mapml/installation.html#styles), mais peut être facilement créé dans des documents MapML statiques (uniquement à distance). 
| `image/*` | A utiliser en combinaison avec `rel=image` et `rel=tile` pour charger des images de cartes et des tuiles d'images, respectivement, lorsque `tref` fait référence à une source de données basée sur l'image, comme n'importe quel Service de Carte Web ou Service de Tuiles de Carte Web. Voir [Mozilla Developer Network](https://developer.mozilla.org/fr/docs/Web/Media/Formats/Image_types) pour une liste des types supportés.
| `application/pmtiles` | A utiliser en combinaison avec `rel=tile`, où `tref` fait référence à [pmtiles format](https://docs.protomaps.com/pmtiles/) ou à des ressources cartographiques| 
| `application/pmtiles+stylesheet` | A utiliser en combinaison avec `rel=stylesheet`, où `href` fait référence à un module JavaScript structuré d'une manière spécifique|
| `application/vnd.mapbox-vector-tile` | A utiliser en combinaison avec `rel=tile`, où `tref` fait référence à un format [Mapbox Vector Tiles](https://github.com/mapbox/vector-tile-spec) dit « \{z}\{x}\{y} » [Web Map Tile Service](https://docs.geoserver.org/latest/en/user/extensions/vectortiles/tutorial.html) ou [API](https://protomaps.com/other)

---
### `title`

L’attribut `title` de la ressource liée est habituellement rendu ou présenté à l’utilisateur, par exemple, le lien `<map-link rel="license" title="Copyright FooBar Inc.">` est rendu comme un hyperlien dans l’entrée de contribution d’attribution de la couche actuelle.

---
### `href`

L’attribut `href` d’un élément `<map-link>` doit correspondre à l’URL d’une ressource pouvant être extraite.
L’URL peut être absolue ou relative.

---
### `disabled`

L'attribut booléen en lecture-écriture `disabled` fonctionne avec `<map-link rel=stylesheet>` et 
`<map-link rel=« tile | image | features | query »>`.  Lorsqu'il est défini, il 
désactive et décharge la feuille de style ou le contenu de la carte, selon le cas.  
L'attribut `disabled`des éléments`<map-layer>` et `<map-extent>` est mis à jour 
pour refléter la nouvelle visibilité calculée du `<map-layer>` ou du `<map-extent>`.
Lorsque l'attribut `disabled` est supprimé, la feuille de style CSS liée ou 
le contenu (du `<map-link>`) est chargé. Si le contenu chargé est visible, 
l'attribut `disabled` du `<map-layer>` ou `<map-extent>` est supprimé en conséquence. 

---
### `hreflang`

La [langue](https://datatracker.ietf.org/doc/html/rfc5646) de la ressource
liée, par exemple `en`, `fr` ou `fr-CA`. Utilisez-le pour offrir la même
ressource dans plusieurs langues : le polyfill n’utilise que celle qui est
dans la langue qui convient le mieux à la carte.

- Les `<map-link>` qui ont la même valeur `rel` (p. ex. `stylesheet`, `tile`,
  `image`, `features`, `query` ou `license`) et un `hreflang`, dans le même
  parent, sont des solutions de rechange : seuls ceux dont le `hreflang`
  correspond le mieux à la langue de la carte sont activés; les autres sont
  [`disabled`](#disabled). Un `<map-link>` sans `hreflang` n’en fait pas
  partie, et est toujours utilisé.
- Les `<map-link rel="alternate" hreflang="..." href="...">` d’une couche
  lient les documents qui sont la couche dans d’autres langues : la couche
  charge celui qui est dans la langue de la carte. Un document devrait se
  lister lui-même parmi eux, comme le font les pages HTML avec
  `<link rel="alternate" hreflang>`, pour que sa propre langue soit connue
  (à défaut, c’est le [`srclang`](../layer#srclang) de sa couche).

Dans une page, listez de préférence les versions d’une couche en différentes
langues comme des `<map-layer>`, avec [`srclang`](../layer#srclang), ou
`lang` pour le contenu en ligne : la carte n’extrait alors que celle qu’elle
utilise. Les liens `rel="alternate"` d’un document servent là où aucune page
ne peut les lister : un document MapML ouvert seul, une couche ajoutée par son
URL, ou une page qui lie une seule URL et laisse l’éditeur du document en
fournir les traductions.

La langue de la carte est le français ou l’anglais lorsque le
`<mapml-viewer>` ou l’un de ses ancêtres (p. ex. `<html>`) a `lang="fr"` ou
`lang="en"`, les langues dans lesquelles les contrôles de la carte sont
offerts. Sinon, c’est la langue de votre navigateur : celle que fournit
l’[extension MapML](../../extension/features), sinon la langue préférée de
votre navigateur, sinon l’anglais.
La meilleure correspondance est la même étiquette de langue, ou son préfixe
(`fr` pour `fr-CA`), ou une autre étiquette de la même langue (`fr-FR` pour
`fr-CA`); à défaut, `hreflang="x-default"`, puis l’anglais (`en`), puis la
première des solutions de rechange. `x-default` n’est pas une langue : il
désigne la solution de rechange à utiliser lorsqu’aucune n’est dans la langue
de la carte, une convention issue de
[Google Search](https://developers.google.com/search/docs/specialty/international/localized-versions?hl=fr#xdefault).

`hreflang` remplace la [caractéristique média](#media) `prefers-lang`, qui
est dépréciée.

```html
<map-layer label="Carte de base du Canada - Transport" checked>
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
<!-- cbmt-fr.mapml; cbmt-en.mapml liste les deux mêmes liens -->
<map-head>
  <map-link rel="alternate" hreflang="en" href="cbmt-en.mapml"></map-link>
  <map-link rel="alternate" hreflang="fr" href="cbmt-fr.mapml"></map-link>
</map-head>
```

---
### `tref`

L'attribut `tref` contient une chaîne qui, une fois traitée, sera considérée comme une URL et sera extraite automatiquement par le polyfill. Cette chaîne est appelée gabarit URL. Le traitement effectué avant qu'un gabarit URL devienne une URL valide est une _substitution de référence à une variable_. Les variables sont habituellement créées et nommées par les éléments `<map-input name="foo">`. Le nom d'une variable peut être référencée dans la chaîne du gabarit URL contenue dans la valeur `tref`, à l'aide de la notation de syntaxe `{foo}`. Une chaîne de gabarit URL peut contenir aucune ou plusieurs références à une variable. Le traitement résoudra les références aux variables qui sont valides. Par conséquent, toutes les variables créées par les éléments `<map-input>`s qui sont référencées dans le gabarit seront remplacées par la valeur de la variable au moment du traitement.

Pour les valeurs `rel` de lien `search` ou `suggestions`, la variable `searchTerms` est **prédéfinie** et liée au texte saisi par l'utilisateur dans le formulaire du contrôle de recherche. La variable doit être utilisée dans le gabarit d'URL de l'attribut `tref`, via la référence de variable `{searchTerms}`.

---
### `tms`

L’attribut booléen `tms` indique au polyfill que l’axe vertical (rangée) du serveur de pavés distant respecte [la convention tms](https://wiki.osgeo.org/wiki/Tile_Map_Service_Specification), où l’axe des y (rangée) est inversé (par rapport à la [convention](https://gist.github.com/tmcw/4954720#converting)), et où l’orientation positive des valeurs des rangées de pavés correspond à haut/nord. Cette convention n’est pas une norme, mais elle a malheureusement gagné en popularité auprès des professionnels des systèmes d’information géographique (SIG) à code source libre.

---
### `projection`

L’attribut `projection` indique la projection de la ressource de la couche distante.
Cet attribut est utilisé conjointement avec la valeur [`rel=alternate` rel value](#rel).

Les valeurs de projection [définies par le polyfill](../mapml-viewer#projection) comprennent : 
`OSMTILE`, `WGS84`, `CBMTILE` et `APSTILE`. Les valeurs de projection sont sensibles à la casse.

---


| <!-- -->    | <!-- -->    |
|-------------|-------------|
| [Catégories de contenu](https://developer.mozilla.org/en-US/docs/Web/Guide/HTML/Content_categories) | [Contenu de métadonnées](https://developer.mozilla.org/en-US/docs/Web/Guide/HTML/Content_categories#metadata_content) |
| Contenu autorisé | Aucun. Tout comme l’élément HTML `<link>`, l’élément `<map-link>` est un élément vide. |
| Omission de balises | Bien que l’élément HTML `<link>` soit un élément vide, le polyfill doit avoir une balise de fin. |
| Parents autorisés | Tout élément qui accepte les enfants d’un élément de métadonnées. |
| Rôle ARIA implicite   | [link](https://w3c.github.io/aria/#link) avec l’attribut `href`. |
| Rôles ARIA autorisés | Aucun rôle autorisé. |
| DOM Interface    | [HTMLLinkElement](https://developer.mozilla.org/en-US/docs/Web/API/HTMLLinkElement) |

---

### `media`

L'attribut `media` est utilisé pour exprimer les conditions média dans lesquelles le contenu lié doit être chargé depuis son attribut `href`. Les conditions média s'évaluent à `true` ou `false`. Un map-link pour lequel la condition média s'évalue à `false` n'est pas chargé / est déchargé. Le contenu lié via un map-link pour lequel la condition média s'évalue à `true` est chargé depuis son attribut `href`; lorsque la condition s'évalue ensuite à `false`, le contenu est déchargé.

Les requêtes média pour la carte peuvent inclure des propriétés CSS de carte étendues, notamment :  [projection](../../api/mapml-viewer-api#projection), [zoom](../../api/mapml-viewer-api#zoom), et [extent](../../api/mapml-viewer-api#extent).

---

## Exemples

### Recherche et suggestions

Dans un document MapML distant, les liens `search` et `suggestions` sont des enfants de `<map-head>` :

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

En ligne dans le HTML, les liens `search` et `suggestions` sont des enfants directs de l'élément `<map-layer>` :

```html
<html lang="fr">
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

La commande de recherche est désactivée tant qu'au moins une couche cochée (`checked`) ne fournit pas
un `<map-link rel="search">`. Le lien `suggestions` est optionnel — sans celui-ci, le
contrôle fonctionne toujours mais ne retourne des résultats que lors de la soumission.

---

### Tile Mapping Specification (tms)

```html
<mapml-viewer  projection="OSMTILE" zoom="1" lat="0" lon="0" controls>
 <map-layer label="OpenStreetMap" src="https://geogratis.gc.ca/mapml/en/osmtile/osm/" checked hidden  ></map-layer>
 <map-layer label="Source des fichiers GeoTIFF optimisés pour l’infonuagique (COG) du service des pavés cartographiques (TMS)" checked>
   <map-extent units="OSMTILE" checked>
       <map-input name="zoom" type="zoom"  min="1" max="12"></map-input>
       <map-input name="row" type="location" axis="row" units="tilematrix" ></map-input>
       <map-input name="col" type="location" axis="column" units="tilematrix"></map-input>
       <!-- utilise l’attribut tms pour indiquer que le cache des pavés distants suit les conventions tms -->
       <map-link tms rel="tile" tref="https://s3-eu-west-1.amazonaws.com/vito-lcv/global/2019/cog-grass-colored-fraction_grass/{zoom}/{col}/{row}.png">
   </map-link>
   </map-extent>
   </map-layer>
</mapml-viewer>
```

---

## Accessibilité

---

## Spécifications

| Spécification                                                |
|--------------------------------------------------------------|
| [élément MapML « link »](https://maps4html.org/MapML-Specification/spec/#the-link-element-0) |
| [élément HTML « link »](https://html.spec.whatwg.org/multipage/semantics.html#the-link-element) |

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
| [**Interpréter les lieux et les positions sur une carte (5.3)**](https://maps4html.org/HTML-Map-Element-UseCases-Requirements/#map-viewers-capabilities-locations) |  |  |  |
|           <div class="undecided">[Sélectionner la vue d'une carte à partir d'une adresse ou d'un nom de lieu (5.3.2)](https://github.com/Maps4HTML/HTML-Map-Element-UseCases-Requirements/issues/145)</div>             | [complet](https://maps4html.org/MapML-Specification/spec/#link-rel-search) | [complet](https://maps4html.org/web-map-doc/docs/user-guide/search) | [complet](https://maps4html.org/web-map-doc/docs/api/mapml-viewer-api#events) |
| [**Entités vectorielles et superpositions (5.2)**](https://maps4html.org/HTML-Map-Element-UseCases-Requirements/#map-viewers-capabilities-vectors) |  |  |  |
|                        <div class="requirement">Affiche l’attribution des données cartographiques et les liens (5.2.4)</div>                   | complet | complet |  |
| [**Navigation des utilisateurs (vue panoramique et zoom) (5.4)**](https://maps4html.org/HTML-Map-Element-UseCases-Requirements/#map-viewers-capabilities-user-navigation) |  |  |  |
| <div class="discussion">Masque ou affiche (et peut charger de façon dynamique) les entités vectorielles et les étiquettes lors du zoom (5.4.7)</div> | [complet](https://maps4html.org/MapML-Specification/spec/#link-rel-features) | [complet](https://maps4html.org/web-map-doc/docs/elements/link/#rel) |  |

---

> - [Modifier cette page sur **Github**](https://github.com/Maps4HTML/web-map-doc/edit/main/i18n/fr/docusaurus-plugin-content-docs/current/elements/link.md)
> - [Discutez avec nous sur **Gitter**](https://gitter.im/Maps4HTML/chat)
