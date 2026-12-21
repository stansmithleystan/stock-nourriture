# Mon stock de nourriture

**👉 Utiliser l'appli : https://stansmithleystan.github.io/stock-nourriture/**

Petite appli pour suivre son stock de nourriture, pensée d'abord pour le téléphone.
On indique ce qu'on a acheté et ce qu'on en mange par jour : l'appli calcule ce qu'il reste,
combien de jours ça va durer et quand il faudra racheter.

## Ce qu'elle fait

- **Un écran de chargement** où les aliments de l'en-tête dansent, puis **une page de couverture** :
  titre, aliments qui flottent, petit résumé (produits suivis, premier à racheter, produits épuisés)
  et un bouton « Ouvrir mon stock ». Le bouton « Accueil », en haut de l'appli, y ramène.
- **Une carte simple par produit** : le nom, ce qu'il reste, le nombre de jours avant d'en manquer
  (vert si ça tient, jaune si ça s'épuise avant la période choisie, rouge si c'est fini) et une barre de stock.
- **Les produits rangés par catégorie** : viande, poisson, féculents (riz, pâtes, pommes de terre…),
  farines et protéines, légumes, fruits, produits laitiers et œufs, boissons, épicerie, autre.
  La catégorie est proposée d'après le nom et se change à la main ; des pastilles en haut de la liste filtrent par rayon.
- **Suivi automatique ou manuel, au choix pour chaque produit** :
  - *automatique* : chaque jour, le stock baisse tout seul de la consommation habituelle (sauf si on note autre chose ce jour-là) ;
  - *manuel* (badge « manuel » sur la carte) : le stock ne baisse que quand on note « J'ai consommé » ;
    la consommation habituelle, facultative, sert seulement à estimer la durée.
  Changer de mode garde le stock du jour tel quel.
- **« J'ai consommé » en deux appuis** : on choisit l'unité (g, kg, ml, L ou pièces), une petite fenêtre s'ouvre
  avec une barre à glisser, des boutons − / + et des raccourcis (½ portion, ma portion, × 2).
  Elle affiche ce qu'il restera et prévient si la quantité dépasse le stock.
- **Le coût de ce qu'on a consommé dans la journée** (pour les produits dont le prix est connu) :
  dans la fenêtre « J'ai consommé » avant de valider, sur la carte (« déjà 200 g aujourd'hui (2,40 €) »)
  et en total pour tous les produits dans le résumé de l'en-tête (« consommé aujourd'hui »).
- **Le détail en appuyant sur le produit** :
  - ce qu'il restera dans N jours et la date d'épuisement ;
  - la ration par jour pour tenir jusqu'au bout, applicable en un appui ;
  - les prix : au kilo, par jour, sur la période, valeur restante, total dépensé, à prévoir pour racheter ;
  - la consommation habituelle à modifier ;
  - « J'en ai racheté », « Corriger le stock », « Modifier », « Supprimer ».
- **Une sauvegarde dans un fichier**, pour ne rien perdre si le téléphone casse :
  « Enregistrer une copie » crée un fichier `mon-stock-AAAA-MM-JJ.json` (sur iPhone, la feuille de partage
  permet de le ranger dans iCloud Drive ou de se l'envoyer par e-mail) ; « Restaurer une copie » le recharge
  après confirmation. L'appli affiche la date de la dernière copie et la passe en rouge au bout de 14 jours.
- **Une période au choix** (de 1 à 999 jours, raccourcis 7 / 14 / 30 / 60 / 90 j) avec un résumé :
  produits épuisés, premier à racheter, dépenses, coût par jour, courses à prévoir.
- **Un calculateur** « Combien par jour pour que ça dure ? ».
- **Installable sur le téléphone**, avec sa propre icône :
  sur iPhone, Partager → « Sur l'écran d'accueil » ; sur Android, « Installer l'appli ».

Les données restent dans le navigateur de chaque appareil (localStorage) : rien n'est envoyé sur internet,
et chaque appareil a son propre stock.

## Développement

React + Vite.

```bash
npm install
npm run dev     # serveur de développement (aussi accessible depuis le téléphone sur le même Wi-Fi)
npm run build   # version de production dans dist/
```

| Fichier | Rôle |
| --- | --- |
| [src/lib/stock.js](src/lib/stock.js) | Unités, dates et calcul du stock |
| [src/lib/useStock.js](src/lib/useStock.js) | Données, sauvegarde et actions |
| [src/components/ItemCard.jsx](src/components/ItemCard.jsx) | Carte d'un produit |
| [src/components/Dialogs.jsx](src/components/Dialogs.jsx) | Fenêtres : ajouter / modifier, racheter, « J'ai consommé » |
| [src/components/Header.jsx](src/components/Header.jsx) | En-tête, période et résumé |
| [src/styles.css](src/styles.css) | Styles (mobile d'abord) |

## Mise en ligne

Chaque push sur `main` reconstruit et publie le site sur GitHub Pages
([.github/workflows/deploy.yml](.github/workflows/deploy.yml)).
