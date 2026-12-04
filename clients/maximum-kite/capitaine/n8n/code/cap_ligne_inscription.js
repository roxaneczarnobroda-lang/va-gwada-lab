// Node "Construire la ligne Inscriptions" — mode : Run Once for All Items
// Rien n'est envoyé : la ligne arrive en « Nouveau » avec la réponse préparée, la page la montre pour validation.
const v = $('Décider : places, niveau, matos').first().json;
const reponse = texteIA($input.first().json) || v._fallback;  // IA muette → réponse type
const now = new Date(), pad = n => String(n).padStart(2, '0');
return [{ json: {
  insc: 'I-' + String(now.getTime()).slice(-6),
  recu: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
  event: v._q.event, canal: v._demande.canal, contact: v._demande.contact, nom: v._q.nom, langue: v._q.langue, nb: v._q.nb,
  niveau: v._q.niveau, matos_perso: v._q.matos_perso, image_ok: v._q.image_ok,
  statut: 'Nouveau', message: v._demande.message, reponse, proposition: v._proposition,
} }];
