# Maximum Kite — école de kite & wing, marina du Gosier

Prospect. Trois agents proposés dans le pitch : **Le Gréeur** (matos), **L'Accueil** (vacanciers), **Le Capitaine** (events + Insta). Démos faites : les trois.

| Agent | Ce que fait la démo | Page | Détails |
|---|---|---|---|
| Le Gréeur | Un moniteur décrit un dégât en une phrase → la pièce est retrouvée, l'état du parc et le budget de renouvellement se recalculent | [lien](https://claude.ai/artifact/8G5RXqhYTsB3GqLTWjxQsu) | [règles](greeur/docs/regles.md) · [script de démo](greeur/docs/script-demo.md) |
| L'Accueil | Un vacancier écrit sur Insta ou par mail → créneau vérifié (vent, moniteur, matos, âge), réponse dans sa langue ; après le cours : utilisations du matos + photos, avis Google, code −10 % | [lien](https://claude.ai/artifact/TrBdK7B3eJTndSf89RuKbB) | [règles](accueil/docs/regles.md) · [script de démo](accueil/docs/script-demo.md) · [prompts](accueil/prompts/README.md) |
| Le Capitaine | Un rider demande à s'inscrire → niveau, places, matos à prêter, accord vidéo ; liste d'attente automatique ; conseil go / no-go la veille (vent, direction, moniteurs, matos) avec report, **décision à l'école** ; relance des events pas remplis ; vidéos de session → story + reel (seulement les personnes d'accord) | [lien](https://claude.ai/artifact/QwubjzcoAWA9hKg77qVBiQ) | [règles](capitaine/docs/regles.md) · [script de démo](capitaine/docs/script-demo.md) · [prompts](capitaine/prompts/README.md) |

Tout se gère depuis les pages : pas d'email ni de WhatsApp à suivre. Instagram et WhatsApp ne sont **pas branchés** (compte Meta Business nécessaire) : l'Accueil tourne sur des messages en dur et marque les envois « simulés ». On met ces blocs en place une fois le projet gagné.

## Les données : trois bases métier + une base de gouvernance

Les Google Sheets du dossier partagé VA Gwada (IDs dans [sheets.json](sheets.json)), schéma dans [data/README.md](data/README.md) :
- **Matos** : Parc, Dégâts, Utilisations, Brief. Le Gréeur l'écrit, l'Accueil la lit et y ajoute les utilisations.
- **Réservations** : Vent, Demandes, Réservations, Messages. L'Accueil l'écrit, le Capitaine lit le vent et les cours.
- **Events** : Events, Inscriptions, Annonces, Médias, Publications. Propre au Capitaine.

```
Insta / email (plus tard)
  └─ pour l'instant : formulaire n8n
          │
          ▼                    lit / écrit
        n8n  ─────────────▶  Matos  ◀──────────── page du Gréeur
          │                    ▲
          ├──────────────▶  Réservations ◀─────── page de l'Accueil
          │                    ▲ vent, cours (lus)
          └──────────────▶  Events ◀───────────── page du Capitaine
```

Sans connecteur Google Sheets (Saskia en rendez-vous, par exemple), les pages tournent sur les données de démo intégrées.

## Montrer une démo (Saskia)

Ouvrir le lien de la page sur téléphone ou tablette, « Revenir aux données de démo », suivre le script de démo de l'agent. Pas besoin du Mac de Roxane.

## Faire tourner n8n (Roxane)

Les 4 workflows du Gréeur et de l'Accueil sont déjà importés dans le n8n de Roxane. Les 3 du Capitaine (demande d'inscription, conseil go / no-go de 17h, story et reel d'une session) sont à importer depuis `capitaine/n8n/`, branchés sur la Google Sheet « Maximum Kite — Events ». Ne pas activer le conseil de 17h tant qu'on est en démo.

**Depuis la gouvernance by design** (voir [docs/gouvernance.md](../../docs/gouvernance.md)) : le Journal vit dans une 3e Google Sheet, **« Maximum Kite — Gouvernance »** (onglet Journal, en-têtes de `data/generes/gouvernance.xlsx`) : la traçabilité ne se mélange pas aux données métier et a ses propres droits d'accès, réimporter les 4 workflows, importer les 2 workflows de `gouvernance/n8n/` (Purge — ne pas l'activer en démo ; Journal des erreurs), puis choisir « Gouvernance — Journal des erreurs » comme *Error workflow* dans les Settings de chaque workflow. Rapport QA : [gouvernance/rapport-qa.md](gouvernance/rapport-qa.md).

Pour une autre instance (Saskia) :
1. `npx n8n`, puis importer les `*.json` de `greeur/n8n/`, `accueil/n8n/` et `capitaine/n8n/` (menu ⋯ → Import from File).
2. Choisir les credentials Google Sheets et Anthropic sur les nodes. Ou : créer `credentials.local.json` à la racine du client (format en tête de `tools/build.py`), relancer le build et importer les `*.local.json`.
3. Tester l'Accueil : ouvrir « Accueil — Demande de réservation », *Execute workflow*, remplir le formulaire. La demande arrive dans l'onglet Demandes avec la réponse préparée et la proposition de créneau.
4. « Accueil — Après le cours » : *Execute workflow* clôture les cours confirmés jusqu'à aujourd'hui. Ne pas le publier (activer) tant qu'on est en démo : il tournerait chaque soir à 18h.

Credentials Google en mode Testing : à reconnecter tous les 7 jours tant que l'appli Google n'est pas publiée.

## À creuser avec l'école

**Matos (Gréeur)**
- Son fichier actuel existe-t-il ? Quelles colonnes ?
- Durées de vie réelles par catégorie, prix de rachat actuels.
- Qui signale les dégâts, et depuis quoi.

**Accueil**
- **Vent** : brancher une source météo (Windguru ou équivalent, accès automatisé et prix à vérifier) **ou** des cases à remplir par Max chaque matin. Le format de l'onglet Vent reste le même dans les deux cas. *À traiter dès sa réponse.*
- Tarifs, durées, âges et poids minimum, plages de vent par cours.
- Tableaux de tailles de voile et d'aile selon poids et vent (les moniteurs ont les leurs).
- Prise d'acompte aujourd'hui (lien de paiement, sur place ?), politique d'annulation météo.
- Lien d'avis Google de l'école ; comment les photos sont prises et partagées.
- Où arrivent les demandes aujourd'hui (Insta, WhatsApp, mail, téléphone), et qui répond.

**Capitaine**
- Types d'events réels, prix, niveau demandé, encadrement (riders par moniteur, bateau), minimum d'inscrits.
- Downwind : parcours et directions de vent possibles.
- Qui décide le go / no-go et à quelle heure ; politique de report et de remboursement.
- Comment les vidéos sont filmées et partagées aujourd'hui (GoPro, drone, téléphone), qui poste sur Insta.
- Comment l'accord image est recueilli, et pour les mineurs (EX-16).
