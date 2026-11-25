// Règles du Capitaine — UN SEUL fichier, utilisé tel quel par :
//   · la page de démo (injecté par tools/build.py, après accueil_regles.js),
//   · les nodes Code n8n (recopié par tools/build.py, précédé de `const R = {...}`, `const RC = {...}` et accueil_regles.js).
// Il réutilise les outils de l'Accueil (aDate, aIso, aNum, aYes, aList, aVent, aImmobilises, aMemeCreneau, aFrLong) :
// même vent, mêmes moniteurs, même matos.
// Fonctions pures. Ce qui est décidé ici (go/no-go conseillé, places, liste d'attente, choix des vidéos) ne vient JAMAIS de l'IA.
// La décision go / no-go reste celle de l'école : le Capitaine la prépare, il ne la prend pas.

const cType = (RC, code) => RC.types.find(t => t.code === code) || null;
const cNiv = (RC, n) => RC.niveaux.indexOf(String(n || '').toLowerCase());
const cActive = i => ['Inscrit', 'Place proposée'].includes(i.statut);
const cDate = ev => aIso(aDate(ev.date) || new Date(0));

// Places prises (Inscrit + Place proposée) et liste d'attente dans l'ordre d'arrivée.
function cPlaces(ev, inscs) {
  const L = inscs.filter(i => i.event === ev.event);
  const pris = L.filter(cActive).reduce((s, i) => s + (aNum(i.nb) || 1), 0);
  const attente = L.filter(i => i.statut === "Liste d'attente").sort((a, b) => String(a.recu).localeCompare(String(b.recu)));
  return {pris, libres: Math.max(0, (aNum(ev.places) || 0) - pris), attente, inscrits: L.filter(cActive)};
}

// Moniteurs libres sur le créneau : ceux que l'Accueil n'a pas déjà mis sur un cours.
function cMoniteursLibres(date, creneau, ctx) {
  const pris = new Set(ctx.resas.filter(r => aMemeCreneau(r, date, creneau)).flatMap(r => aList(r.moniteur)));
  return ctx.R.moniteurs.filter(m => !pris.has(m));
}

// Matos de l'école libre sur le créneau, par catégorie : ni immobilisé par le Gréeur, ni pris par un cours de l'Accueil.
function cMatosLibre(date, creneau, categorie, ctx) {
  const immo = aImmobilises(ctx.degats);
  const occupe = new Set(ctx.resas.filter(r => aMemeCreneau(r, date, creneau)).flatMap(r => aList(r.matos)));
  return ctx.parc.filter(p => p.categorie === categorie && !immo.has(p.id) && !occupe.has(p.id));
}

