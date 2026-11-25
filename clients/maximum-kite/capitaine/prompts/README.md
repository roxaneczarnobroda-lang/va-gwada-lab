# Prompts — Le Capitaine

Les consignes sont dans `capitaine/n8n/code/capitaine_regles.js`, utilisées telles quelles par la page et par n8n. On les modifie là, puis `python3 tools/build.py`.

## 1. Lecture d'une demande d'inscription (`cPromptLecture`) — modèle rapide

Variables : la date du jour, la liste des events à venir (code, titre, date, type), les niveaux avec leur définition, le message.
Sortie : JSON `{langue, nom, event, nb, niveau, matos_perso, image_ok, question, resume}`.
Vérifié par `cNormLecture` : event, niveau et oui/non hors liste → vide. Si la lecture échoue dans n8n, rien n'est décidé.
Consigne clé : **ne pas surestimer le niveau** (2 cours d'initiation = initié, pas autonome).

## 2. Réponse à la demande (`cPromptReponse`)

Variables : les **faits** de `cFaits` (cas : inscrit, liste d'attente, niveau insuffisant, niveau à demander, event passé, inconnu ; event, date, RDV, prix, paiement, matos, accord vidéo, ce qu'il faut demander).
Consignes : langue et ton du message, 90 mots, uniquement les faits, liens tels quels. Secours : `cReponseType` (FR/EN).

## 3. Story et reel (`cPromptInsta`)

Variables : `cFaitsInsta` (event, date, vent, **prénoms autorisés**, clips choisis par le code avec ce qu'on y voit).
Sortie : JSON `{story: [{media, texte}], legende}` ; vérifié par `cNormInsta` (un texte par clip retenu, rien d'autre).
Consignes : 6 mots max par clip, légende FR puis EN, ne nommer que les prénoms autorisés, rien d'inventé. Secours : `cInstaType`.

## 4. Story de relance (`cPromptRelance`)

Texte court (25 mots, FR + EN) avec le nombre de places restantes. Pas de lien : il va en sticker.

## Pistes
- Donner à l'IA 3 vraies légendes de l'école pour coller à son ton.
- Tester le créole guadeloupéen sur de vrais messages avant de le promettre.
- Garder la conversation quand un rider répond à une question (niveau, matos) au lieu de traiter chaque message seul.
