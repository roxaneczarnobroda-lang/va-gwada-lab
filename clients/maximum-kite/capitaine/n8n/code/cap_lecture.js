// Node "Préparer la lecture IA" — mode : Run Once for All Items
// Précédé (par tools/build.py) de : const R = {...}, const RC = {...} + accueil_regles.js + capitaine_regles.js + garde.js (corpsIA)
// Le formulaire simule un DM Instagram ou un email : on le remplacera par le vrai canal une fois le projet lancé.
const today = new Date(); today.setHours(12, 0, 0, 0);
const f = $('Message reçu').first().json;
const events = $('Lire Events').all().map(i => i.json).filter(e => e.event);
return [{ json: { body: corpsIA(cPromptLecture(RC, events, today, String(f['Message'] || ''))) } }];