// Vérifie un event sur une date et un créneau donnés (le sien, ou une date de report).
// ctx = {RC, R, inscs, vent, resas, parc, degats, today}
function cVerifier(ev, date, creneau, ctx) {
  const {RC} = ctx, t = cType(RC, ev.type), C = [];
  const add = (c, txt) => C.push({c, t: txt});
  if (!t) return {checks: [{c: 'n', t: 'type d\'event inconnu'}], reco: 'No-go', bloquant: ['type inconnu']};
  const P = cPlaces(ev, ctx.inscs), m = RC.marge_vent_nds;
  const v = aVent(ctx.vent, date, creneau);
  if (!v) add('n', 'Pas encore de prévision de vent');
  else if (v.nds < t.vent_min || v.nds > t.vent_max) add('n', `Vent prévu ${v.nds} nds : hors de la plage ${t.vent_min}–${t.vent_max} nds`);
  else if (v.nds < t.vent_min + m || v.nds > t.vent_max - m) add('w', `Vent prévu ${v.nds} nds : dans la plage ${t.vent_min}–${t.vent_max} nds, mais à moins de ${m} nds de la limite`);
  else add('y', `Vent prévu ${v.nds} nds ${v.dir} (plage ${t.vent_min}–${t.vent_max} nds)`);
  if (v && t.directions.length) {
    if (t.directions.includes(v.dir)) add('y', `Direction ${v.dir} : bonne pour le parcours`);
    else add('n', `Direction ${v.dir} : pas dans les directions possibles (${t.directions.join(', ')})`);
  }
  const besoin = Math.max(1, Math.ceil(P.pris / t.riders_par_moniteur)), libres = cMoniteursLibres(date, creneau, ctx);
  if (libres.length >= besoin) add('y', `${besoin} moniteur(s) pour ${P.pris} riders : ${libres.slice(0, besoin).join(', ')} libre(s)`);
  else add('n', `Il faut ${besoin} moniteur(s) pour ${P.pris} riders, ${libres.length} libre(s) (les autres sont sur un cours de l'Accueil)`);
  const loc = P.inscrits.filter(i => !aYes(i.matos_perso)).reduce((s, i) => s + (aNum(i.nb) || 1), 0);
  for (const cat of t.matos_ecole) {
    const lib = cMatosLibre(date, creneau, cat, ctx).length;
    if (!loc) continue;
    if (lib >= loc) add('y', `${cat} de l'école : ${loc} à prêter, ${lib} disponible(s)`);
    else add('n', `${cat} de l'école : ${loc} à prêter, seulement ${lib} disponible(s) (Gréeur + cours compris)`);
  }
  if (P.pris < t.min_inscrits) add('n', `${P.pris} inscrit(s), il en faut au moins ${t.min_inscrits}`);
  if (t.bateau) add('w', 'Bateau de sécurité à préparer (pas suivi dans la démo)');
  const n = C.filter(x => x.c === 'n'), w = C.filter(x => x.c === 'w' && !/Bateau/.test(x.t));
  return {date, creneau, vent: v, checks: C, besoin, libres, reco: n.length ? 'No-go' : w.length ? 'Limite' : 'Go', bloquant: n.map(x => x.t)};
}

// Première date de report possible sur les 7 jours après l'event, même créneau d'abord, puis les autres.
function cReport(ev, ctx) {
  const d0 = aDate(ev.date) || ctx.today, cr = [ev.creneau, ...ctx.R.creneaux.map(c => c.code).filter(c => c !== ev.creneau)];
  for (let k = 1; k <= 7; k++) {
    const day = aIso(new Date(d0.getTime() + k * A_DAY));
    for (const c of cr) {
      const x = cVerifier(ev, day, c, ctx);
      if (x.reco === 'Go') return {...x, label: (ctx.R.creneaux.find(z => z.code === c) || {}).label || c};
    }
  }
  return null;
}

// L'état d'un event à venir : la recommandation pour sa date, et un report si ça ne tient pas.
function cEtat(ev, ctx) {
  const x = cVerifier(ev, cDate(ev), ev.creneau, ctx);
  return {...x, report: x.reco === 'No-go' ? cReport(ev, ctx) : null};
}

// Faut-il relancer ? Event ouvert, dans les N jours, rempli à moins de X %.
function cARelancer(ev, ctx) {
  const {RC} = ctx, P = cPlaces(ev, ctx.inscs), d = aDate(ev.date);
  if (!d || !/Ouvert/.test(ev.statut)) return null;
  const j = Math.round((d - ctx.today) / A_DAY), pct = Math.round(P.pris / (aNum(ev.places) || 1) * 100);
  return j >= 0 && j <= RC.relance.jours_avant && pct < RC.relance.remplissage_pct ? {jours: j, pct, libres: P.libres} : null;
}

// Les riders à prévenir pour une relance : déjà venus à un event (niveau connu) ou clients de l'Accueil qui ont fini un cours,
// au bon niveau pour l'event, pas déjà inscrits. Un seul message par contact.
function cCibles(ev, ctx) {
  const {RC} = ctx, t = cType(RC, ev.type), deja = new Set(ctx.inscs.filter(i => i.event === ev.event && i.statut !== 'Désisté').map(i => i.contact));
  const vus = new Map();
  for (const i of ctx.inscs) if (i.event !== ev.event && cActive(i) && cNiv(RC, i.niveau) >= cNiv(RC, t.niveau_min)) vus.set(i.contact, {nom: i.nom, contact: i.contact, canal: i.canal, langue: i.langue, pourquoi: 'inscrit à un autre event'});
  // Après une initiation à l'Accueil on est « initié » dans ce sport : ça suffit pour une clinic, pas pour un downwind.
  const sport = /wing/.test(ev.type) ? 'wing' : 'kite';
  for (const r of ctx.resas) if (r.statut === 'Terminé' && String(r.offre).startsWith(sport) && cNiv(RC, 'initié') >= cNiv(RC, t.niveau_min) && !vus.has(r.contact))
    vus.set(r.contact, {nom: r.client, contact: r.contact, canal: r.canal, langue: r.langue, pourquoi: 'a fini un cours à l\'école'});
  return [...vus.values()].filter(c => !deja.has(c.contact));
}

