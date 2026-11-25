// Node "Lignes Publications" — mode : Run Once for All Items
// Précédé de : const R, const RC + accueil_regles.js + capitaine_regles.js
// Rien n'est publié : deux lignes « À valider » (story + reel) avec le plan de montage, que l'école relit dans la page.
const c = $('Ajouter les vidéos et choisir').first().json;
let o = cNormInsta(jsonIA($input.first().json), c._F);
if (!o.legende) o = cInstaType(c._F);
const pubs = $('Lire Publications').all().map(i => i.json).filter(p => p.pub);
let n = Math.max(0, ...pubs.map(p => parseInt(String(p.pub).replace(/\D/g, '')) || 0));
const id = () => 'P-' + String(++n).padStart(2, '0');
const mmss = s => '0:' + String(Math.round(s)).padStart(2, '0');
return [
  { json: { pub: id(), date: c._pubs.story.date, heure: c._pubs.story.heure, format: 'Story', event: c._ev.event,
    clips: c._sel.story.map(m => `${m.media} 0:00–${mmss(m.garder)}`).join(' → '), textes: o.story.map(s => `${s.media} : ${s.texte}`).join(' | '),
    legende: '', hashtags: '', statut: 'À valider' } },
  { json: { pub: id(), date: c._pubs.reel.date, heure: c._pubs.reel.heure, format: 'Reel', event: c._ev.event,
    clips: c._sel.reel.map(m => `${m.media} ${m.garder} s`).join(' → '), textes: c._sel.exclus.length ? 'Écartées : ' + c._sel.exclus.map(x => `${x.media} (${x.pourquoi})`).join(' ; ') : '',
    legende: o.legende, hashtags: cHashtags(RC, c._ev), statut: 'À valider' } },
];
