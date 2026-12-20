# Marathon 🎬

Web app mobile (PWA) pour suivre mes marathons de films et séries : vu / pas vu, épisodes, date, note sur 10 et commentaire.

**App :** https://turlure-nael-23018992.github.io/marathon-tracker/
Sur le téléphone : ouvrir le lien → *Partager › Sur l'écran d'accueil* (iPhone) ou *⋮ › Installer l'application* (Android).

## Contenu
- MCU complet : 39 films, toutes les séries Marvel Studios saison par saison (avec le nombre d'épisodes) et les épisodes spéciaux, de *Eyes of Wakanda* à *Avengers : Doomsday*.
- Ordre **chronologique** (ordre de visionnage de l'histoire) ou **de sortie**.
- Les univers alternatifs (*What If…?*, *X-Men '97*, *Marvel Zombies*, *Your Friendly Neighborhood Spider-Man*) peuvent être masqués.

## Vues
| Onglet | Rôle |
|---|---|
| Séance | Le billet du prochain titre à voir, avec « J'ai vu » ou « Épisode n vu », la suite et le dernier vu |
| Liste | Tous les titres groupés par saga (chrono) ou par phase (sortie). Glisser une ligne vers la droite pour la cocher |
| Affiches | Mur d'affiches qui s'allument quand le titre est vu |
| Bilan | Temps passé, progression par phase, répartition des notes, top 5, sauvegarde |

## Structure
| Fichier | Rôle |
|---|---|
| `data.js` | Catalogue (sagas + titres, rangés dans l'ordre chronologique). Ajouter une saga ici pour l'intégrer à l'app. |
| `app.js` | Logique, rendu et stockage (`localStorage`) |
| `style.css` | Styles, mobile d'abord |
| `sw.js` | Service worker : hors ligne, réseau d'abord pour recevoir les mises à jour |
| `art.js` | Illustrations originales générées pour chaque titre + photos perso (IndexedDB) |
| `fonts/` | Archivo (variable, OFL), servie en local pour le hors ligne |

## Lancer en local
```bash
python -m http.server 8000
# puis http://localhost:8000
```