// ---------- Messages fixes (partent après un clic de l'école, sans IA : ils doivent être prévisibles) ----------
const C_MSG = {
  fr: {
    go: x => `C'est GO pour ${x.titre} ${x.quand} ! RDV ${x.rdv}. Vent prévu ${x.vent}. Pense crème solaire et eau. À demain sur l'eau ! — ${x.ecole}`,
    report: x => `Pas de ${x.titre} ${x.quand} : ${x.raison}. On le décale au ${x.report}, même RDV. Si ça ne te va pas, réponds simplement à ce message et on te rembourse. — ${x.ecole}`,
    annule: x => `Pas de ${x.titre} ${x.quand} : ${x.raison}. On n'a pas trouvé de date de report dans les 7 jours, tu es remboursé(e) intégralement. On te prévient dès le prochain ! — ${x.ecole}`,
    place: x => `Bonne nouvelle ${x.nom} : une place s'est libérée pour ${x.titre} ${x.quand} ! Elle est à toi si tu confirmes d'ici ${x.delai} h (${x.lien}). — ${x.ecole}`,
    relance: x => `Salut ${x.nom} ! ${x.titre} ${x.quand} : il reste ${x.libres} places. Ça te dit ? Inscription : ${x.lien} — ${x.ecole}`,
  },
  en: {
    go: x => `It's a GO for ${x.titre} ${x.quand}! Meet at ${x.rdv}. Wind forecast ${x.vent}. Bring sunscreen and water. See you on the water! — ${x.ecole}`,
    report: x => `No ${x.titre} ${x.quand}: ${x.raison}. We're moving it to ${x.report}, same meeting point. If that doesn't work for you, just reply and we'll refund you. — ${x.ecole}`,
    annule: x => `No ${x.titre} ${x.quand}: ${x.raison}. We couldn't find a new date within 7 days, so you'll get a full refund. We'll let you know about the next one! — ${x.ecole}`,
    place: x => `Good news ${x.nom}: a spot just opened up for ${x.titre} ${x.quand}! It's yours if you confirm within ${x.delai} h (${x.lien}). — ${x.ecole}`,
    relance: x => `Hi ${x.nom}! ${x.titre} ${x.quand}: ${x.libres} spots left. Want to join? Sign up: ${x.lien} — ${x.ecole}`,
  },
  de: {
    go: x => `GO für ${x.titre} ${x.quand}! Treffpunkt: ${x.rdv}. Windvorhersage ${x.vent}. Denk an Sonnencreme und Wasser. Bis morgen auf dem Wasser! — ${x.ecole}`,
    report: x => `Kein ${x.titre} ${x.quand}: ${x.raison}. Wir verschieben auf ${x.report}, gleicher Treffpunkt. Passt es dir nicht, antworte einfach und wir erstatten dir den Betrag. — ${x.ecole}`,
    annule: x => `Kein ${x.titre} ${x.quand}: ${x.raison}. Innerhalb von 7 Tagen gibt es keinen Ersatztermin, du bekommst alles zurück. Wir melden uns beim nächsten Mal! — ${x.ecole}`,
    place: x => `Gute Nachricht ${x.nom}: Für ${x.titre} ${x.quand} ist ein Platz frei geworden! Er gehört dir, wenn du innerhalb von ${x.delai} Std. bestätigst (${x.lien}). — ${x.ecole}`,
    relance: x => `Hi ${x.nom}! ${x.titre} ${x.quand}: noch ${x.libres} Plätze frei. Lust? Anmeldung: ${x.lien} — ${x.ecole}`,
  },
  es: {
    go: x => `¡GO para ${x.titre} ${x.quand}! Punto de encuentro: ${x.rdv}. Viento previsto ${x.vent}. Trae crema solar y agua. ¡Hasta mañana en el agua! — ${x.ecole}`,
    report: x => `No hay ${x.titre} ${x.quand}: ${x.raison}. Lo pasamos a ${x.report}, mismo punto de encuentro. Si no te va bien, responde y te devolvemos el dinero. — ${x.ecole}`,
    annule: x => `No hay ${x.titre} ${x.quand}: ${x.raison}. No encontramos otra fecha en 7 días, te devolvemos todo. ¡Te avisamos del próximo! — ${x.ecole}`,
    place: x => `¡Buenas noticias ${x.nom}! Se ha liberado una plaza para ${x.titre} ${x.quand}. Es tuya si confirmas en ${x.delai} h (${x.lien}). — ${x.ecole}`,
    relance: x => `¡Hola ${x.nom}! ${x.titre} ${x.quand}: quedan ${x.libres} plazas. ¿Te apuntas? Inscripción: ${x.lien} — ${x.ecole}`,
  },
};
const C_RAISON = {
  fr: {vent: 'pas assez de vent prévu', fort: 'trop de vent prévu', dir: 'mauvaise direction de vent pour le parcours', autre: 'les conditions ne sont pas réunies'},
  en: {vent: 'not enough wind forecast', fort: 'too much wind forecast', dir: 'wrong wind direction for the route', autre: 'conditions are not right'},
  de: {vent: 'zu wenig Wind vorhergesagt', fort: 'zu viel Wind vorhergesagt', dir: 'falsche Windrichtung für die Strecke', autre: 'die Bedingungen passen nicht'},
  es: {vent: 'no hay suficiente viento previsto', fort: 'demasiado viento previsto', dir: 'dirección de viento no adecuada', autre: 'las condiciones no son buenas'},
};
const cQuand = (lang, date, horaire) => {
  const d = aDate(date), loc = {fr: 'fr-FR', en: 'en-GB', de: 'de-DE', es: 'es-ES'}[lang] || 'en-GB';
  return (d ? d.toLocaleDateString(loc, {weekday: 'long', day: 'numeric', month: 'long'}) : date) + (horaire ? ` (${horaire})` : '');
};
function cRaisonCode(etat) {
  const b = (etat.bloquant || []).join(' ');
  return /Direction/.test(b) ? 'dir' : /Vent prévu (\d+)/.test(b) ? (+b.match(/Vent prévu (\d+)/)[1] > 20 ? 'fort' : 'vent') : 'autre';
}
// Un message fixe, dans la langue du rider (anglais si on n'a pas sa langue).
function cMessage(kind, RC, ev, i, extra) {
  const lang = C_MSG[i.langue] ? i.langue : 'en', x = extra || {};
  return C_MSG[lang][kind]({ecole: RC.ecole, titre: ev.titre, quand: cQuand(lang, ev.date, ev.horaire), rdv: ev.rdv, nom: i.nom || '',
    vent: x.vent || '', raison: (C_RAISON[lang] || C_RAISON.en)[x.raison || 'autre'], report: x.report ? cQuand(lang, x.report.date, x.report.label) : '',
    delai: RC.liste_attente_delai_h, lien: RC.lien_inscription, libres: x.libres ?? ''});
}

