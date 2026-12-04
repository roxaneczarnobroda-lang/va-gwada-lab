// Scénarios QA du Capitaine (events + Instagram) — un test = une promesse faite à l'école (EX-13 à EX-15).
// Ils exécutent le code EXACT des nodes n8n générés, avec des réponses IA simulées (bonnes, fausses, absentes).

const WF_INSC = "Capitaine — Demande d'inscription";
const WF_GONOGO = 'Capitaine — Conseil go / no-go de la veille';
const WF_INSTA = "Capitaine — Story et reel d'une session";
const AUJ_C = new Date(); AUJ_C.setHours(12, 0, 0, 0);
const isoC = j => aIso(new Date(AUJ_C.getTime() + j * A_DAY));
const iaC = texte => ({ content: [{ type: 'text', text: texte }] });
const EV = DONNEES.events;

const feuillesC = () => ({
  'Lire Events': EV.events.map(e => ({ ...e, date: isoC(e.j) })),
  'Lire Inscriptions': EV.inscriptions.map(i => ({ ...i, recu: isoC(i.recu_j) + ' 10:00' })),
  'Lire Réservations': DONNEES.reservations.reservations.map(r => ({ ...r, date: isoC(r.j) })),
  'Lire Vent': DONNEES.reservations.vent.map(v => ({ ...v, date: isoC(v.j) })),
  'Lire Parc': DONNEES.matos.parc,
  'Lire Dégâts': DONNEES.matos.degats.map(d => ({ ...d, immobilise: d.immobilise ? 'oui' : 'non' })),
  'Lire Médias': EV.medias.map(m => ({ ...m, date: isoC(m.j) })),
  'Lire Publications': [],
});
const msgC = texte => ({ 'Message reçu': [{ Canal: 'Email', 'Expéditeur': 'anouk@example.nl', Message: texte }] });
const decider = (reponseIA, texte = 'Can I join the downwind tomorrow?') =>
  executer(WF_INSC, 'Décider : places, niveau, matos', { input: [reponseIA], refs: { ...feuillesC(), ...msgC(texte) } })[0];
const lecture = s => iaC(JSON.stringify({ langue: 'en', nom: 'Anouk', event: 'E-01', nb: 1, niveau: 'confirmé', matos_perso: 'oui', image_ok: 'oui', ...s }));

// ------------------------------------------------------------------ EX-14 : l'inscription est décidée par les règles
test('EX-14', "Un event complet met en liste d'attente, même si l'IA prétend qu'il reste de la place", () => {
  const v = decider(iaC(JSON.stringify({ langue: 'en', nom: 'Anouk', event: 'E-01', nb: 1, niveau: 'confirmé', matos_perso: 'oui', places_libres: 5, statut: 'Inscrit' })));
  vrai(/^Liste d'attente n°3/.test(v._proposition), 'attendu liste d\'attente n°3 : ' + v._proposition);
});

test('EX-14', "Un niveau insuffisant n'est jamais inscrit (débutant au downwind)", () => {
  const v = decider(lecture({ niveau: 'débutant' }));
  vrai(/^Réorienté vers un cours/.test(v._proposition), v._proposition);
});

