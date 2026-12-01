# Smart Product – Description Caméléon

Page produit qui adapte son contenu, son organisation, son thème et ses interactions à la catégorie du produit (Nuit de l'Info).

```bash
npm install
npm run dev      # http://localhost:5173  (?produit=velo | ?produit=chaussettes)
npm run build
```

## Architecture

| Couche | Fichiers | Rôle |
|---|---|---|
| Données | `public/data/*.json` | JSON fournis par les organisateurs (non modifiés) |
| Analyse | `src/core/productAnalyzer.js`, `textParser.js` | JSON brut → modèle produit normalisé (prix, SKU, images, caractéristiques, textes structurés) |
| Adaptation | `src/profiles/*.js` | Détection de la catégorie + règles : cartes, explorateur, sections, thème |
| Affichage | `src/components/**` | Composants génériques qui affichent ce que le profil fournit |

## Ajouter un produit

1. Déposer le JSON dans `public/data/`.
2. Ajouter une ligne dans `src/data/products.js`.

Si la catégorie est déjà connue (vélo, chaussettes), rien d'autre à faire. Sinon le profil générique s'applique. Pour une nouvelle catégorie, créer un fichier dans `src/profiles/` sur le modèle de `socksProfile.js` et l'ajouter à `PROFILES` dans `src/profiles/index.js`.

## Règles respectées

- Toutes les valeurs affichées viennent du JSON. Une carte ou une section sans donnée n'est pas affichée.
- Seuls les textes pédagogiques (« Ce que ça change pour vous », « À quoi ça sert ? ») sont rédigés dans les profils, de façon générique.
- Les points du vélo interactif sont placés à titre indicatif sur la photo de profil officielle.