// ---------- Inscription : l'IA lit le message, le code décide ----------
function cPromptLecture(RC, events, today, msg) {
  const L = events.filter(e => (aDate(e.date) || today) >= new Date(today.getTime() - A_DAY / 2) && !/Termin|Annul/.test(e.statut))
    .map(e => ({event: e.event, titre: e.titre, quand: aFrLong(e.date) + ' ' + (e.horaire || ''), type: (cType(RC, e.type) || {}).nom}));
  return `Tu es "Le Capitaine", l'assistant events d'une école de kitesurf et de wingfoil en Guadeloupe (${RC.ecole}, ${RC.lieu}).
Quelqu'un écrit sur Instagram ou par email pour un event. Extrais sa demande en JSON. Tu ne réponds pas ici.

AUJOURD'HUI : ${aIso(today)} (${today.toLocaleDateString('fr-FR', {weekday: 'long'})}).
EVENTS À VENIR : ${JSON.stringify(L)}
NIVEAUX : ${JSON.stringify(RC.niveaux)} (débutant = jamais pratiqué ; initié = a pris quelques cours, ne navigue pas seul ; autonome = navigue seul, remonte au vent ; confirmé = plusieurs saisons, sauts, conditions fortes)

Règles :
- "langue" : code ISO à 2 lettres de la langue du message.
- "nom" : prénom ou pseudo de la personne, sinon "".
- "event" : le code de l'event visé (ex. "E-01"), ou "" si aucun ne correspond.
- "nb" : nombre de personnes à inscrire (1 par défaut).
- "niveau" : un des NIVEAUX, déduit de ce que la personne dit de sa pratique ; "" si elle n'en dit rien. Ne surestime pas.
- "matos_perso" : "oui" si elle vient avec son matériel, "non" si elle veut celui de l'école, "" si non précisé.
- "image_ok" : "oui" si elle accepte d'être filmée ou publiée, "non" si elle refuse, "" si elle n'en parle pas.
- "question" : toute autre question, sinon "".
- "resume" : une phrase en français qui résume la demande.
Réponds UNIQUEMENT avec un objet JSON : {"langue":"","nom":"","event":"","nb":1,"niveau":"","matos_perso":"","image_ok":"","question":"","resume":""}

MESSAGE : """${msg}"""`;
}

