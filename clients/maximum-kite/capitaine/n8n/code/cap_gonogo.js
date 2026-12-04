// Node "Conseil pour demain" — mode : Run Once for All Items
// Précédé de : const R, const RC + accueil_regles.js + capitaine_regles.js
// Chaque soir à 17h : pour les events de demain, le conseil go / no-go est écrit dans la colonne « conseil » de l'onglet Events.
// La DÉCISION reste celle de l'école : elle la prend dans la page, qui envoie alors les messages aux inscrits.
const today = new Date(); today.setHours(12, 0, 0, 0);
const demain = aIso(new Date(today.getTime() + A_DAY));
const rows = n => $(n).all().map(i => i.json);
const ctx = { RC, R, inscs: rows('Lire Inscriptions').filter(i => i.insc), vent: rows('Lire Vent').filter(v => v.date),
  resas: rows('Lire Réservations').filter(r => r.resa), parc: rows('Lire Parc').filter(p => p.id), degats: rows('Lire Dégâts').filter(d => d.id), today };
return rows('Lire Events').filter(e => e.event && !e.decision && !/Termin|Annul/.test(e.statut) && aIso(aDate(e.date) || new Date(0)) === demain)
  .map(e => {
    const s = cEtat({ ...e, date: demain }, ctx);
    const conseil = `${s.reco} · ${s.checks.filter(c => c.c !== 'y').map(c => c.t).join(' ; ') || 'tout est bon'}`
      + (s.report ? ` · report possible : ${aFrLong(s.report.date)} ${s.report.label}` : '');
    return { json: { event: e.event, conseil: conseil.slice(0, 480) } };
  });
