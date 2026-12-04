# Maximum Kite — les trois bases (données fictives)

Comme une petite base de données : un fichier par sujet, reliés par des identifiants.

```
        Base MATOS                                   Base RÉSERVATIONS
  ┌──────────────┐                            ┌───────────────────┐
  │ Parc         │◀── id ─────────────────────│ Réservations      │  matos = id(s) de pièces
  │  id (clé)    │                            │  resa (clé)       │
  └──────────────┘                            └───────────────────┘
        ▲  ▲                                          ▲
   id   │  │ id                                       │ resa
  ┌─────┴──┴─────┐                            ┌───────┴───────────┐
  │ Dégâts       │   ┌──────────────┐ resa ──▶│ Messages          │
  └──────────────┘   │ Utilisations │─────────┘ Demandes · Vent   │
                     │ id + resa    │          └───────────────────┘
  Brief              └──────────────┘
```

## Base Matos — `matos.json` · Google Sheet « Maximum Kite — Matos »

| Onglet | Une ligne = | Clé | Écrit par | Lu par |
|---|---|---|---|---|
| Parc | une pièce de matos | `id` | l'école (à la main) | Gréeur, Accueil |
| Dégâts | un dégât | `id` → Parc | Gréeur | Gréeur, Accueil (pièces immobilisées) |
| Utilisations | une pièce sortie en cours | `id` → Parc, `resa` → Réservations | Accueil | Gréeur (plus tard : usure à l'heure) |
| Brief | un passage du brief du lundi | `date` | Gréeur (n8n) | page du Gréeur |

## Base Réservations — `reservations.json` · Google Sheet « Maximum Kite — Réservations »

| Onglet | Une ligne = | Clé | Écrit par | Lu par |
|---|---|---|---|---|
| Vent | un jour (vent par créneau) | `date` | en dur pour la démo ; plus tard source météo ou l'école | Accueil |
| Demandes | un message reçu | `id` | Accueil (n8n ou page) | Accueil |
| Réservations | un cours | `resa` | Accueil | Accueil, planning |
| Messages | un message envoyé | `resa` | Accueil | l'équipe |

## Base Events — `events.json` · Google Sheet « Maximum Kite — Events »

| Onglet | Une ligne = | Clé | Écrit par | Lu par |
|---|---|---|---|---|
| Events | un event | `event` | l'école ; `conseil` par n8n (17h), `decision` par la page | Capitaine |
| Inscriptions | une demande / un rider | `insc`, `event` → Events | Capitaine (n8n ou page) | Capitaine |
| Annonces | un message envoyé à un rider | `annonce` ; `event`, `insc` → Inscriptions | Capitaine | l'équipe |
| Médias | une vidéo de session | `media`, `event` | les moniteurs (formulaire n8n ou page) | Capitaine |
| Publications | une story / un reel préparé | `pub`, `event` | Capitaine | l'équipe |

Le Capitaine lit aussi **Vent** et **Réservations** (base Réservations : vent prévu, moniteurs et matos pris par les cours) et **Parc** / **Dégâts** (base Matos : ce qu'on peut prêter). Il n'écrit que dans Events.

Les règles de l'école (tarifs, créneaux, moniteurs, tailles) sont dans `reservations.json` → `regles` : ce sont des réglages, pas des données qui bougent.

Les colonnes exactes de chaque onglet (types, listes, données perso, conservation) sont dans `contrat.json` : c'est lui qui génère les Excel de `generes/` et les Gardes n8n.