function cNormLecture(j, demande, RC, events) {
  j = j || {};
  const yn = v => ['oui', 'non'].includes(v) ? v : '';
  return {
    langue: /^[a-z]{2}$/.test(j.langue) ? j.langue : 'fr',
    nom: String(j.nom || '').slice(0, 40) || String(demande.contact || '').replace(/^@/, '').split(/[._@]/)[0],
    event: events.some(e => e.event === j.event) ? j.event : '',
    nb: Math.min(4, Math.max(1, Math.round(aNum(j.nb) || 1))),
    niveau: RC.niveaux.includes(j.niveau) ? j.niveau : '',
    matos_perso: yn(j.matos_perso), image_ok: yn(j.image_ok),
    question: String(j.question || ''), resume: String(j.resume || ''),
  };
}

// La décision pour une demande d'inscription. q = lecture normalisée.
// cas : inscrit | attente | niveau | inconnu_niveau | ferme | inconnu
function cDecider(q, ev, ctx) {
  const {RC} = ctx;
  if (!ev) return {cas: 'inconnu', notes: ['event non identifié : l\'équipe répond']};
  const t = cType(RC, ev.type), P = cPlaces(ev, ctx.inscs), notes = [];
  if (/Termin|Annul|No-go/.test(ev.statut) || (aDate(ev.date) || ctx.today) < new Date(ctx.today.getTime() - A_DAY / 2)) return {cas: 'ferme', notes: ['event passé ou annulé'], places: P};
  if (!q.niveau) return {cas: 'inconnu_niveau', notes: [`niveau non précisé : il faut « ${t.niveau_min} » au minimum`], places: P};
  if (cNiv(RC, q.niveau) < cNiv(RC, t.niveau_min)) return {cas: 'niveau', notes: [`niveau « ${q.niveau} », il faut « ${t.niveau_min} » pour un ${t.nom.toLowerCase()}`], places: P};
  if (q.matos_perso === 'non') {
    const deja = P.inscrits.filter(i => !aYes(i.matos_perso)).reduce((s, i) => s + (aNum(i.nb) || 1), 0);
    for (const cat of t.matos_ecole) {
      const lib = cMatosLibre(cDate(ev), ev.creneau, cat, ctx).length;
      notes.push(lib - deja >= q.nb ? `${cat} de l'école : ${lib - deja} encore à prêter` : `${cat} de l'école : plus assez à prêter (${Math.max(0, lib - deja)} libre)`);
    }
  } else if (!q.matos_perso) notes.push('matos perso non précisé : à demander');
  if (!q.image_ok) notes.push('accord pour être filmé(e) non précisé : à demander');
  const manqueMatos = notes.some(n => /plus assez/.test(n));
  if (P.libres >= q.nb && !manqueMatos) return {cas: 'inscrit', notes, places: P};
  return {cas: 'attente', rang: P.attente.length + 1, notes: manqueMatos ? notes.concat('liste d\'attente à cause du matos de l\'école') : notes, places: P};
}

