# Facturation Vidange Goedert

Application web : on coche les prestations, le total se calcule et la facture sort en PDF.

- `index.html` : l'application (tarifs par défaut dans `DEF`, calcul dans `calc`)
- `local.js` : enregistrement dans le navigateur, partage du PDF, sauvegarde
- `sw.js`, `manifest.webmanifest` : installation sur l'écran d'accueil et usage hors ligne
- `jspdf-4.2.1.umd.min.js` : bibliothèque jsPDF (licence MIT)

Aucune facture ni aucun client ne se trouve dans ce dépôt : ces données restent sur l'appareil de l'utilisateur.
