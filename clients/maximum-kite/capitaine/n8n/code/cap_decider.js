// Node "Décider : places, niveau, matos" — mode : Run Once for All Items
// Précédé de : const R, const RC + accueil_regles.js + capitaine_regles.js
// L'IA a lu le message ; ICI le code décide : inscrit, liste d'attente, ou réorienté. Puis on prépare la demande de rédaction.
const today = new Date(); today.setHours(12, 0, 0, 0);
const f = $('Message reçu').first().json;
const demande = { canal: f['Canal'] || 'Instagram', contact: f['Expéditeur'] || '', message: String(f['Message'] || '') };
const rows = n => $(n).all().map(i => i.json);
const events = rows('Lire Events').filter(e => e.event).map(e => ({ ...e, date: aIso(aDate(e.date) || today) }));
const inscs = rows('Lire Inscriptions').filter(i => i.insc);
const ctx = { RC, R, inscs, vent: [], resas: rows('Lire Réservations').filter(r => r.resa), parc: rows('Lire Parc').filter(p => p.id),
  degats: rows('Lire Dégâts').filter(d => d.id), today };

// Lecture prudente (garde.js) : null si l'IA n'a pas répondu un JSON lisible.
const j = jsonIA($input.first().json);
const q = cNormLecture(j, demande, RC, events);
if (!j) q.event = ''; // lecture impossible : rien n'est décidé, l'équipe reprend la main
const ev = events.find(e => e.event === q.event) || null;
const dec = cDecider(q, ev, ctx);
const F = cFaits(RC, q, ev, dec);
const lib = { inscrit: 'Inscrit', attente: "Liste d'attente", niveau: 'Réorienté vers un cours', inconnu_niveau: 'À compléter', ferme: 'Refusé', inconnu: "À l'équipe" }[dec.cas];
const proposition = !j ? 'Lecture IA impossible : à traiter à la main'
  : `${lib}${dec.rang ? ' n°' + dec.rang : ''}${ev ? ' · ' + ev.titre + ' (' + ev.event + ')' : ''}${dec.notes && dec.notes.length ? ' · ' + dec.notes.join(' ; ') : ''}`;
return [{ json: {
  body: corpsIA(cPromptReponse(F, demande.message)),
  _demande: demande, _q: q, _proposition: proposition, _fallback: cReponseType(F),
} }];