// Les faits que l'IA a le droit d'utiliser pour répondre.
function cFaits(RC, q, ev, dec) {
  const f = {ecole: RC.ecole, nom: q.nom, langue: q.langue, question_du_rider: q.question};
  if (!ev || dec.cas === 'inconnu') return {...f, cas: 'inconnu', a_dire: 'on n\'a pas compris pour quel event : l\'équipe revient vers lui très vite, liste des events sur Instagram ' + RC.instagram};
  const t = cType(RC, ev.type);
  const base = {...f, event: ev.titre, quand: aFrLong(ev.date) + ' ' + (ev.horaire || ''), rdv: ev.rdv, prix: ev.prix + ' € par personne', nb: q.nb};
  if (dec.cas === 'ferme') return {...base, cas: 'ferme', a_dire: 'cet event est passé ou annulé ; proposer de le prévenir du prochain'};
  if (dec.cas === 'niveau') return {...base, cas: 'niveau_insuffisant', niveau_requis: t.niveau_min, niveau_du_rider: q.niveau,
    a_dire: `le ${t.nom.toLowerCase()} demande d'être ${t.niveau_min} ; proposer des cours de perfectionnement à l'école pour y arriver (l'équipe peut réserver), et le prochain event accessible`};
  if (dec.cas === 'inconnu_niveau') return {...base, cas: 'niveau_a_demander', niveau_requis: t.niveau_min, a_dire: 'demander son niveau (depuis quand il ride, s\'il navigue seul) avant d\'inscrire'};
  const a_demander = [q.matos_perso ? '' : 's\'il vient avec son matériel', q.image_ok ? '' : 's\'il est d\'accord pour apparaître sur les vidéos Instagram de l\'école'].filter(Boolean);
  return {...base, cas: dec.cas === 'inscrit' ? 'inscrit' : 'liste_attente', rang_liste_attente: dec.rang || '',
    paiement: dec.cas === 'inscrit' ? `à régler pour valider : ${RC.lien_paiement}` : 'rien à payer tant qu\'une place ne se libère pas',
    matos: q.matos_perso === 'non' ? 'matériel de l\'école prêté (inclus)' : q.matos_perso === 'oui' ? 'il vient avec son matériel' : '',
    video: q.image_ok === 'non' ? 'c\'est noté : il n\'apparaîtra pas dans nos vidéos' : q.image_ok === 'oui' ? 'il est d\'accord pour apparaître dans nos vidéos' : '',
    a_demander: a_demander.join(' et '), meteo: 'go / no-go confirmé la veille au soir selon le vent'};
}

function cPromptReponse(F, message) {
  return `Tu es "Le Capitaine", qui gère les events de l'école ${F.ecole} (Guadeloupe).
Écris la réponse au message ci-dessous, dans la langue "${F.langue}", sur le ton du message reçu (tutoiement si la personne tutoie, sinon vouvoiement ; chaleureux, simple). 90 mots maximum, sans markdown, signé "${F.ecole}".
Utilise UNIQUEMENT les faits fournis : n'invente ni prix, ni horaire, ni condition. Si un fait manque pour répondre à une question, dis que l'équipe lui répond très vite. Écris les liens tels quels.
FAITS : ${JSON.stringify(F)}
MESSAGE : """${message}"""`;
}

