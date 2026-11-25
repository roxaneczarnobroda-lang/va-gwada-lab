# Le Capitaine — ce que l'agent vérifie, et d'où viennent les chiffres

Les règles vivent dans **un seul fichier** : `capitaine/n8n/code/capitaine_regles.js`. Il s'appuie sur les outils de l'Accueil (`accueil_regles.js` : dates, vent, moniteurs pris, pièces immobilisées). `tools/build.py` injecte les deux dans la page et dans les nodes Code n8n : la page et n8n décident pareil. Les paramètres (types d'events, niveaux, plages de vent, Insta) sont dans `data/events.json` → `regles`.

## Qui fait quoi

| Étape | Qui | Détail |
|---|---|---|
| Lire une demande d'inscription (event, nombre, niveau, matos, accord vidéo, langue) | IA (Haiku) | JSON vérifié par le code : event, niveau, oui/non hors liste → valeur sûre |
| Inscrire, mettre en liste d'attente, réorienter | **Code** | Niveau, places, matos à prêter |
| Rédiger la réponse | IA | Uniquement à partir des faits calculés. Réponse type FR/EN si l'IA ne répond pas |
| Conseil go / no-go | **Code** | La veille à 17h (n8n) ; visible à tout moment dans la page |
| **Décision go / no-go** | **L'école** | Bouton dans la page. Le Capitaine ne décide jamais |
| Messages go, report, annulation, place libérée, relance | **Modèles fixes** (FR, EN, DE, ES) | Pas d'IA : ils partent sur un clic, ils doivent être prévisibles |
| Choisir les vidéos publiables, l'ordre et les coupes | **Code** | Accord image de chaque personne reconnaissable |
| Textes de la story, légende du reel, story de relance | IA | Relus et validés avant programmation |
| Montage des vidéos | **Humain** | Le Capitaine donne le plan (ordre, secondes à garder, textes) ; montage dans Instagram ou CapCut |

## Inscription

| Vérification | Règle |
|---|---|
| Niveau | `débutant → initié → autonome → confirmé`. Downwind et session coucher de soleil : autonome. Clinic wing : initié. Niveau inconnu → on le demande, on n'inscrit pas. Trop bas → réorienté vers des cours de perfectionnement (l'Accueil) |
| Places | Inscrit + Place proposée comptent. Plus de place → liste d'attente, dans l'ordre d'arrivée |
| Matos de l'école | Pour ceux qui n'ont pas leur matos : pièces de la bonne catégorie, ni immobilisées par le Gréeur, ni prises par un cours de l'Accueil sur le créneau. Plus assez → liste d'attente |
| Accord vidéo | Noté à l'inscription (`image_ok`). Inconnu → demandé dans la réponse |

## Liste d'attente

À un désistement, la place va au premier de la liste dont le groupe tient dans les places libres : statut « Place proposée », message fixe avec un délai de 12 h. « Il confirme » → Inscrit. « Pas de réponse » → la place passe au suivant.

## Go / no-go

| Vérification | Règle | Base |
|---|---|---|
| Vent | Dans la plage du type d'event. À moins de 2 nds d'une limite → « Limite » | Vent (Réservations) |
| Direction | Downwind : E, ENE, ESE, NE (**inventé**, dépend du parcours) | Vent |
| Moniteurs | 1 pour 4 riders (6 en session), parmi Théo et Inès **moins ceux déjà sur un cours de l'Accueil** | Réservations |
| Matos à prêter | Comme à l'inscription | Parc, Dégâts (Matos) + Réservations |
| Inscrits | Minimum par type (downwind 4, clinic 2, session 3) | Inscriptions |
| Bateau | Rappel seulement, pas suivi | — |

Résultat : Go, Limite ou No-go. Si No-go : la première date de report qui passe tout sur les 7 jours suivants (même créneau d'abord). L'école choisit : Go, report ou annulation ; chaque inscrit reçoit le message fixe dans sa langue.

## Relance

Event ouvert, à 7 jours ou moins, rempli à moins de 50 % → story d'annonce (texte IA) + message aux riders **au bon niveau** déjà venus à un event, ou ayant fini un cours à l'Accueil (pour une clinic wing). Un message par contact, pas les déjà inscrits.

## Instagram

- Une vidéo est **publiable** si toutes les personnes reconnaissables ont dit oui à leur inscription. Refus ou accord inconnu → écartée, avec la raison.
- Story : ouverture → action (coups de cœur d'abord) → fin, 5 clips max, 15 s max chacun, publiée à 19h.
- Reel : 4 clips max (coups de cœur d'abord), 30 s en tout, le lendemain à 12h.
- L'IA ne peut nommer que les prénoms autorisés ; elle n'invente ni chiffre ni lieu.

## Hypothèses inventées pour la démo (à caler avec l'école)

- Types d'events, prix (downwind 45 €, clinic 60 €, session 20 €), plages de vent, directions, encadrement, minimums d'inscrits.
- Niveaux et leur définition (donnée à l'IA pour lire les messages).
- Horaires de publication Insta, durées des clips, hashtags.
- Liens d'inscription et de paiement **factices**.

## Ce qui reste simulé

- **Réception** : pas d'Instagram ni d'email branché (formulaire n8n à la place).
- **Envoi et publication** : « Envoi simulé », « Programmée (simulé) ». Publier sur Instagram demande un compte Meta Business et l'API Instagram Graph.
- **Vidéos** : des fiches (fichier, durée, qui, ce qu'on voit), pas de vrais fichiers. Plus tard : un dossier Drive par session où les moniteurs déposent.
- **Paiement** : rien n'est encaissé.
- **L'Accueil ne voit pas encore les events** : un moniteur pris par un event peut encore être proposé pour un cours. À brancher si le projet est lancé.