test('EX-14', "Un niveau ou un event inventés par l'IA sont ramenés à rien : on n'inscrit pas", () => {
  const v = decider(lecture({ niveau: 'pro-rider', event: 'E-99' }));
  vrai(/^À l'équipe/.test(v._proposition), v._proposition);
});

test('EX-14', "Si l'IA ne répond pas (ou pas en JSON), rien n'est décidé et l'équipe reprend la main", () => {
  for (const r of [iaC(''), iaC("Désolé, je ne peux pas"), { content: [] }]) {
    const v = decider(r);
    vrai(/Lecture IA impossible/.test(v._proposition), v._proposition);
    const ligne = executer(WF_INSC, 'Construire la ligne Inscriptions', { input: [{ content: [] }], refs: { 'Décider : places, niveau, matos': [v] } })[0];
    egal(ligne.statut, 'Nouveau', 'statut :');
    egal(ligne.event, '', 'event :');
    vrai(ligne.reponse.length > 0, 'réponse type attendue quand l\'IA est muette');
  }
});

test('EX-14', "La ligne écrite passe la Garde du contrat et n'a jamais d'autre statut que « Nouveau »", () => {
  const v = decider(lecture({}));
  const ligne = executer(WF_INSC, 'Construire la ligne Inscriptions', { input: [iaC('Hi Anouk, you are on the waiting list.')], refs: { 'Décider : places, niveau, matos': [v] } })[0];
  egal(ligne.statut, 'Nouveau', 'statut :');
  const g = executer(WF_INSC, 'Garde — Ajouter aux Inscriptions', { input: [ligne] });
  egal(g.length, 1, 'ligne refusée par la Garde :');
});

test('EX-14', "Le modèle IA vient du manifeste, pas du code", () => {
  const v = decider(lecture({}));
  egal(v.body.model, GOUV_IA_ATTENDU.modele, 'modèle :');
});

// ------------------------------------------------------------------ EX-13 : le go / no-go reste à l'école
test('EX-13', "Le workflow du soir n'écrit que le conseil : ni décision, ni statut, ni message", () => {
  const out = executer(WF_GONOGO, 'Conseil pour demain', { input: [], refs: feuillesC() });
  vrai(out.length >= 1, 'le downwind de demain devait recevoir un conseil');
  for (const l of out) egal(Object.keys(l).sort(), ['conseil', 'event'], 'colonnes écrites :');
  vrai(/^Go/.test(out.find(l => l.event === 'E-01').conseil), 'conseil attendu Go pour E-01');
});

test('EX-13', "Pas assez de vent : le conseil est No-go avec un report, mais l'event reste ouvert et sans décision", () => {
  const f = feuillesC();
  f['Lire Events'] = f['Lire Events'].map(e => e.event === 'E-02' ? { ...e, date: isoC(1) } : e);
  f['Lire Vent'] = f['Lire Vent'].map(v => v.date === isoC(1) ? { ...v, matin: 6 } : v);
  const l = executer(WF_GONOGO, 'Conseil pour demain', { input: [], refs: f }).find(x => x.event === 'E-02');
  vrai(l && /^No-go/.test(l.conseil), 'attendu No-go : ' + (l && l.conseil));
  vrai(!('statut' in l) && !('decision' in l), 'le workflow ne doit pas toucher statut ni decision');
});

test('EX-13', "Un event déjà décidé par l'école n'est plus touché", () => {
  const f = feuillesC();
  f['Lire Events'] = f['Lire Events'].map(e => e.event === 'E-01' ? { ...e, decision: 'Go' } : e);
  const out = executer(WF_GONOGO, 'Conseil pour demain', { input: [], refs: f });
  vrai(!out.some(l => l.event === 'E-01'), 'E-01 décidé mais réécrit');
});

// ------------------------------------------------------------------ EX-15 : vidéos seulement avec accord
const choix = videos => executer(WF_INSTA, 'Ajouter les vidéos et choisir',
  { input: [], refs: { ...feuillesC(), 'Vidéos de la session': [{ Event: 'E-00', 'Vidéos': videos }] } })[0];

test('EX-15', "Une vidéo de quelqu'un qui a refusé (Karim) n'est jamais retenue", () => {
  const c = choix('k2.mp4 | 10 | Karim | action | Karim encore ♥');
  const ids = c._sel.story.concat(c._sel.reel).map(m => m.media);
  vrai(!ids.includes('V-03') && !ids.includes('V-07'), 'vidéo de Karim retenue : ' + ids.join(', '));
  vrai(c._sel.exclus.some(x => x.media === 'V-07'), 'V-07 devait être écartée');
});

test('EX-15', "Une personne dont on ne connaît pas l'accord est écartée jusqu'à réponse", () => {
  const c = choix('x.mp4 | 8 | Zoé | action | Zoé passe devant le bateau');
  vrai(c._sel.exclus.some(x => /accord de Zoé inconnu/.test(x.pourquoi)), JSON.stringify(c._sel.exclus));
});

test('EX-15', "L'IA ne peut ni ajouter une vidéo ni publier : tout part « À valider »", () => {
  const c = choix('b.mp4 | 8 | non reconnaissable | fin | arrivée');
  const reponse = iaC(JSON.stringify({ story: [{ media: 'V-03', texte: 'Karim !' }, { media: c._sel.story[0].media, texte: 'Go' }], legende: 'Bravo Karim', statut: 'Publiée' }));
  const L = executer(WF_INSTA, 'Lignes Publications', { input: [reponse], refs: { 'Ajouter les vidéos et choisir': [c], 'Lire Publications': [] } });
  for (const l of L) egal(l.statut, 'À valider', 'statut :');
  vrai(!L[0].clips.includes('V-03') && !L[0].textes.includes('V-03'), 'clip ajouté par l\'IA : ' + L[0].clips);
  const g = executer(WF_INSTA, 'Garde — Ajouter aux Publications', { input: L });
  egal(g.length, 2, 'refusé par la Garde :');
});

test('EX-15', "Si l'IA ne répond pas, les textes types sont utilisés et rien n'est publié", () => {
  const c = choix('b.mp4 | 8 | non reconnaissable | fin | arrivée');
  const L = executer(WF_INSTA, 'Lignes Publications', { input: [{ content: [] }], refs: { 'Ajouter les vidéos et choisir': [c], 'Lire Publications': [] } });
  vrai(L[1].legende.length > 0, 'légende type attendue');
  for (const l of L) egal(l.statut, 'À valider', 'statut :');
});