// Modèle de secours (FR/EN) si l'IA ne répond pas.
function cReponseType(F) {
  const en = F.langue !== 'fr', n = F.nom ? ' ' + F.nom : '';
  const m = {
    inconnu: [`Bonjour${n}, merci pour votre message ! L'équipe revient vers vous très vite. — ${F.ecole}`, `Hi${n}, thanks for your message! The team will get back to you very soon. — ${F.ecole}`],
    ferme: [`Bonjour${n}, cet event est passé, mais on vous prévient du prochain ! — ${F.ecole}`, `Hi${n}, this event is over, but we'll let you know about the next one! — ${F.ecole}`],
    niveau_insuffisant: [`Bonjour${n}, merci ! ${F.event} demande d'être ${F.niveau_requis}. On peut vous proposer des cours de perfectionnement pour y arriver : on vous en dit plus ? — ${F.ecole}`, `Hi${n}, thanks! ${F.event} requires riders to be ${F.niveau_requis}. We can offer coaching lessons to get you there: want to know more? — ${F.ecole}`],
    niveau_a_demander: [`Bonjour${n}, avec plaisir ! Pour ${F.event}, il faut naviguer en autonomie : depuis quand ridez-vous ? — ${F.ecole}`, `Hi${n}, happy to have you! For ${F.event} you need to ride independently: how long have you been riding? — ${F.ecole}`],
    inscrit: [`Bonjour${n}, c'est noté pour ${F.event}, ${F.quand} (${F.nb} pers., ${F.prix}). RDV ${F.rdv}. Pour valider : ${(F.paiement || '').replace(/^.*: /, '')}. Go / no-go confirmé la veille au soir. — ${F.ecole}`, `Hi${n}, you're in for ${F.event}, ${F.quand} (${F.nb} pers., ${F.prix}). Meet at ${F.rdv}. To confirm: ${(F.paiement || '').replace(/^.*: /, '')}. Go / no-go confirmed the evening before. — ${F.ecole}`],
    liste_attente: [`Bonjour${n}, ${F.event} est complet, mais vous êtes n°${F.rang_liste_attente} sur la liste d'attente. On vous écrit dès qu'une place se libère. — ${F.ecole}`, `Hi${n}, ${F.event} is full, but you're number ${F.rang_liste_attente} on the waiting list. We'll message you as soon as a spot opens up. — ${F.ecole}`],
  }[F.cas] || [`Bonjour${n}, merci ! — ${F.ecole}`, `Hi${n}, thanks! — ${F.ecole}`];
  return m[en ? 1 : 0];
}

// ---------- Instagram : le code choisit les vidéos, l'IA écrit les textes ----------
// Une vidéo est gardée si TOUTES les personnes reconnaissables ont dit oui (image_ok) à leur inscription.
function cSelection(medias, ev, inscs, RC) {
  const ok = new Set(), non = new Set();
  inscs.filter(i => i.event === ev.event).forEach(i => (aYes(i.image_ok) ? ok : non).add(String(i.nom).toLowerCase()));
  const retenus = [], exclus = [];
  for (const m of medias.filter(x => x.event === ev.event)) {
    const P = /non reconnaissable/i.test(m.personnes) ? [] : String(m.personnes || '').split(/[,;&]| et /).map(s => s.trim()).filter(Boolean);
    const refus = P.filter(p => non.has(p.toLowerCase())), inconnus = P.filter(p => !ok.has(p.toLowerCase()) && !non.has(p.toLowerCase()));
    if (refus.length) exclus.push({...m, pourquoi: `${refus.join(', ')} a refusé d'être publié(e)`});
    else if (inconnus.length) exclus.push({...m, pourquoi: `accord de ${inconnus.join(', ')} inconnu : à demander avant de publier`});
    else retenus.push({...m, prenoms: P});
  }
  const ordre = {ouverture: 0, action: 1, fin: 2};
  const prio = m => (aYes(m.coup_de_coeur) ? 0 : 1);
  const story = retenus.slice().sort((a, b) => (ordre[a.moment] ?? 1) - (ordre[b.moment] ?? 1) || prio(a) - prio(b)).slice(0, RC.insta.story_clips_max)
    .map(m => ({...m, garder: Math.min(aNum(m.duree_s) || RC.insta.story_clip_s, RC.insta.story_clip_s)}));
  const act = m => (ordre[m.moment] === 1 ? 0 : 1);
  const best = retenus.slice().sort((a, b) => prio(a) - prio(b) || act(a) - act(b)).slice(0, RC.insta.reel_clips_max);
  const part = Math.floor(RC.insta.reel_total_s / Math.max(best.length, 1));
  const reel = best.sort((a, b) => (ordre[a.moment] ?? 1) - (ordre[b.moment] ?? 1)).map(m => ({...m, garder: Math.min(aNum(m.duree_s) || part, part)}));
  return {story, reel, exclus};
}
const cHashtags = (RC, ev) => [...RC.hashtags_ecole, ...((cType(RC, ev.type) || {}).hashtags || [])].join(' ');
// Story le soir même (ou ce soir si la session est passée), reel le lendemain midi.
function cCreneauxPub(RC, today, now) {
  const h = s => +s.slice(0, 2) * 60 + +s.slice(3), n = (now || new Date()), mins = n.getHours() * 60 + n.getMinutes();
  const story = mins < h(RC.insta.story_heure) ? aIso(today) : aIso(new Date(today.getTime() + A_DAY));
  return {story: {date: story, heure: RC.insta.story_heure}, reel: {date: aIso(new Date(aDate(story).getTime() + A_DAY)), heure: RC.insta.post_heure}};
}

