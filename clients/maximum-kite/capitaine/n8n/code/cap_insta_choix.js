// Node "Ajouter les vidéos et choisir" — mode : Run Once for All Items
// Précédé de : const R, const RC + accueil_regles.js + capitaine_regles.js
// Le moniteur colle une ligne par vidéo : fichier | durée (s) | qui (prénoms ou « non reconnaissable ») | moment (ouverture, action, fin) | ce qu'on voit
// Le CODE choisit les vidéos publiables (accord image de chaque personne) et l'ordre ; l'IA n'écrira que les textes.
const today = new Date(); today.setHours(12, 0, 0, 0);
const f = $('Vidéos de la session').first().json;
const rows = n => $(n).all().map(i => i.json);
const ev = rows('Lire Events').find(e => e.event === String(f['Event']).trim());
if (!ev) throw new Error(`Event ${f['Event']} introuvable dans l'onglet Events`);
const inscs = rows('Lire Inscriptions').filter(i => i.insc);
const anciens = rows('Lire Médias').filter(m => m.media);
let n = Math.max(0, ...anciens.map(m => parseInt(String(m.media).replace(/\D/g, '')) || 0));
const nouveaux = String(f['Vidéos'] || '').split('\n').map(l => l.split('|').map(s => s.trim())).filter(p => p[0])
  .map(([fichier, duree, qui, moment, desc]) => ({ media: 'V-' + String(++n).padStart(2, '0'), date: aIso(aDate(ev.date) || today), event: ev.event, fichier,
    duree_s: aNum(duree) || 10, personnes: qui || 'non reconnaissable', moment: ['ouverture', 'action', 'fin'].includes(moment) ? moment : 'action',
    description: desc || fichier, coup_de_coeur: /♥|coeur|cœur/i.test(desc || '') ? 'oui' : 'non' }));
const sel = cSelection(anciens.concat(nouveaux), ev, inscs, RC);
const F = cFaitsInsta(RC, ev, sel, null);
return [{ json: {
  body: corpsIA(cPromptInsta(F)),
  _medias: nouveaux, _sel: sel, _F: F, _ev: ev, _pubs: cCreneauxPub(RC, today),
} }];
