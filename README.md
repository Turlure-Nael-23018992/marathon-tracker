# Marathon 🎬

Mini web app mobile (PWA) pour suivre mes marathons de films : vu / pas vu, date, note sur 10 et commentaire pour chaque film.

**App :** https://turlure-nael-23018992.github.io/marathon-tracker/
Sur le téléphone : ouvrir le lien → *Partager › Sur l'écran d'accueil* (iPhone) ou *⋮ › Installer l'application* (Android).

## Fonctionnalités
- MCU préremplis (39 films, Phases 1 à 6), ordre **chronologique** ou **de sortie**
- Filtre Tous / À voir / Vus, barre de progression, note moyenne, bouton « Prochain »
- Ajout de films et de sagas perso, vue « Toutes les sagas »
- Export / import JSON pour sauvegarder
- 100 % hors ligne, sans compte : les données restent dans le navigateur du téléphone (`localStorage`)

## Structure
| Fichier | Rôle |
|---|---|
| `data.js` | Catalogue intégré (sagas + films). Ajouter une saga ici pour l'avoir pour tout le monde. |
| `app.js` | Logique, rendu et stockage |
| `style.css` | Styles (mobile d'abord, thème sombre) |
| `sw.js` | Service worker (hors ligne). Changer `CACHE` si besoin de forcer une mise à jour. |
| `manifest.webmanifest`, `icons/` | Installation sur l'écran d'accueil |

## Lancer en local
```bash
python -m http.server 8000
# puis http://localhost:8000
```
