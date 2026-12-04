# Rapport QA — Maximum Kite

> Généré par `tools/qa.py` à chaque build. Ne pas modifier à la main.

**⚠️ QA passée avec réserves** · niveau **demo** · hébergement **standard** · contrat de données `941e34d675`

Cahier de tests `b8632b3703` : **non validé par un testeur**

## Ce que nous vous garantissons

| | Exigence | Comment c'est vérifié | Résultat |
|---|---|---|---|
| EX-01 | Aucune réponse rédigée par l'IA n'est envoyée à un vacancier sans relecture de l'équipe. | IA-ACTION · JOURNAL · 1/1 scénarios | ✅ respectée |
| EX-02 | Les prix, créneaux, moniteurs et le matos sont décidés par les règles de l'école, jamais par l'IA. | IA-GARDE · 3/3 scénarios | ✅ respectée |
| EX-03 | Une pièce immobilisée par le Gréeur n'est jamais proposée pour un cours. | 2/2 scénarios | ✅ respectée |
| EX-04 | Si l'IA ne répond pas ou répond n'importe quoi, rien n'est réservé et l'équipe reprend la main. | IA-GARDE · 4/4 scénarios | ✅ respectée |
| EX-05 | Seules des données conformes au format convenu sont écrites dans les fichiers de l'école. | CONTRAT · GARDE-ECRITURE · ECRITURE-PROPRIETAIRE · 3/3 scénarios | ✅ respectée |
| EX-06 | Chaque écriture automatique est traçable : quoi, quand, quelle version des règles, quelle validation. | JOURNAL · 4/4 scénarios | ✅ respectée |
| EX-07 | Les données personnelles des vacanciers sont limitées au nécessaire et purgées passé leur durée de conservation. | PERSO · PURGE · 2/2 scénarios | ⚠️ avec réserves |
| EX-08 | Les données ne partent que vers les services déclarés, aucun secret n'est stocké dans le code. | SORTIES · SECRETS · IA-ADAPTATEUR | ⚠️ avec réserves |
| EX-09 | Durées de conservation validées par l'école ; contrat de sous-traitance (RGPD) signé. | manuel : Validation écrite de l'école + contrat signé, référencés dans validations.json | 🕓 contrôle manuel à faire |
| EX-10 | Les accès (Google, n8n, IA) sont nominatifs et retirables en fin de contrat ; l'appli Google est publiée (plus de mode Testing). | manuel : Liste des accès revue + procédure de sortie testée | 🕓 contrôle manuel à faire |
| EX-11 | Une erreur d'exécution est journalisée dans l'onglet Journal, visible par l'équipe. | JOURNAL-ERREURS · manuel : Dans n8n, chaque workflow a « Gouvernance — Journal des erreurs » comme Error workflow (Settings) | 🕓 contrôle manuel à faire |
| EX-12 | L'historique d'exécutions de n8n ne conserve pas les données des vacanciers au-delà du nécessaire. | manuel : Instance n8n réglée pour ne garder que les exécutions en erreur, avec une durée de rétention courte (variables EXECUTIONS_DATA_*) — à vérifier sur la version installée | 🕓 contrôle manuel à faire |
| EX-13 | Le go / no-go d'un event est toujours décidé par l'école : le Capitaine conseille, il ne décide pas et ne prévient personne tout seul. | ECRITURE-PROPRIETAIRE · IA-ACTION · 3/3 scénarios | ✅ respectée |
| EX-14 | Une inscription (places, niveau, liste d'attente, matos prêté) est décidée par les règles de l'école, jamais par l'IA ; si l'IA ne répond pas, personne n'est inscrit. | IA-GARDE · 6/6 scénarios | ✅ respectée |
| EX-15 | Aucune vidéo n'est proposée à la publication si une personne reconnaissable n'a pas donné son accord ; rien n'est publié sans validation. | IA-ACTION · 4/4 scénarios | ✅ respectée |
| EX-16 | L'accord pour apparaître sur les vidéos est recueilli par écrit à l'inscription (par un parent pour un mineur). | manuel : Formulation de l'accord validée avec l'école, et preuve conservée (onglet Inscriptions, colonne image_ok + message d'origine) | 🕓 contrôle manuel à faire |

## QA gates

| Gate | Ce qui est vérifié | Résultat |
|---|---|---|
| VALIDATION-TESTEUR | Le cahier de tests (exigences, scénarios, contrat) est validé par un testeur indépendant et n'a pas changé depuis | ⚠️ 1 constat(s) |
| CONTRAT | Contrat de données complet ; données de démo et Excel générés conformes (même validateur que n8n) | ✅ |
| PERSO | Chaque donnée personnelle a une finalité et une durée de conservation ; aucune dans le Journal | ⚠️ 1 constat(s) |
| ECRITURE-PROPRIETAIRE | Chaque onglet n'est écrit que par l'agent déclaré, dans les fichiers déclarés | ✅ |
| GARDE-ECRITURE | Chaque écriture passe par un node Garde à jour du contrat | ✅ |
| JOURNAL | Chaque écriture est tracée (version, validation) dans l'onglet Journal | ✅ |
| JOURNAL-ERREURS | Un workflow trace les erreurs d'exécution dans le Journal | ✅ |
| IA-ADAPTATEUR | Modèle et endpoint IA viennent du manifeste, jamais du code | ✅ |
| IA-GARDE | Toute réponse IA est relue par du code (lecture prudente, repli) avant usage | ✅ |
| IA-ACTION | Aucune action vers l'extérieur en aval d'une IA sans validation humaine | ✅ |
| SORTIES | Les données ne partent que vers les domaines déclarés | ⚠️ 7 constat(s) |
| SECRETS | Aucun secret ni credential dans le repo | ✅ |
| PURGE | Les données personnelles sont purgées automatiquement à échéance | ⚠️ 2 constat(s) |
| SCENARIOS | Scénarios de test issus des exigences du client : tous passent | ✅ |

## Constats

**VALIDATION-TESTEUR**
- ⚠️ Cahier de tests b8632b3703 pas encore validé par un testeur (python3 tools/qa.py maximum-kite --signer "Prénom")

**CONTRAT**
- matos/Parc : 18 lignes de démo validées
- matos/Dégâts : 10 lignes de démo validées
- matos/Utilisations : 7 lignes de démo validées
- reservations/Vent : 7 lignes de démo validées
- reservations/Demandes : 4 lignes de démo validées
- reservations/Réservations : 8 lignes de démo validées
- reservations/Messages : 1 lignes de démo validées
- events/Events : 4 lignes de démo validées
- events/Inscriptions : 20 lignes de démo validées
- events/Annonces : 1 lignes de démo validées
- events/Médias : 6 lignes de démo validées

**PERSO**
- ⚠️ matos/Utilisations.client : copie de reservations.Réservations.client — minimisation : le lien par clé suffit, colonne à supprimer
- 21 colonnes de données personnelles déclarées, chacune avec finalité et durée
- Des messages de vacanciers sont envoyés au fournisseur IA (Anthropic (API directe)) : couvert par le contrat de sous-traitance (EX-09)

**JOURNAL**
- Utilisations ← accueil · validation : non requise — calcul par les règles
- Messages ← accueil · validation : modèle fixe — pas de texte généré par l'IA
- Réservations ← accueil · validation : non requise — changement de statut par les règles
- Demandes ← accueil · validation : humaine — réponse IA en attente de validation dans la page, rien n'est envoyé
- Events ← capitaine · validation : non requise — conseil calculé par les règles ; la décision et les messages restent à l'école
- Inscriptions ← capitaine · validation : humaine — inscription « Nouveau », réponse IA à valider dans la page, rien n'est envoyé
- Publications ← capitaine · validation : humaine — story et reel « À valider » dans la page, rien n'est publié
- Médias ← capitaine · validation : non requise — fiches saisies par le moniteur
- Demandes ← gouvernance · validation : non requise — durées de conservation du contrat
- Réservations ← gouvernance · validation : non requise — durées de conservation du contrat
- Inscriptions ← gouvernance · validation : non requise — durées de conservation du contrat
- Annonces ← gouvernance · validation : non requise — durées de conservation du contrat
- Médias ← gouvernance · validation : non requise — durées de conservation du contrat
- Publications ← gouvernance · validation : non requise — durées de conservation du contrat
- Brief ← greeur · validation : non requise — calcul par les règles, sans IA
- Dégâts ← greeur · validation : humaine — dégât « À traiter » dans la page du Gréeur

**IA-ADAPTATEUR**
- Modèle : claude-haiku-5-5 · Anthropic (API directe)

**IA-GARDE**
- 6 appels IA, tous suivis d'une relecture par le code

**SORTIES**
- ⚠️ cdnjs.cloudflare.com : autorisé en démo seulement — librairie Excel des pages de démo — à embarquer avant la prod
- ⚠️ claude.ai : autorisé en démo seulement — pages de démo hébergées en artefact (window.claude) — remplacées par l'hébergement du client en prod
- ⚠️ exemple-inscription.fr : autorisé en démo seulement — lien d'inscription aux events fictif
- ⚠️ exemple-paiement.fr : autorisé en démo seulement — lien d'acompte fictif
- ⚠️ fonts.googleapis.com : autorisé en démo seulement — polices des pages de démo — à embarquer avant la prod
- ⚠️ g.page : autorisé en démo seulement — lien d'avis Google fictif
- ⚠️ photos.app.goo.gl : autorisé en démo seulement — album photo fictif
- api.anthropic.com : IA — lecture et rédaction (aucune décision)
- docs.google.com : Google Sheets du client (bases)

**SECRETS**
- 71 fichiers du repo scannés

**PURGE**
- ⚠️ Utilisations (client) : purge automatique impossible (pas de clé unique) — purge manuelle à prévoir
- ⚠️ Messages (contact, texte) : purge automatique impossible (pas de clé unique) — purge manuelle à prévoir
- Demandes : purge automatique (contact 180 j, message 180 j, resume 180 j, reponse 180 j)
- Réservations : purge automatique (client 1095 j, contact 1095 j, participants 30 j)
- Inscriptions : purge automatique (contact 365 j, nom 365 j, image_ok 1095 j, message 180 j, reponse 180 j)
- Annonces : purge automatique (contact 365 j, texte 365 j)
- Médias : purge automatique (personnes 365 j, description 365 j)
- Publications : purge automatique (textes 365 j, legende 365 j)

**SCENARIOS**
- 32 scénarios dans 2 fichier(s), 32 réussis

## Avant la mise en production

Passer `niveau` à `prod` dans `gouvernance/gouvernance.json` rend tout ceci bloquant :

- [ ] Cahier de tests b8632b3703 pas encore validé par un testeur (python3 tools/qa.py maximum-kite --signer "Prénom")
- [ ] matos/Utilisations.client : copie de reservations.Réservations.client — minimisation : le lien par clé suffit, colonne à supprimer
- [ ] cdnjs.cloudflare.com : autorisé en démo seulement — librairie Excel des pages de démo — à embarquer avant la prod
- [ ] claude.ai : autorisé en démo seulement — pages de démo hébergées en artefact (window.claude) — remplacées par l'hébergement du client en prod
- [ ] exemple-inscription.fr : autorisé en démo seulement — lien d'inscription aux events fictif
- [ ] exemple-paiement.fr : autorisé en démo seulement — lien d'acompte fictif
- [ ] fonts.googleapis.com : autorisé en démo seulement — polices des pages de démo — à embarquer avant la prod
- [ ] g.page : autorisé en démo seulement — lien d'avis Google fictif
- [ ] photos.app.goo.gl : autorisé en démo seulement — album photo fictif
- [ ] Utilisations (client) : purge automatique impossible (pas de clé unique) — purge manuelle à prévoir
- [ ] Messages (contact, texte) : purge automatique impossible (pas de clé unique) — purge manuelle à prévoir
- [ ] EX-09 : Validation écrite de l'école + contrat signé, référencés dans validations.json
- [ ] EX-10 : Liste des accès revue + procédure de sortie testée
- [ ] EX-11 : Dans n8n, chaque workflow a « Gouvernance — Journal des erreurs » comme Error workflow (Settings)
- [ ] EX-12 : Instance n8n réglée pour ne garder que les exécutions en erreur, avec une durée de rétention courte (variables EXECUTIONS_DATA_*) — à vérifier sur la version installée
- [ ] EX-16 : Formulation de l'accord validée avec l'école, et preuve conservée (onglet Inscriptions, colonne image_ok + message d'origine)

## Versions livrées

| Workflow | Version |
|---|---|
| Accueil — Après le cours | `daf34fb0da` |
| Accueil — Demande de réservation | `1554778044` |
| Capitaine — Conseil go / no-go de la veille | `0d508493db` |
| Capitaine — Demande d'inscription | `e720692eba` |
| Capitaine — Story et reel d'une session | `34f78ba249` |
| Gouvernance — Journal des erreurs | `a908b2ef3a` |
| Gouvernance — Purge des données personnelles | `e689e709c7` |
| Gréeur — Brief matos du lundi | `d7daeb3ecd` |
| Gréeur — Signalement d'un dégât | `93d9b41161` |