function cFaitsInsta(RC, ev, sel, etatPasse) {
  return {ecole: RC.ecole, compte: RC.instagram, event: ev.titre, type: (cType(RC, ev.type) || {}).nom, quand: aFrLong(ev.date), lieu: RC.lieu,
    vent: etatPasse && etatPasse.vent ? `${etatPasse.vent.nds} nds ${etatPasse.vent.dir}` : '',
    prenoms_autorises: [...new Set(sel.story.concat(sel.reel).flatMap(m => m.prenoms))],
    clips: sel.story.map(m => ({media: m.media, ce_quon_voit: m.description, secondes: m.garder})),
    prochain_event: ''};
}
function cPromptInsta(F) {
  return `Tu es "Le Capitaine", qui prépare l'Instagram de l'école ${F.ecole} (${F.compte}, Guadeloupe).
Les vidéos de la session sont déjà choisies et dans l'ordre. Écris :
1. "story" : pour CHAQUE clip, un texte à poser sur la vidéo, 6 mots maximum, en français, avec au plus un emoji.
2. "legende" : la légende du reel, en français puis en anglais (deux courts paragraphes, 60 mots maximum en tout), sans hashtag.
Ne nomme QUE les prénoms de "prenoms_autorises" (ou personne). N'invente aucun chiffre, aucun lieu, aucun fait absent des FAITS.
FAITS : ${JSON.stringify(F)}
Réponds UNIQUEMENT avec un objet JSON : {"story":[{"media":"V-01","texte":""}],"legende":""}`;
}
function cNormInsta(j, F) {
  j = j || {};
  const T = new Map((Array.isArray(j.story) ? j.story : []).map(s => [String(s.media), String(s.texte || '').slice(0, 60)]));
  return {story: F.clips.map(c => ({media: c.media, texte: T.get(c.media) || ''})), legende: String(j.legende || '').slice(0, 900)};
}
function cInstaType(F) {
  const T = {ouverture: 'C\'est parti 🪁', fin: 'Mission accomplie 🌴'};
  return {story: F.clips.map((c, k) => ({media: c.media, texte: k === 0 ? T.ouverture : k === F.clips.length - 1 ? T.fin : ''})),
    legende: `${F.event}, ${F.quand}${F.vent ? ', ' + F.vent : ''}. Merci à tous les riders !\n\n${F.type} from ${F.lieu}${F.vent ? ', ' + F.vent : ''}. Thanks to all the riders!`};
}

// Story d'annonce pour un event pas assez rempli (relance).
function cPromptRelance(RC, ev, rel) {
  return `Tu es "Le Capitaine", qui prépare l'Instagram de l'école ${RC.ecole} (${RC.instagram}, Guadeloupe).
Écris le texte d'une story d'annonce pour cet event : 2 lignes courtes en français + 1 ligne en anglais, 25 mots maximum en tout, au plus 2 emojis, avec le nombre de places restantes. Pas de hashtag, pas de lien (le lien est ajouté en sticker).
FAITS : ${JSON.stringify({event: ev.titre, quand: aFrLong(ev.date) + ' ' + (ev.horaire || ''), places_restantes: rel.libres, prix: ev.prix + ' €', rdv: ev.rdv, niveau: (cType(RC, ev.type) || {}).niveau_min})}
Réponds UNIQUEMENT avec le texte de la story.`;
}
