#!/usr/bin/env node
/* ==========================================================================
   build.js — génère le site statique complet dans dist/ (Node 18+, sans dépendance)

     node build.js            → mise en ligne (URLs propres /talents/slug/)
     node build.js --local    → dist/ consultable en double-cliquant (liens …/index.html)
     node build.js --strict   → échoue si un avertissement est détecté

   Version anglaise : data/en.js (facultatif) contient les traductions. Le site
   anglais est généré dans dist/en/ (URL /en/…), avec hreflang et sitemap bilingue.

   Sources : data/interviews.js (Talents), data/site.js (réglages), data/insights.js et data/methodes.js (facultatifs)
   ========================================================================== */
'use strict';

/* Fusion profonde : b (traduction) remplace a, champ par champ ; les listes sont fusionnées élément par élément. null = garder l'original. */
function deepMerge(a, b) {
  if (b === undefined || b === null) return a;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => i < b.length ? deepMerge(x, b[i]) : x).concat(b.slice(a.length));
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) { const r = Object.assign({}, a); Object.keys(b).forEach(k => { r[k] = deepMerge(a[k], b[k]); }); return r; }
  return b;
}
/* Sitemap bilingue (balises xhtml:link hreflang) */
function sitemapXml(entries) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const alt = entries.some(u => u.alt);
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"' + (alt ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : '') + '>\n' +
    entries.map(u => `  <url><loc>${esc(u.loc)}</loc>` + (u.alt ? Object.keys(u.alt).map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${esc(u.alt[l])}"/>`).join('') : '') + `<lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`).join('\n') + '\n</urlset>\n';
}

function buildSite(SITE, RAW, opts) {
  opts = opts || {};
  SITE = SITE || {};
  RAW = Array.isArray(RAW) ? RAW : [];
  const INSIGHTS_RAW = Array.isArray(opts.insights) ? opts.insights : [];
  const LOCAL = !!opts.local;
  const exists = opts.exists || (() => true);
  const today = opts.today || new Date().toISOString().slice(0, 10);
  const warnings = [];
  const warn = m => { warnings.push(m); (opts.warn || console.warn)('[NextGen] ' + m); };

  /* ---------- langue ---------- */
  const LANG = opts.lang === 'en' ? 'en' : 'fr', ENG = LANG === 'en';
  const BILINGUE = ENG || !!opts.bilingue;
  const tr = (fr, en) => ENG ? en : fr;
  if (ENG) {
    const T = opts.en || {}, TI = T.interviews || {};
    SITE = deepMerge(SITE, T.site || {});
    RAW = RAW.map(it => {
      if (!it || !it.slug) return it;
      if (!TI[it.slug] && !it.exemple) warn('Version anglaise : pas de traduction pour « ' + it.slug + ' » (texte français affiché).');
      return deepMerge(it, TI[it.slug] || {});
    });
  }
  // URL d'une page dans une langue : FR = chemin d'origine, EN = /en/ + premier segment traduit
  const SEG = { 'mur-de-mots': 'word-wall', 'a-propos': 'about', 'communaute': 'community', 'outils': 'tools', 'proposer-un-talent': 'suggest-a-talent' };
  const loc = (lg, p) => { p = p || ''; if (lg !== 'en') return p; const m = /^([^/#]*)(.*)$/.exec(p); return 'en/' + (m[1] ? (SEG[m[1]] || m[1]) : '') + m[2]; };

  const BASE = String(SITE.url || '').replace(/\/+$/, '');
  const NAME = SITE.nom || '#eCROmmerce NextGen';
  const BRAND = SITE.nomCourt || 'eCROmmerce NextGen';
  const AUTHOR = (SITE.apropos && SITE.apropos.auteur) || {};
  const LINKS = SITE.liens || {};
  const COMMU = SITE.communaute !== false; // false = tout ce qui concerne la communauté WhatsApp est masqué
  const EMAIL = SITE.email || '';
  const TALLY = SITE.tally || '';
  const FILTRES_TALENTS = SITE.filtresTalents === true; // recherche + filtres d'expertise de la page Talents (masqués tant qu'il y a peu de profils)
  const W3F = SITE.web3formsKey || '';
  // Formulaire « Proposer un talent » en un clic : URL LinkedIn + email facultatif, envoyé à Web3Forms (mail à l'auteur).
  // Sans clé Web3Forms, repli sur la fenêtre Tally (URL transmise en champ caché).
  let SG_N = 0;
  const suggestForm = (pos) => { const n = ++SG_N; return `<form class="sg" data-pos="${pos}"><label class="vh" for="sg-li-${n}">${tr('URL LinkedIn du talent', "The talent's LinkedIn URL")}</label>` +
    `<input id="sg-li-${n}" name="linkedin" type="url" required inputmode="url" placeholder="${tr('URL LinkedIn du talent', "The talent's LinkedIn URL")}" pattern="https?://([a-zA-Z]+\\.)?linkedin\\.com/.+" title="${tr('Une adresse de profil LinkedIn, par ex. https://www.linkedin.com/in/prenom-nom/', 'A LinkedIn profile URL')}">` +
    `<label class="vh" for="sg-em-${n}">${tr('Ton email (facultatif)', 'Your email (optional)')}</label><input id="sg-em-${n}" name="email" type="email" autocomplete="email" placeholder="${tr('Ton email (facultatif)', 'Your email (optional)')}">` +
    `<input type="checkbox" name="botcheck" class="vh" tabindex="-1" autocomplete="off" aria-hidden="true">` +
    `<button class="btn" type="submit" data-umami-event="proposer-talent-envoi" data-umami-event-position="${pos}">${tr('Proposer →', 'Suggest →')}</button>` +
    `<p class="sg-ok" role="status" aria-live="polite" hidden>${tr("Merci, c'est noté ! On va aller à sa rencontre.", "Thanks, noted! We'll reach out.")}</p>` +
    `<p class="sg-err" role="alert" hidden>${tr("Oups, l'envoi n'a pas marché. Réessaie ou écris à", 'Oops, sending failed. Try again or write to')} <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>.</p></form>`; };
  const SUGGEST_JS = `<script>(function(){var K=${JSON.stringify(W3F)},T=${JSON.stringify(TALLY)};` +
    `if(!K&&T){var s=document.createElement('script');s.src='https://tally.so/widgets/embed.js';s.async=true;document.body.appendChild(s);}` +
    `document.querySelectorAll('form.sg').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var li=f.elements.linkedin.value.trim(),em=f.elements.email.value.trim();` +
    `if(!K){if(T&&window.Tally&&Tally.openPopup)Tally.openPopup(T,{layout:'modal',width:480,hideTitle:true,overlay:true,hiddenFields:{linkedin:li}});else if(T)location.href='https://tally.so/r/'+T+'?linkedin='+encodeURIComponent(li);return;}` +
    `var b=f.querySelector('button');b.disabled=true;f.querySelector('.sg-err').hidden=true;` +
    `fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:K,subject:'Nouveau talent proposé sur NextGen',from_name:'eCROmmerce NextGen',linkedin:li,email:em||'non renseigné',replyto:em||undefined,page:location.pathname,botcheck:f.elements.botcheck.checked})})` +
    `.then(function(r){return r.json();}).then(function(d){if(!d.success)throw 0;[].forEach.call(f.querySelectorAll('input,button'),function(x){x.hidden=true;});f.querySelector('.sg-ok').hidden=false;})` +
    `.catch(function(){b.disabled=false;f.querySelector('.sg-err').hidden=false;});});});})();</script>`;
  const TALLY_SRC = TALLY ? `https://tally.so/embed/${TALLY}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1` : '';
  const TALLY_JS = `<script>(function(){var d=document,w='https://tally.so/widgets/embed.js',v=function(){if(typeof Tally!=='undefined')Tally.loadEmbeds();else d.querySelectorAll('iframe[data-tally-src]:not([src])').forEach(function(e){e.src=e.dataset.tallySrc;});};if(typeof Tally!=='undefined')v();else if(!d.querySelector('script[src="'+w+'"]')){var s=d.createElement('script');s.src=w;s.onload=v;s.onerror=v;d.body.appendChild(s);}})();</script>`;
  const tallyFrame = (title, h) => `<div class="tally-card"><iframe data-tally-src="${TALLY_SRC}" loading="lazy" width="100%" height="${h || 470}" frameborder="0" marginheight="0" marginwidth="0" title="${esc(title)}"></iframe></div>`;
  const PROPOSER = EMAIL ? '' : (LINKS.proposerTalent || LINKS.linkedin || ''); // lien externe, seulement s'il n'y a pas de page « Proposer un talent »
  const VER = opts.ver ? '?v=' + opts.ver : ''; // version des CSS/JS : force le navigateur à recharger après une mise à jour

  /* ---------- utilitaires ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Liens sortants (hors LinkedIn) : utm_source=ecommerce-nextgen, pour que NextGen apparaisse dans les analytics des sites cités
  const UTM_SOURCE = 'ecrommerce-nextgen';
  const utm = u => { u = String(u == null ? '' : u).trim(); if (!/^https?:\/\//i.test(u) || /^https?:\/\/([a-z0-9-]+\.)*(linkedin\.com|wa\.me|whatsapp\.com|tally\.so)(\/|$|\?)/i.test(u) || /[?&]utm_source=/i.test(u)) return u; const h = u.indexOf('#'), base = h >= 0 ? u.slice(0, h) : u, hash = h >= 0 ? u.slice(h) : ''; return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'utm_source=' + UTM_SOURCE + hash; };
  const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const has = v => Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== '';
  const list = v => Array.isArray(v) ? v : (has(v) ? [v] : []);
  const slugify = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'x';
  const initials = n => String(n || '?').split(/\s+/).filter(Boolean).map(s => s[0]).join('').slice(0, 2).toUpperCase();
  const plural = (n, one, many) => n + ' ' + (n > 1 ? many : one);
  const strip = s => String(s || '').replace(/<[^>]+>/g, '');
  const clamp = (s, n) => { s = strip(s).replace(/\s+/g, ' ').trim(); n = n || 158; return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
  const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
  const pad = n => String(n).padStart(2, '0');
  const first = n => String(n || '').split(/\s+/)[0];
  const de = n => (/^[aeiouyhàâäéèêëîïôöûüœ]/i.test(n) ? "d'" : 'de ') + n;
  const poss = n => n + (/s$/i.test(n) ? "'" : "'s");
  const OQ = tr('« ', '“'), CQ = tr(' »', '”'), PROMO = tr('Promo ', 'Class of ');
  const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const fmtDate = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); if (!m) return ''; return ENG ? MONTHS_EN[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : (+m[3] === 1 ? '1er' : +m[3]) + ' ' + MONTHS[+m[2] - 1] + ' ' + m[1]; };
  const mapKeys = o => { const r = {}; Object.keys(o || {}).forEach(k => { r[norm(k)] = o[k]; }); return r; };
  const ALIAS = mapKeys(SITE.alias);
  const canon = n => ALIAS[norm(n)] || String(n == null ? '' : n).trim();
  const LOGOS = {}; Object.keys(SITE.logos || {}).forEach(k => { LOGOS[norm(canon(k))] = SITE.logos[k]; });
  const TOOLCAT = {}; Object.keys(SITE.categoriesOutils || {}).forEach(k => { TOOLCAT[norm(canon(k))] = SITE.categoriesOutils[k]; });
  const REL = ENG ? {
    inspired_by: { tag: 'Inspiration', by: 'Cited as an inspiration by' },
    follows: { tag: 'Followed', by: 'Followed by' },
    recommends: { tag: 'Recommended', by: 'Recommended by' },
    mentor: { tag: 'Mentor', by: 'Mentor of' },
    mentions: { tag: 'Cited', by: 'Cited by' },
    uses: { tag: 'Used', by: 'Used by' }
  } : {
    inspired_by: { tag: 'Inspiration', by: 'Cité comme inspiration par' },
    follows: { tag: 'Suivi', by: 'Suivi par' },
    recommends: { tag: 'Recommandé', by: 'Recommandé par' },
    mentor: { tag: 'Mentor', by: 'Mentor de' },
    mentions: { tag: 'Cité', by: 'Cité par' },
    uses: { tag: 'Utilisé', by: 'Utilisé par' }
  };
  const TYPES = { book: 'Book', podcast: 'Podcast', newsletter: 'Newsletter', video: 'Video', website: 'Website', media: 'Media', event: 'Event' };
  const TYPES_FR = ENG ? { book: 'books', podcast: 'podcasts', newsletter: 'newsletters', video: 'videos', website: 'websites', media: 'media', event: 'events' } : { book: 'livres', podcast: 'podcasts', newsletter: 'newsletters', video: 'vidéos', website: 'sites', event: 'événements', media: 'médias' };
  const SCHEMA = { book: 'Book', podcast: 'PodcastSeries', newsletter: 'CreativeWork', video: 'VideoObject', website: 'WebSite', media: 'CreativeWork', event: 'Event' };
  const liSearch = n => 'https://www.linkedin.com/search/results/all/?keywords=' + encodeURIComponent(n);
  const abs = p => BASE + '/' + (p || '');
  const U = p => abs(loc(LANG, p)); // URL absolue d'une page dans la langue en cours
  const INLANG = tr('fr-FR', 'en-GB');
  const checkImg = (p, who) => { if (!has(p)) return ''; if (/^https?:\/\//.test(p)) return p; if (!exists(p)) { warn('Image introuvable pour ' + who + ' : « ' + p + ' » (initiales affichées).'); return ''; } return p; };
  const variants = p => { if (!p || /^https?:/.test(p)) return []; const m = /^(.*)\.(\w+)$/.exec(p); if (!m) return []; return [480, 960, 1600].map(w => [m[1] + '-' + w + '.' + m[2], w]).filter(v => exists(v[0])); };

  /* ---------- Talents : validation + normalisation ---------- */
  const REQUIRED = ['slug', 'nom', 'poste', 'entreprise', 'date'];
  const seen = {}, ALL = [];
  RAW.forEach((it, idx) => {
    const where = 'Profil n°' + (idx + 1) + (it && it.slug ? ' « ' + it.slug + ' »' : '');
    if (!it || typeof it !== 'object') { warn(where + ' : ce n\'est pas un objet { }, ignoré.'); return; }
    const miss = REQUIRED.filter(k => !has(it[k]) && !(k === 'entreprise' && it.entrepriseMasquee));
    if (miss.length) warn(where + ' : champ(s) obligatoire(s) manquant(s) → ' + miss.join(', '));
    if (!has(it.slug)) { warn(where + ' ignoré : sans slug, impossible de créer sa page.'); return; }
    const slug = String(it.slug).trim();
    if (seen[slug]) { warn('Slug en double « ' + slug + ' » (profils n°' + seen[slug] + ' et n°' + (idx + 1) + '). Le second est ignoré : changez son slug.'); return; }
    seen[slug] = idx + 1;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) warn(where + ' : le slug doit être en minuscules, sans accent ni espace (ex. prenom-nom).');
    if (has(it.date) && !/^\d{4}-\d{2}-\d{2}$/.test(it.date)) warn(where + ' : date « ' + it.date + ' » invalide, format attendu AAAA-MM-JJ.');
    if (has(it.typeProfil) && ['annonceur', 'agence'].indexOf(norm(it.typeProfil)) < 0) warn(where + ' : typeProfil doit valoir "annonceur" ou "agence".');
    if (!has(it.citation)) warn(where + ' : pas de citation principale (hero, Featured Talents et citation XXL resteront vides).');
    if (SITE.afficherExemples === false && it.exemple) return;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(it.date || '') ? it.date : '';
    const mots = list(it.motsCles).map(w => String(w).trim()).filter(Boolean);
    const p = {
      slug, entrepriseMasquee: !!it.entrepriseMasquee, chez: it.chez || '', nom: it.nom || slug, poste: it.poste || '', posteDetail: it.posteDetail || '', entreprise: it.entreprise || '', secteur: it.secteur || '',
      typeProfil: norm(it.typeProfil), date, maj: /^\d{4}-\d{2}-\d{2}$/.test(it.dateMiseAJour || '') ? it.dateMiseAJour : '',
      promo: String(it.promo || (date ? date.slice(0, 4) : SITE.promoActuelle || '')),
      numeroFixe: +it.numero || 0, featured: !!it.featured, exemple: !!it.exemple,
      debutPro: /^\d{4}$/.test(String(it.debutPro || '')) ? +it.debutPro : 0, enAlternance: !!it.enAlternance,
      photo: checkImg(it.photo, it.nom || slug), photos: list(it.photos).map(x => checkImg(x, it.nom || slug)).filter(Boolean),
      lienLinkedin: it.lienLinkedin || '',
      expertises: list(it.expertises).filter(has).map(canon),
      citation: String(it.citation || '').trim().replace(/^[«"“]\s*|\s*[»"”]$/g, ''),
      citationCarte: String(it.citationCarte || '').trim().replace(/^[«"“]\s*|\s*[»"”]$/g, ''),
      accroche: it.accroche || '', intro: it.intro || '',
      careerPath: list(it.careerPath).map(c => typeof c === 'string' ? { etape: c } : c).filter(c => c && has(c.etape)),
      reponses: list(it.reponses).filter(r => r && typeof r === 'object'),
      marques: list(it.marques).filter(has).map(canon), marque: it.marque || '',
      outils: list(it.outils).map(o => typeof o === 'string' ? { nom: o } : o).filter(o => o && has(o.nom)).map(o => ({ nom: canon(o.nom), usage: o.usage || '', horsPage: !!o.horsPage })),
      mentors: list(it.mentors).map(m => typeof m === 'string' ? { nom: m } : m).filter(m => m && has(m.nom))
        .map(m => ({ nom: canon(m.nom), expertise: m.expertise || '', citation: m.citation || '', organisation: has(m.organisation) ? canon(m.organisation) : '', lienLinkedin: m.lienLinkedin || '', liens: list(m.liens).filter(l => l && has(l.url)).map(l => ({ label: String(l.label || '').trim(), url: l.url })), photo: checkImg(m.photo, m.nom), relation: REL[norm(m.relation)] ? norm(m.relation) : 'inspired_by' })),
      ressources: list(it.ressources).filter(r => r && has(r.titre)).map(r => ({ titre: String(r.titre).trim(), type: TYPES[norm(r.type)] ? norm(r.type) : 'website', auteur: r.auteur || '', lien: r.lien || '', liens: list(r.liens).filter(l => l && has(l.url)).map(l => ({ label: String(l.label || '').trim(), url: l.url })), image: checkImg(r.image, r.titre), raison: r.raison || '', relation: REL[norm(r.relation)] ? norm(r.relation) : 'mentions' })),
      sujets: list(it.sujets).filter(has),
      methode: it.methode && list(it.methode.etapes).length ? it.methode : null,
      aRetenir: it.aRetenir && list(it.aRetenir.points).length ? it.aRetenir : null,
      motsCles: mots, motFin: mots[0] || '',
      metier: norm(it.metier)
    };
    list(it.mentors).forEach((m, j) => { if (!m || !has(m.nom || m)) warn(where + ' : le mentor n°' + (j + 1) + ' n\'a pas de nom.'); });
    list(it.mentors).concat(list(it.ressources)).forEach(x => { if (x && has(x.relation) && !REL[norm(x.relation)]) warn(where + ' : relation « ' + x.relation + ' » inconnue (' + Object.keys(REL).join(', ') + ').'); });
    list(it.ressources).forEach(x => { if (x && has(x.type) && !TYPES[norm(x.type)]) warn(where + ' : type de ressource « ' + x.type + ' » inconnu (' + Object.keys(TYPES).join(', ') + ').'); });
    ALL.push(p);
  });
  ALL.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const N = ALL.length;
  const CHRONO = ALL.slice().reverse();
  const usedNums = {};
  ALL.forEach(p => { if (p.numeroFixe) { if (usedNums[p.numeroFixe]) warn('Numéro NEXTGEN #' + p.numeroFixe + ' utilisé deux fois (' + usedNums[p.numeroFixe] + ', ' + p.slug + ').'); usedNums[p.numeroFixe] = p.slug; } });
  let nextNum = 1;
  CHRONO.forEach(p => { if (!p.numeroFixe) { while (usedNums[nextNum]) nextNum++; p.numeroFixe = nextNum; usedNums[nextNum] = p.slug; } });
  const LAST = (ALL[0] && (ALL[0].maj || ALL[0].date)) || today;
  const bySlug = {}, byName = {};
  ALL.forEach(p => {
    p.num = pad(p.numeroFixe);
    p.dateLabel = fmtDate(p.date);
    p.path = 'talents/' + p.slug + '/';
    p.prenom = first(p.nom);
    p.sections = {};
    // Mise en page éditoriale (data/mise-en-page.js) : une réponse « libre antenne » peut être fusionnée dans une autre section au lieu de faire un bloc de plus
    const LAYP = (opts.layout || {})[p.slug] || {}, FUS = LAYP.fusions || {};
    p.reponses.forEach(r => {
      const to = FUS[r.section];
      if (to) {
        const tk = norm(to), tgt = p.reponses.find(x => x !== r && norm(x.section) === tk);
        if (tgt) { (tgt._extra = tgt._extra || []).push(...list(r.reponse).filter(has)); r._fused = true; return; }
        warn('Mise en page « ' + p.slug + ' » : section cible introuvable pour la fusion « ' + to + ' ».');
      }
    });
    p.reponses.forEach(r => { const k = norm(r.section || 'autre'); (p.sections[k] = p.sections[k] || []).push(r); });
    Object.keys(LAYP.blocs || {}).forEach(name => {
      const rs = p.reponses.filter(r => norm(r.section) === norm(name)), txt = rs.map(r => list(r.reponse).join(' ') + ' ' + (r.titre || '')).join(' ') + ' ' + rs.map(r => (r._extra || []).join(' ')).join(' ');
      if (!rs.length) { warn('Mise en page « ' + p.slug + ' » : section « ' + name + ' » introuvable.'); return; }
      const b = LAYP.blocs[name];
      [b.reformule ? '' : b.extrait].concat(b.mots || []).filter(Boolean).forEach(f => { if (txt.toLowerCase().indexOf(String(f).toLowerCase()) < 0) warn('Mise en page « ' + p.slug + ' / ' + name + ' » : passage introuvable mot pour mot : « ' + f.slice(0, 60) + '… »'); });
    });
    bySlug[p.slug] = p; byName[norm(p.nom)] = p;
  });
  const FEATURED = ALL.filter(p => p.featured).concat(ALL.filter(p => !p.featured));

  /* ---------- Méthodes & frameworks (facultatif, data/methodes.js) : notions citées par les talents qui ne sont pas des outils ---------- */
  const METH = opts.methodes || {}, METH_NOM = METH.nom || 'Méthodes & frameworks';
  const METH_TYPES = { framework: 'Framework', methode: 'Méthode', principe: 'Principe' };
  const talentText = p => p.reponses.map(r => list(r.reponse).join(' ')).join(' ');
  const METHODES = list(METH.fiches).filter(m => m && has(m.slug) && has(m.nom) && has(m.definition)).map(m => {
    const who = 'Méthode « ' + m.nom + ' »';
    if (!METH_TYPES[norm(m.type)]) warn(who + ' : type « ' + m.type + ' » inconnu (framework, méthode, principe).');
    const by = list(m.citePar).map(c => {
      const p = bySlug[c.slug];
      if (!p) { warn(who + ' : talent inconnu « ' + c.slug + ' ».'); return null; }
      const txt = talentText(p).toLowerCase();
      list(c.extraits).forEach(e => { if (txt.indexOf(e.toLowerCase()) < 0) warn(who + ' : extrait introuvable mot pour mot chez ' + p.nom + ' : « ' + e.slice(0, 60) + '… »'); });
      return { p, extraits: list(c.extraits) };
    }).filter(Boolean);
    ALL.forEach(p => { if (list(m.motifs).some(x => talentText(p).indexOf(x) >= 0) && !by.some(b => b.p === p)) warn(who + ' : citée par ' + p.nom + ', à ajouter dans citePar.'); });
    return Object.assign({}, m, { path: 'ressources/methodes/' + m.slug + '/', typeNom: METH_TYPES[norm(m.type)] || '', motifs: list(m.motifs), utilite: list(m.utilite), points: list(m.points), by });
  });
  const methodeOf = n => METHODES.find(m => has(m.outil) && norm(m.outil) === norm(canon(n)));
  // Première mention d'une notion dans un portrait → lien vers sa fiche (html : texte déjà échappé, « done » : notions déjà liées sur la page)
  const linkMethodes = (html, L, done) => { METHODES.forEach(m => { if (done[m.slug]) return; const e = m.motifs.map(esc).find(x => html.indexOf(x) >= 0); if (!e) return; done[m.slug] = 1; html = html.replace(e, () => `<a class="m-link" href="${L(m.path)}">${e}</a>`); }); return html; };

  /* ---------- agrégats ---------- */
  const TOOLS = (() => {
    const m = {}, slugs = {};
    ALL.forEach(p => p.outils.filter(o => !o.horsPage && !methodeOf(o.nom)).forEach(o => {
      const k = norm(o.nom);
      if (!m[k]) { let s = slugify(o.nom), s2 = s, c = 2; while (slugs[s2]) s2 = s + '-' + (c++); slugs[s2] = 1; m[k] = { name: o.nom, slug: s2, cat: TOOLCAT[k] || '', by: [] }; }
      if (!m[k].by.some(b => b.p === p)) m[k].by.push({ p, usage: o.usage });
    }));
    return Object.keys(m).map(k => { const t = m[k]; t.count = t.by.length; return t; }).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'fr'));
  })();
  const SEUIL = +SITE.seuilPageOutil || 2;
  TOOLS.forEach(t => { t.page = t.count >= SEUIL; t.path = 'outils/' + t.slug + '/'; });
  const uniqSlug = (store, name) => { let s = slugify(name), s2 = s, c = 2; while (store[s2]) s2 = s + '-' + (c++); store[s2] = 1; return s2; };
  const MENTORS = (() => {
    const m = {}, sl = {};
    ALL.forEach(p => p.mentors.forEach(x => {
      const k = norm(x.nom);
      if (!m[k]) m[k] = { nom: x.nom, slug: uniqSlug(sl, x.nom), expertise: '', organisation: '', lien: '', photo: '', by: [] };
      const o = m[k]; o.expertise = o.expertise || x.expertise; o.organisation = o.organisation || x.organisation; o.lien = o.lien || x.lienLinkedin; o.photo = o.photo || x.photo;
      o.by.push({ p, citation: x.citation, relation: x.relation });
    }));
    return Object.keys(m).map(k => m[k]).sort((a, b) => b.by.length - a.by.length || a.nom.localeCompare(b.nom, 'fr'));
  })();
  const mentorOf = n => MENTORS.find(x => norm(x.nom) === norm(n));
  const RESS = (() => {
    const m = {}, sl = {};
    ALL.forEach(p => p.ressources.forEach(x => {
      const k = norm(x.titre);
      if (!m[k]) m[k] = { titre: x.titre, slug: uniqSlug(sl, x.titre), type: x.type, auteur: '', lien: '', image: '', by: [] };
      const o = m[k]; o.auteur = o.auteur || x.auteur; o.lien = o.lien || x.lien; o.image = o.image || x.image;
      o.by.push({ p, raison: x.raison, relation: x.relation });
    }));
    return Object.keys(m).map(k => m[k]).sort((a, b) => b.by.length - a.by.length || a.titre.localeCompare(b.titre, 'fr'));
  })();
  const resOf = t => RESS.find(x => norm(x.titre) === norm(t));
  const toolOf = n => TOOLS.find(t => norm(t.name) === norm(canon(n)));
  const synth = t => ENG ? t.name + ' is cited by ' + t.count + ' of the ' + plural(N, 'interviewed talent', 'interviewed talents') + (t.cat ? ' (' + t.cat + ')' : '') + '.' : t.name + ' est cité par ' + t.count + ' des ' + plural(N, 'talent interviewé', 'talents interviewés') + (t.cat ? ' (' + t.cat + ')' : '') + '.';
  const XP = (() => {
    const counts = {};
    ALL.forEach(p => p.expertises.forEach(x => { counts[norm(x)] = counts[norm(x)] || { name: x, n: 0 }; counts[norm(x)].n++; }));
    const order = list(SITE.expertises).map(canon);
    const known = order.filter(x => counts[norm(x)]).map(x => counts[norm(x)]);
    const extra = Object.keys(counts).filter(k => !order.some(o => norm(o) === k)).map(k => counts[k]);
    return known.concat(extra);
  })();
  const PROMOS = Array.from(new Set(ALL.map(p => p.promo))).sort().reverse();
  const searchText = p => {
    let parts = [p.nom, p.poste, p.entreprise, p.secteur, p.citation, p.accroche, p.intro].concat(p.expertises, p.marques, p.motsCles, p.sujets, p.outils.map(o => o.nom + ' ' + (TOOLCAT[norm(o.nom)] || '')), p.mentors.map(m => m.nom + ' ' + m.organisation));
    p.reponses.forEach(r => Object.keys(r).forEach(k => { if (k !== 'section') parts = parts.concat(list(r[k])); }));
    return norm(parts.join(' ')).replace(/\s+/g, ' ');
  };
  const similar = p => {
    const set = a => { const o = {}; a.forEach(x => { o[norm(x)] = 1; }); return o; };
    const X = set(p.expertises), T = set(p.outils.map(o => o.nom)), M = set(p.mentors.map(m => m.nom)), B = set(p.marques.concat(p.entreprise).filter(has)), S = set(p.sujets);
    return ALL.filter(x => x !== p).map(x => {
      let s = 0;
      x.expertises.forEach(e => { if (X[norm(e)]) s += 2; });
      x.outils.forEach(o => { if (T[norm(o.nom)]) s += 2; });
      x.mentors.forEach(m => { if (M[norm(m.nom)]) s += 1.5; });
      x.marques.concat(x.entreprise).filter(has).forEach(b => { if (B[norm(b)]) s += 1; });
      x.sujets.forEach(t => { if (S[norm(t)]) s += 1; });
      if (x.secteur && norm(x.secteur) === norm(p.secteur)) s += 1;
      return { x, s };
    }).sort((a, b) => b.s - a.s || (b.x.date || '').localeCompare(a.x.date || '')).slice(0, 3).map(o => o.x);
  };

  /* ---------- Insights (facultatif) ---------- */
  const INSIGHTS = INSIGHTS_RAW.filter(x => x && has(x.slug) && has(x.titre)).map(x => ({
    slug: String(x.slug).trim(), titre: x.titre, date: x.date || '', chapo: x.chapo || '', path: 'insights/' + String(x.slug).trim() + '/',
    sections: list(x.sections).map(s => ({ titre: s.titre || '', texte: list(s.texte), people: list(s.people).map(sl => { if (!bySlug[sl]) warn('Insight « ' + x.slug + ' » : Talents inconnu « ' + sl + ' ».'); return bySlug[sl]; }).filter(Boolean) }))
  })).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  /* ---------- Premier job (facultatif) : offres juniors ---------- */
  const JOBS_RAW = opts.jobs || null;
  const METIERS = [
    { key: 'cro', nom: tr('CRO & expérimentation', 'CRO & experimentation') },
    { key: 'analytics', nom: tr('Web & data analytics', 'Web & data analytics') },
    { key: 'ecommerce', nom: 'E-commerce' },
    { key: 'ux', nom: tr('UX & recherche utilisateur', 'UX & user research') },
    { key: 'conseil', nom: tr('Commercial & conseil client', 'Sales & client advisory') }
  ];
  const NIVEAUX = { 'premier-job': tr('Premier job', 'First job'), 'prochain-cap': tr('Prochain cap', 'Next step'), 'expert-lead': tr('Expert & lead', 'Expert & lead') };
  const SAL_LBL = c => c === 'stage' ? tr('Gratification', 'Stipend') : c === 'alternance' ? tr('Rémunération', 'Pay') : tr('Salaire', 'Salary');
  const xpMin = x => { const m = /(\d+)/.exec(String(x || '')); return m ? +m[1] : 0; };
  const CONTRATS = { stage: tr('Stage', 'Internship'), alternance: tr('Alternance', 'Work-study'), cdi: tr('CDI', 'Permanent'), cdd: tr('CDD', 'Fixed-term'), 'temps-plein': tr('Temps plein', 'Full-time') };
  const JOBS_TOUTES = JOBS_RAW ? list(JOBS_RAW.offres).filter(j => j && has(j.titre) && has(j.lien)).filter(j => {
    if (!METIERS.some(m => m.key === norm(j.metier))) warn('Offre « ' + j.titre + ' » : metier « ' + j.metier + ' » inconnu (cro, analytics, ux, ecommerce, conseil).');
    return true;
  }).map(j => {
    const slug = has(j.slug) ? slugify(j.slug) : slugify((j.entreprise || '') + ' ' + j.titre);
    return { slug, path: 'jobs/' + slug + '/', archivee: !!j.archivee, titre: j.titre, entreprise: j.entreprise || '', metier: norm(j.metier), contrat: norm(j.contrat), ville: j.ville || '', rue: String(j.rue || '').trim(), codePostal: String(j.codePostal || '').trim(), remuneration: j.remuneration || null, lien: j.lien, domaine: j.domaine || '', vuLe: /^\d{4}-\d{2}-\d{2}$/.test(j.vuLe || '') ? j.vuLe : '', expire: /^\d{4}-\d{2}-\d{2}$/.test(j.expire || '') ? j.expire : '', outils: list(j.outils).map(canon),
      xp: String(j.xp || '').trim(), salaire: String(j.salaire || '').trim(), niveau: NIVEAUX[norm(j.niveau)] ? norm(j.niveau) : (/^(stage|alternance)$/.test(norm(j.contrat)) || xpMin(j.xp) < 2 ? 'premier-job' : xpMin(j.xp) < 6 ? 'prochain-cap' : 'expert-lead'),
      pourquoi: ENG ? (j.pourquoiEn || j.pourquoi || '') : (j.pourquoi || ''),
      fiche: (ENG ? (j.ficheEn || j.fiche) : j.fiche) || null, avis: list(ENG ? (j.avisEn || j.avis) : j.avis), conseil: ENG ? (j.conseilEn || j.conseil || '') : (j.conseil || ''),
      relais: list(j.relais).filter(r => r && bySlug[r.slug]).map(r => ({ p: bySlug[r.slug], txt: ENG ? (r.en || r.fr || '') : (r.fr || '') })) };
  }) : [];
  { const seen = {}; JOBS_TOUTES.forEach(j => { if (seen[j.slug]) warn('Offre « ' + j.titre + ' » : slug en double « ' + j.slug + ' ».'); seen[j.slug] = 1; if (!j.avis.length) warn('Offre « ' + j.titre + ' » : pas de texte « avis » (la page de l\'offre sera minimale).'); }); }
  const JOBS = JOBS_TOUTES.filter(j => !j.archivee);
  // Données structurées JobPosting (offres en cours seulement) : texte rédigé par NextGen, candidature sur l'annonce d'origine
  const EMPLOI = { stage: ['INTERN'], alternance: ['INTERN'], cdi: ['FULL_TIME'], cdd: ['TEMPORARY'], 'temps-plein': ['FULL_TIME'] };
  const PAYS = { espagne: 'ES', italie: 'IT', belgique: 'BE', suisse: 'CH', allemagne: 'DE', 'royaume-uni': 'GB', luxembourg: 'LU', monaco: 'MC' };
  // Communes à code postal unique (source : base des codes postaux DGFiP / INSEE). Les villes à plusieurs codes (Paris, Lille, Nancy…) n'y figurent pas : champ codePostal de l'offre.
  const CODES_POSTAUX = { 'Anais (16)': '16560', 'Boulogne-Billancourt (92)': '92100', 'Colombes (92)': '92700', 'Courbevoie (92)': '92400', 'Guyancourt (78)': '78280', 'Hennebont (56)': '56700', 'Ivry-sur-Seine (94)': '94200', 'Laval (53)': '53000', 'Les Pennes-Mirabeau (13)': '13170', 'Levallois-Perret (92)': '92300', 'Lezennes (59)': '59260', 'Limonest (69)': '69760', 'Massy (91)': '91300', 'Montrouge (92)': '92120', 'Narbonne (11)': '11100', 'Neuilly-sur-Seine (92)': '92200', 'Neuville-en-Ferrain (59)': '59960', 'Nevers (58)': '58000', 'Poissy (78)': '78300', 'Puteaux (92)': '92800', 'Roissy-en-France (95)': '95700', 'Roubaix (59)': '59100', 'Saint-Ouen-sur-Seine (93)': '93400', 'Sainte-Soulle (17)': '17220', 'Suresnes (92)': '92150', 'Tarascon (13)': '13150', 'Tomblaine (54)': '54510', 'Villieu-Loyes-Mollon (01)': '01800', 'Vincennes (94)': '94300', 'Vire Normandie (14)': '14500', 'Voiron (38)': '38500', 'Écully (69)': '69130', 'Monaco': '98000' };
  const PERIODES = { an: 'YEAR', mois: 'MONTH', heure: 'HOUR' };
  const addDays = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const jobLD = j => {
    if (j.archivee || !j.vuLe) return [];
    const m = /^([^(]+?)\s*(?:\(([^)]+)\))?$/.exec(j.ville || ''), paren = m && m[2] ? norm(m[2]) : '';
    const country = PAYS[paren] || PAYS[norm(j.ville)] || 'FR', city = m && !/^si[eè]ge/i.test(m[1]) ? m[1].trim() : '';
    const addr = { '@type': 'PostalAddress', addressCountry: country };
    if (city) addr.addressLocality = city;
    if (/^\d{2,3}$/.test(paren)) addr.addressRegion = paren;
    const cp = j.codePostal || CODES_POSTAUX[j.ville] || '';
    if (cp) addr.postalCode = cp;
    if (j.rue) addr.streetAddress = j.rue;
    const f = j.fiche || {};
    const desc = [f.equipe ? `<p>${esc(f.equipe)}</p>` : '', list(f.missions).length ? `<p><strong>${tr('Missions', 'Missions')}</strong></p><ul>${list(f.missions).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '',
      list(f.profil).length ? `<p><strong>${tr('Profil recherché', 'Profile')}</strong></p><ul>${list(f.profil).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '',
      list(f.conditions).length ? `<p><strong>${tr('Conditions', 'Terms')}</strong></p><ul>${list(f.conditions).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '',
      j.avis.length ? j.avis.map(t => `<p>${esc(t)}</p>`).join('') : (j.pourquoi ? `<p>${esc(j.pourquoi)}</p>` : '')].join('');
    const o = { '@type': 'JobPosting', '@id': U(j.path) + '#offre', title: j.titre, description: desc || esc(j.titre), datePosted: j.vuLe, validThrough: (j.expire || addDays(j.vuLe, 60)) + 'T23:59:59+01:00',
      employmentType: EMPLOI[j.contrat] || ['OTHER'], hiringOrganization: { '@type': 'Organization', name: /\(via /.test(j.entreprise) ? 'confidential' : j.entreprise }, jobLocation: { '@type': 'Place', address: addr }, directApply: false, url: U(j.path), inLanguage: INLANG };
    if (j.domaine) o.hiringOrganization.sameAs = 'https://www.' + j.domaine.replace(/^www\./, '');
    if (f.debut) o.jobStartDate = f.debut;
    const r = j.remuneration;
    if (r && r.min && PERIODES[r.par]) o.baseSalary = { '@type': 'MonetaryAmount', currency: 'EUR', value: Object.assign({ '@type': 'QuantitativeValue', unitText: PERIODES[r.par] }, r.max ? { minValue: r.min, maxValue: r.max } : { value: r.min }) };
    if (xpMin(j.xp)) o.experienceRequirements = { '@type': 'OccupationalExperienceRequirements', monthsOfExperience: xpMin(j.xp) * 12 };
    return [o];
  };
  const JOBS_ARCHIVES = JOBS_TOUTES.filter(j => j.archivee);
  const JOBS_MAJ = JOBS_RAW && /^\d{4}-\d{2}-\d{2}$/.test(JOBS_RAW.majLe || '') ? JOBS_RAW.majLe : '';
  // Premier pas d'un talent : 1re expérience du parcours (+ type de contrat s'il est indiqué)
  const firstStep = p => {
    const e = p.careerPath.find(c => c.type !== 'formation');
    if (!e) return null;
    // Ni stage ni alternance : premier emploi, affiché en CDI (choix de Robin, 2026-12-08)
    const d = norm(e.detail || ''), k = /altern|work-study|apprenti/.test(d) ? 'alternance' : /stage|intern/.test(d) ? 'stage' : 'cdi';
    return { entreprise: e.etape, contrat: CONTRATS[k], k, anonyme: !!e.anonyme };
  };

  /* ---------- liens relatifs ---------- */
  function linker(path, absolute) {
    const depth = path ? path.split('/').filter(Boolean).length : 0;
    const R = absolute ? '/' : '../'.repeat(depth);
    const mk = p => {
      if (LOCAL && !absolute) { const m = /^([^#]*)(#.*)?$/.exec(p), b = m[1], hsh = m[2] || ''; if (b === '' || /\/$/.test(b)) return R + b + 'index.html' + hsh; }
      return (R + p) || './';
    };
    const L = p => mk(loc(LANG, p || ''));
    L.alt = (lg, p) => mk(loc(lg, p || ''));
    L.a = p => /^https?:\/\//.test(p) ? p : R + p;
    return L;
  }

  /* ---------- fragments ---------- */
  const MASCOT_ALT = tr('Mascotte ' + NAME + ', un petit crocodile rose', NAME + ' mascot, a little pink crocodile');
  const mascot = (L, w, cls) => `<img class="${cls || 'mascot'}" src="${L.a('images/mascottes/m-loupe.webp')}" alt="${esc(MASCOT_ALT)}" width="${w}" height="${Math.round(w * 313 / 360)}" loading="lazy" decoding="async">`;
  // Pastille visage d'un talent, cliquable vers sa fiche (le libellé reste lisible par Google et les lecteurs d'écran)
  const face = (p, L, label) => `<a class="face" href="${L(p.path)}" title="${esc(label)}" aria-label="${esc(label)}">${portrait(p, L, { cls: 'fc', sizes: '44px' })}</a>`;
  const faces = (by, L, verb) => { const seen = new Set(); return `<div class="tfaces">${by.filter(x => !seen.has(x.p.slug) && seen.add(x.p.slug)).map(x => face(x.p, L, (verb || (REL[x.relation] || {}).by || tr('Cité par', 'Cited by')) + ' ' + x.p.nom)).join('')}</div>`; };
  function portrait(p, L, o) {
    o = o || {};
    let img = '';
    if (p.photo) {
      const v = variants(p.photo);
      const srcset = v.length ? ` srcset="${v.map(x => esc(L.a(x[0])) + ' ' + x[1] + 'w').join(', ')}" sizes="${o.sizes || '(max-width: 640px) 50vw, 320px'}"` : '';
      img = `<img src="${esc(L.a(p.photo))}"${srcset} alt="${tr('Portrait de', 'Portrait of')} ${esc(p.nom)}" width="800" height="1000" ${o.eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.remove()">`;
    }
    const alt = o.hover && p.photos[0] ? `<img class="alt" src="${esc(L.a(p.photos[0]))}" alt="" width="800" height="1000" loading="lazy" decoding="async" onerror="this.remove()">` : '';
    const q = o.hover && (p.citation || p.accroche) ? `<span class="pq" aria-hidden="true">${OQ}${esc(p.citation || p.accroche)}${CQ}</span>` : '';
    return `<span class="portrait${o.cls ? ' ' + o.cls : ''}"><span class="ini" aria-hidden="true">${esc(initials(p.nom))}</span>${img}${alt}${q}</span>`;
  }
  function avatar(name, photo, size, L) {
    return `<span class="av" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.36)}px">` + (photo
      ? `<span aria-hidden="true">${esc(initials(name))}</span><img src="${esc(L.a(photo))}" alt="${tr('Portrait de', 'Portrait of')} ${esc(name)}" width="${size}" height="${size}" loading="lazy" onerror="this.remove()">`
      : `<span aria-hidden="true">${esc(initials(name))}</span>`) + '</span>';
  }
  // Picto local (images/logos/<nom>.webp, le même que sur l'accueil) prioritaire sur le favicon
  const LOCAL_LOGOS = {}; ((SITE.ressourcesAccueil || {}).outils || []).concat((SITE.ressourcesAccueil || {}).contenus || []).forEach(o => { LOCAL_LOGOS[norm(canon(o[0]))] = o[1]; });
  // Logos fournis par Robin (images/logos/<fichier>.webp), hors tuiles de l'accueil
  Object.keys(SITE.logosLocaux || {}).forEach(k => { LOCAL_LOGOS[norm(canon(k))] = SITE.logosLocaux[k]; });
  let CUR_L = null; // L de la page en cours (chemins relatifs en mode --local)
  const LOCAL_LOGO = name => { const f = LOCAL_LOGOS[norm(canon(name))]; return f && CUR_L ? CUR_L.a('images/logos/' + f + '.webp') : ''; };
  function logo(name, size, deco) {
    const loc = LOCAL_LOGO(name);
    if (loc) return `<span class="logo" style="width:${size}px;height:${size}px;border-radius:${Math.round(size * 0.3)}px"><img src="${loc}" alt="${deco ? '' : 'Logo ' + esc(name)}" width="${size}" height="${size}" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:inherit"></span>`;
    const d = LOGOS[norm(name)];
    return `<span class="logo" style="width:${size}px;height:${size}px;border-radius:${Math.round(size * 0.3)}px;font-size:${Math.round(size * 0.34)}px">` +
      (d ? `<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&amp;sz=128" alt="${deco ? '' : 'Logo ' + esc(name)}" width="${Math.round(size * 0.6)}" height="${Math.round(size * 0.6)}" loading="lazy" onerror="this.parentNode.textContent='${esc(initials(name))}'">` : `<span aria-hidden="true">${esc(initials(name))}</span>`) + '</span>';
  }
  // Drapeaux en SVG (les émojis drapeaux ne s'affichent pas sous Windows)
  const FLAGS = {
    en: '<svg viewBox="0 0 60 30" preserveAspectRatio="none" focusable="false"><rect width="60" height="30" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" stroke-width="2.4"/><path d="M30,0 V30 M0,15 H60" stroke="#fff" stroke-width="10"/><path d="M30,0 V30 M0,15 H60" stroke="#C8102E" stroke-width="6"/></svg>',
    fr: '<svg viewBox="0 0 3 2" preserveAspectRatio="none" focusable="false"><rect width="1" height="2" fill="#002654"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#CE1126"/></svg>'
  };
  const LI_ICON = '<svg class="li-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95v5.66H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>';
  const liBtn = (p, first, where) => p.lienLinkedin ? `<a class="btn-li" href="${esc(p.lienLinkedin)}" target="_blank" rel="noopener" data-cta="linkedin-${where}" data-talent="${esc(p.slug)}" data-umami-event="linkedin-talent" data-umami-event-talent="${esc(p.slug)}" data-umami-event-position="${where}" aria-label="${tr('Se connecter avec ' + esc(first) + ' sur LinkedIn (nouvel onglet)', 'Connect with ' + esc(first) + ' on LinkedIn (opens in a new tab)')}">${LI_ICON}<span>${tr('Se connecter avec', 'Connect with')} ${esc(first)}</span></a>` : '';
  const xps = () => ''; // badges d'expertise masqués (les expertises restent dans « En bref », les filtres et le JSON-LD)
  const co = (name, size, cls) => `<span class="co${cls ? ' ' + cls : ''}">${logo(name, size || 32, true)}<strong>${esc(name)}</strong></span>`;
  const sample = p => p.exemple ? '<span class="tag-sample">' + tr('Profil d\'exemple', 'Sample profile') + '</span>' : '';
  // Repère d'expérience (champ debutPro = année de la 1re alternance ou du 1er emploi), figé à la date de l'interview. Rien si absent.
  const XPT = (p, court) => {
    if (p.enAlternance) return tr('En alternance', 'Work-study');
    if (!p.debutPro) return '';
    const n = Math.max(0, (p.date ? +p.date.slice(0, 4) : new Date().getFullYear()) - p.debutPro);
    if (n < 1) return court ? tr("< 1 an d'XP", '< 1 yr exp.') : tr("Moins d'1 an d'expérience", 'Under 1 year of experience');
    return court ? tr(n + (n > 1 ? ' ans' : ' an') + " d'XP", n + ' yr' + (n > 1 ? 's' : '') + ' exp.') : tr(n + (n > 1 ? ' ans' : ' an') + " d'expérience", n + ' year' + (n > 1 ? 's' : '') + ' of experience');
  };
  const MED = new Set(list(SITE.logosMedaillon)); // logos recentrés pour les médaillons (images/logos/<f>-med.webp)
  const medLogo = n => { const u = LOCAL_LOGO(n); const f = (u.match(/([^/]+)\.webp$/) || [])[1]; return f && MED.has(f) ? u.replace(/\.webp$/, '-med.webp') : u; };
  const hasCoLogo = p => !!(p.entreprise && !p.entrepriseMasquee && (LOCAL_LOGO(p.entreprise) || LOGOS[norm(canon(p.entreprise))]));
  const cardCo = p => hasCoLogo(p) ? `<small>${esc(p.poste)}</small>` : `<small>${esc(PC(p))}</small>`;
  const cardMed = p => hasCoLogo(p) ? `<span class="tc-med"><span class="vh">${esc(p.entreprise)}</span>${LOCAL_LOGO(p.entreprise) ? `<img src="${medLogo(p.entreprise)}" alt="" width="46" height="46" loading="lazy">` : logo(p.entreprise, 36, true)}</span>` : '';
  function pcard(p, L, h, filterable) {
    h = h || 'h3';
    return `<a class="tc" href="${L(p.path)}"${filterable ? ` data-item data-num="${p.numeroFixe}" data-prenom="${esc(norm(p.prenom || p.nom))}" data-fam="${esc(norm(String(p.nom).slice(String(p.prenom || '').length).trim() || p.nom))}" data-exp="${esc(p.expertises.map(norm).join('|'))}" data-search="${esc(searchText(p))}"` : ''}>` +
      `<span class="tph">${portrait(p, L, { sizes: '(max-width: 600px) 50vw, 300px' })}${cardMed(p)}</span><span class="tcb"><span class="tnum">NextGen #${p.num}${XPT(p, 1) ? ' · ' + esc(XPT(p, 1)) : ''}</span>` +
      `<${h} class="tn">${esc(p.nom)}</${h}>${cardCo(p)}` + (p.citation ? `<em>${OQ}${esc(p.citationCarte || p.citation)}${CQ}</em>` : '') + sample(p) + '</span></a>';
  }
  // Entreprise facultative (talent qui ne souhaite pas la nommer) : on n'affiche alors que le poste
  const PC = (p, sep) => p.poste + (p.entreprise ? (sep || ' · ') + p.entreprise : '');
  const CHEZW = p => p.chez ? ' ' + p.chez + ' ' : tr(' chez ', ' at ');
  const CHEZ = p => p.entreprise ? CHEZW(p) + p.entreprise : '';
  const attribution = p => `<strong>${esc(p.nom)}</strong> — ${esc(PC(p, ', '))}`;

  /* ---------- JSON-LD communs ---------- */
  const ORG = { '@type': 'Organization', '@id': abs('#organization'), name: BRAND, alternateName: NAME, url: abs(''), logo: { '@type': 'ImageObject', url: abs('images/icon-512.png'), width: 512, height: 512 }, image: abs('images/og-image.png') };
  if (has(LINKS.linkedin)) ORG.sameAs = [LINKS.linkedin];
  const ROBIN = { '@type': 'Person', '@id': abs('a-propos/#auteur'), name: AUTHOR.nom || '', url: U('a-propos/') };
  if (AUTHOR.poste) ROBIN.jobTitle = AUTHOR.poste;
  if (AUTHOR.entreprise) ROBIN.worksFor = { '@type': 'Organization', name: AUTHOR.entreprise };
  if (has(LINKS.linkedin)) ROBIN.sameAs = [LINKS.linkedin];
  const authorPhoto = checkImg(AUTHOR.photo, AUTHOR.nom || 'l\'auteur');
  if (authorPhoto) ROBIN.image = abs(authorPhoto);
  const personLD = p => {
    const o = { '@type': 'Person', '@id': abs(p.path) + '#personne', name: p.nom, url: abs(p.path), jobTitle: p.poste, worksFor: p.entreprise && !p.entrepriseMasquee ? (p.marque ? { '@type': 'Organization', name: p.marque, parentOrganization: { '@type': 'Organization', name: String(p.entreprise).replace(/\s*\([^)]*\)\s*$/, '') } } : { '@type': 'Organization', name: p.entreprise }) : undefined };
    if (p.photo) o.image = abs(p.photo);
    if (p.lienLinkedin) o.sameAs = [p.lienLinkedin];
    if (p.expertises.length) o.knowsAbout = p.expertises;
    return o;
  };

  /* ---------- gabarit ---------- */
  const NAV = [['home', '', tr('Accueil', 'Home')], ['people', 'talents/', 'Talents'], ['inspirations', 'inspirations/', tr('Ressources', 'Resources')]].concat(JOBS_RAW ? [['jobs', 'jobs/', 'Jobs']] : [], INSIGHTS.length ? [['insights', 'insights/', 'Insights']] : []);
  const FOOTLINKS = [['talents/', 'Talents'], ['inspirations/', tr('Ressources', 'Resources')]].concat(JOBS_RAW ? [['jobs/', 'Jobs']] : [], [ ['mur-de-mots/', tr('Mur des mots', 'Word wall')], ['a-propos/', tr('À propos', 'About')]]).concat(COMMU ? [['communaute/', tr('Communauté', 'Community')]] : [], EMAIL ? [['proposer-un-talent/', tr('Proposer un talent', 'Suggest a talent')]] : []);
  const NL = SITE.newsletter || {};
  const NL_W3F = NL.via === 'web3forms' && W3F;
  const nlBlock = () => !(has(NL.action) || NL_W3F) ? '' : `<section class="nl nl-cap" aria-labelledby="nl-h"><div class="nl-txt"><h2 class="nl-h" id="nl-h">${esc(NL.titre || tr('Ne ratez aucun Talent', 'Never miss a Talent'))}</h2>${NL.texteCourt || NL.texte ? `<p>${esc(NL.texteCourt || NL.texte)}</p>` : ''}</div>` +
    `<form class="nl-form" action="${esc(NL_W3F ? 'https://api.web3forms.com/submit' : NL.action)}" method="post" target="_blank"${NL_W3F ? ` data-w3f="${esc(W3F)}"` : ''}>${NL_W3F ? '<input type="checkbox" name="botcheck" class="vh" tabindex="-1" autocomplete="off" aria-hidden="true">' : ''}<label class="vh" for="bd-email">${tr('Votre adresse email', 'Your email address')}</label><div class="nl-field"><input type="email" name="email" id="bd-email" placeholder="${tr('ton@email.com', 'you@email.com')}" autocomplete="email" required><button type="submit" class="btn" data-umami-event="newsletter-subscribe">${esc(NL.bouton || tr("Je m'abonne", 'Subscribe'))}</button></div>` +
    `<p class="nl-ok" role="status" aria-live="polite" hidden>${esc(NL.merci || tr("C'est noté, merci !", 'Thanks, you are in!'))}</p></form>` +
    // Inscription en arrière-plan : le visiteur reste sur le site et voit le message en français.
    // Sans JavaScript (ou si l'envoi échoue), le formulaire s'envoie normalement dans un nouvel onglet.
    `<script>(function(){var f=document.currentScript.previousElementSibling;f.addEventListener('submit',function(e){if(!window.fetch||!window.FormData)return;e.preventDefault();var b=f.querySelector('button');b.disabled=true;var K=f.getAttribute('data-w3f');var p=K?fetch(f.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:K,subject:"Inscription liste d'attente newsletter NextGen",from_name:'eCROmmerce NextGen',email:f.elements.email.value.trim(),type:'newsletter',page:location.pathname,botcheck:f.elements.botcheck.checked})}).then(function(r){return r.json();}).then(function(d){if(!d.success)throw 0;}):fetch(f.action,{method:'POST',mode:'no-cors',body:new FormData(f)});p.then(function(){f.querySelector('.nl-field').hidden=true;var n=f.querySelector('.nl-note');if(n)n.hidden=true;f.querySelector('.nl-ok').hidden=false;},function(){b.disabled=false;if(!K)f.submit();else{var o=f.querySelector('.nl-ok');o.textContent="Oups, l'inscription n'a pas marché. Réessaie dans un instant.";o.hidden=false;}});});})();</script></section>`;
  const FILES = {}, SITEMAP = [];
  // <title> de 60 caractères au plus : « Sujet | eCROmmerce NextGen », ou « Sujet | NextGen » si c'est trop long
  const T60 = (...ts) => {
    ts = ts.map(t => strip(t).replace(/\s+/g, ' ').trim());
    for (const t of ts) if ((t + ' | ' + BRAND).length <= 60) return t + ' | ' + BRAND;
    for (const t of ts) if ((t + ' | NextGen').length <= 60) return t + ' | NextGen';
    const t = ts[ts.length - 1]; return t.length <= 60 ? t : clamp(t, 60);
  };
  // En-tête des pages internes (dégradé rose, fil d'Ariane, mascotte posée sur le bord)
  const phead = (L, crumbs, inner, cls) => `<section class="phead${cls ? ' ' + cls : ''}"><div class="wrap">` +
    (crumbs && crumbs.length ? `<nav class="crumbs" aria-label="${tr("Fil d'Ariane", 'Breadcrumb')}"><a href="${L('')}">${tr('Accueil', 'Home')}</a>${crumbs.map((c, k) => k === crumbs.length - 1 ? ` / <span aria-current="page">${esc(c[0])}</span>` : ` / <a href="${L(c[1])}">${esc(c[0])}</a>`).join('')}</nav>` : '') +
    `<div class="ph-in">${inner}</div></div><img class="pcroc" src="${L.a('images/mascottes/croc-wave.webp')}" alt="" width="200" height="105" aria-hidden="true"></section>`;
  // Pages internes : la 1re section .page-head devient l'en-tête, le reste va dans le conteneur
  function wrapMain(main, o, L) {
    main = main.replace(/^<nav class="crumbs"[^]*?<\/nav>/, '');
    const m = /^<section class="page-head([^"]*)"[^>]*>([^]*?)<\/section>/.exec(main);
    if (!m) return `<div class="wrap pbody">${main}</div>`;
    return phead(L, o.crumbs, `<div class="ph-t">${m[2]}</div>`, m[1].trim()) + `<div class="wrap pbody">${main.slice(m[0].length)}</div>`;
  }
  function page(o) {
    const FPATH = loc(LANG, o.path);
    const L = linker(FPATH, o.absolute);
    CUR_L = L; const main = o.main(L);
    const url = abs(FPATH);
    const ALT = BILINGUE && !o.noindex ? { fr: abs(o.path), en: abs(loc('en', o.path)), 'x-default': abs(o.path) } : null;
    const other = ENG ? 'fr' : 'en';
    const img = o.image ? abs(o.image) : abs('images/og-image.png');
    const crumbs = [[tr('Accueil', 'Home'), '']].concat(o.crumbs || []);
    const graph = (o.ld || []).concat(o.noindex ? [] : [{ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, k) => ({ '@type': 'ListItem', position: k + 1, name: c[0], item: U(c[1]) })) }]);
    const f = SITE.footer || {};
    const html = '<!DOCTYPE html>\n<html lang="' + LANG + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      `<title>${esc(o.title)}</title>\n<meta name="description" content="${esc(o.desc)}">\n` +
      (o.noindex ? '<meta name="robots" content="noindex">\n' : `<link rel="canonical" href="${esc(url)}">\n<meta name="robots" content="index, follow, max-image-preview:large">\n`) +
      (ALT ? Object.keys(ALT).map(l => `<link rel="alternate" hreflang="${l}" href="${esc(ALT[l])}">\n`).join('') : '') +
      `<meta property="og:type" content="${o.ogType || 'website'}">\n<meta property="og:site_name" content="${esc(BRAND)}">\n<meta property="og:locale" content="${tr('fr_FR', 'en_GB')}">\n` + (BILINGUE ? `<meta property="og:locale:alternate" content="${tr('en_GB', 'fr_FR')}">\n` : '') +
      `<meta property="og:title" content="${esc(o.title)}">\n<meta property="og:description" content="${esc(o.desc)}">\n<meta property="og:url" content="${esc(url)}">\n` +
      `<meta property="og:image" content="${esc(img)}">\n` + (o.image ? '' : '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n') +
      `<meta property="og:image:alt" content="${esc(o.imageAlt || BRAND)}">\n` +
      (o.published ? `<meta property="article:published_time" content="${o.published}">\n` + (has(AUTHOR.nom) ? `<meta property="article:author" content="${esc(AUTHOR.nom)}">\n` : '') : '') +
      `<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(o.title)}">\n<meta name="twitter:description" content="${esc(o.desc)}">\n<meta name="twitter:image" content="${esc(img)}">\n` +
      `<link rel="icon" href="${L.a('favicon.ico')}" sizes="48x48">\n<link rel="icon" type="image/png" sizes="96x96" href="${L.a('images/icon-96.png')}">\n<link rel="icon" type="image/png" sizes="192x192" href="${L.a('images/icon-192.png')}">\n<link rel="apple-touch-icon" sizes="180x180" href="${L.a('images/apple-touch-icon.png')}">\n<meta name="theme-color" content="#FFE3EE">\n` +
      (has(SITE.umami) ? `<script defer src="https://cloud.umami.is/script.js" data-website-id="${esc(SITE.umami)}"${BASE ? ` data-domains="${esc(BASE.replace(/^https?:\/\//, ''))}"` : ''}></script>\n` : '') +
      (o.preload ? `<link rel="preload" as="image" href="${esc(L.a(o.preload))}" fetchpriority="high">\n` : '') +
      '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
      '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&amp;display=swap" rel="stylesheet">\n' +
      // Caveat dans une requête à part : le paramètre text= réduit toutes les polices d'une même requête aux seules lettres données
      (o.hand ? '<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&amp;text=' + encodeURIComponent(o.hand) + '&amp;display=swap" rel="stylesheet">\n' : '') +
      `<link rel="stylesheet" href="${L.a('assets/css/style.css')}${VER}">\n<script>document.documentElement.classList.add('js')</script>\n` +
      (graph.length ? `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': graph })}</script>\n` : '') +
      '</head>\n<body>\n<a class="skip" href="#main">' + tr('Aller au contenu', 'Skip to content') + '</a>\n' +
      `<header class="hdr"><div class="wrap nav"><a class="logo" href="${L('')}"><img src="${L.a('images/mascottes/croc-wave.webp')}" alt="" width="44" height="30"><span>${esc(BRAND)}</span></a>` +
      `<nav class="links" aria-label="${tr('Navigation principale', 'Main navigation')}">${NAV.map(n => `<a href="${L(n[1])}"${o.nav === n[0] ? ' class="on" aria-current="page"' : ''}>${esc(n[2])}</a>`).join('')}</nav>` +
      (EMAIL ? `<a class="btn sm" href="${L('proposer-un-talent/')}" data-umami-event="cta-proposer" data-umami-event-position="header"${o.nav === 'proposer' ? ' aria-current="page"' : ''}>${tr('Proposer', 'Suggest')}<span class="long">${tr('&nbsp;un talent', '&nbsp;a talent')}</span> →</a>` : '') + `</div></header>\n` +
      `<main id="main">\n${o.full ? main : wrapMain(main, o, L)}\n</main>\n` +
      `<footer class="ftr"><div class="wrap ftr-in"><div class="ftr-l"><a class="ftr-logo" href="${L('')}"><img src="${L.a('images/mascottes/m-micro.webp')}" alt="" width="480" height="376" loading="lazy"></a>` +
      `<p class="ftr-name">${esc(NAME)}</p><p class="ftr-by">${esc(f.signature || 'Derrière le micro :')} ${LINKS.linkedin ? `<a href="${esc(LINKS.linkedin)}" target="_blank" rel="noopener" data-umami-event="footer-linkedin">${esc(AUTHOR.nom || 'Robin Aubry')}</a>` : esc(AUTHOR.nom || 'Robin Aubry')}</p></div>` +
      `<nav class="ftr-nav" aria-label="${tr('Pied de page', 'Footer')}">${FOOTLINKS.map(l => `<a href="${L(l[0])}">${esc(l[1])}</a>`).join('')}</nav>` +
      `${o.noindex ? '' : nlBlock()}</div></footer>\n` +
      (o.script ? `<script src="${L.a('assets/js/app.js')}${VER}" defer></script>\n` : '') + '</body>\n</html>\n';
    FILES[o.file ? (ENG ? 'en/' : '') + o.file : FPATH + 'index.html'] = html;
    if (!o.noindex && !o.horsSitemap) SITEMAP.push({ loc: url, alt: ALT ? { fr: ALT.fr, en: ALT.en } : undefined, lastmod: o.lastmod || LAST, priority: o.priority || '0.6' });
  }
  // Bloc « offres » réutilisable (accueil, fiches talents, pages outils)
  const offersBlock = (L, js, title, id) => !JOBS_RAW || !js.length ? '' : `<section class="offer-more offer-teaser" aria-labelledby="${id}"><h2 class="eyebrow rule" id="${id}">${title}</h2><ul class="offer-more-l">` +
    js.map(x => `<li><a href="${L(x.path)}"><span class="job-badge">${esc(CONTRATS[x.contrat] || x.contrat)}</span><strong>${esc(x.titre)}</strong><span>${esc(x.entreprise)}${x.ville ? ' · ' + esc(x.ville) : ''}</span></a></li>`).join('') + '</ul>' +
    `<p><a class="link-arrow" href="${L('jobs/')}">${tr('Toutes les offres →', 'All offers →')}</a></p></section>`;
  const proposeBtn = (L, cls) => EMAIL ? `<a class="btn ${cls}" href="${L('proposer-un-talent/')}" data-umami-event="proposer-talent">${tr('Proposer un talent →', 'Suggest a talent →')}</a>` : PROPOSER ? `<a class="btn ${cls}" href="${esc(PROPOSER)}" target="_blank" rel="noopener" data-umami-event="proposer-talent">${tr('Proposer un talent →', 'Suggest a talent →')}</a>` : '';
  const joinBlock = (L, title) => `<section class="final" aria-labelledby="join-h">${mascot(L, 260, 'fcroc')}<div><p class="eyebrow">${COMMU ? tr('Communauté', 'Community') : tr('Proposer un talent', 'Suggest a talent')}</p><h2 id="join-h">${title || tr('Qui sera la prochaine <span class="hl">Next Gen ?</span>', 'Who will be the next <span class="hl">Next Gen?</span>')}</h2>` +
    `<p>${tr("Vous connaissez un talent du CRO ou de l'e-commerce ? Envoyez son profil LinkedIn : la prochaine Next Gen est peut-être déjà dans votre réseau.", 'Know a talent in CRO or e-commerce? Send us their LinkedIn profile: the next Next Gen may already be in your network.')}</p>` +
    `<div class="ctas">${proposeBtn(L, 'pink')}${COMMU ? `<a class="btn ghost" href="${L('communaute/')}">${tr('Rejoindre la communauté', 'Join the community')}</a>` : ''}</div></div></section>`;

  /* ---------- ACCUEIL ---------- */
  // Extraits d'interviews : une réponse par talent et par question, en alternant les talents (le bouton ↻ fait tourner la réserve)
  const shortTxt = s => { const parts = String(s || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?…»])\s/); let o = ''; for (const x of parts) { if ((o + x).length > 230 && o) break; o += (o ? ' ' : '') + x; } return o; };
  const QPOOL = (() => {
    const per = ALL.map(p => {
      const a = [];
      (p.sections.mindset || []).forEach(r => { if (has(r.titre)) a.push([tr('La phrase qui te guide ?', 'The phrase that guides you?'), r.titre + (has(r.reponse) ? ' ' + r.reponse : '')]); });
      p.reponses.forEach(r => { const k = norm(r.section || ''); if (k === 'parcours' || k === 'mindset' || k === 'hottake') return; if (has(r.question) && typeof r.reponse === 'string' && has(r.reponse)) a.push([r.question, r.reponse]); });
      (p.sections.hottake || []).forEach(r => { if (has(r.question) && has(r.oui) && has(r.non) && r.oui !== '—') a.push([r.question, tr('Oui… ', 'Yes… ') + r.oui + tr(' Mais non : ', ' But no: ') + r.non]); });
      return a.map(x => ({ q: x[0], a: shortTxt(x[1]), p }));
    });
    const o = [], max = Math.max(0, ...per.map(x => x.length));
    for (let r = 0; r < max; r++) per.forEach(x => { if (x[r]) o.push(x[r]); });
    return o;
  })();
  const REFRESH = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/></svg>';
  const miniAv = (p, L, cls) => p.photo ? `<img class="${cls || 'mini-av'}" src="${esc(L.a(variants(p.photo).length ? variants(p.photo)[0][0] : p.photo))}" alt="" width="34" height="34" loading="lazy" decoding="async">` : `<span class="${cls || 'mini-av'} ini" aria-hidden="true">${esc(initials(p.nom))}</span>`;
  const nextCard = L => `<a class="tc next" href="${L('proposer-un-talent/')}" data-umami-event="cta-proposer" data-umami-event-position="carte-prochain"><span class="tph"><img src="${L.a('images/mascottes/m-thumb-r2.webp')}" alt="" width="360" height="324" loading="lazy" decoding="async"></span><span class="tcb"><span class="tnum">${tr('Bientôt', 'Coming soon')}</span><span class="tn">${tr('Le prochain portrait', 'The next portrait')}</span><small>#StayTuned</small><em>${tr('Tu connais une pépite ? Propose-la.', 'Know a rising star? Suggest them.')}</em></span></a>`;
  const jobLogoSm = j => { const d = j.domaine || LOGOS[norm(canon(j.entreprise))]; return `<i class="jl" aria-hidden="true"><span>${esc(initials(j.entreprise))}</span>${d || LOCAL_LOGO(j.entreprise) ? `<img src="${LOCAL_LOGO(j.entreprise) || 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(d) + '&amp;sz=128'}" alt="" width="42" height="42" loading="lazy" onerror="this.remove()">` : ''}</i>`; };
  const TOP3 = 'Top 3 du moment';
  page({
    path: '', nav: 'home', priority: '1.0', full: true, hand: TOP3,
    title: BRAND + tr(' : les talents du CRO & e-commerce', ': the CRO & e-commerce talents'),
    desc: clamp(SITE.sousTitre + ' ' + plural(N, 'portrait', 'portraits') + tr(' de la Promo ', ' from the Class of ') + (SITE.promoActuelle || '') + tr(', par ', ', by ') + (AUTHOR.nom || '') + '.'),
    ld: [{ '@type': 'WebSite', '@id': abs('#website'), name: BRAND, alternateName: NAME, url: U(''), inLanguage: INLANG, description: SITE.description || '', publisher: { '@id': ORG['@id'] },
      potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: U('talents/') + '?q={search_term_string}' }, 'query-input': 'required name=search_term_string' } },
      Object.assign({}, ORG, { founder: ROBIN })],
    main: L => {
      const latest = ALL[0];
      let h = `<section class="hero"><div class="wrap center"><p class="eyebrow">${tr('On donne le micro à', 'Handing the mic to')}</p>` +
        `<h1>${tr('La nouvelle génération du <span class="hl2">CRO</span> et du <span class="hl nw">e-commerce.</span>', 'The new generation of <span class="hl2">CRO</span> and <span class="hl nw">e-commerce.</span>')}</h1>` +
        `<p class="lead">${esc(SITE.accroche || SITE.sousTitre || '')}</p><p class="vh">${esc(SITE.sousTitre || '')}</p>` +
        `<div class="ctas"><a class="btn" href="${L('talents/')}" data-umami-event="cta-talents" data-umami-event-position="hero">${tr('Découvrir les talents →', 'Discover the talents →')}</a></div>` +
        (latest && SITE.heroNouveau !== false ? `<a class="faces" href="${L(latest.path)}"><span class="stack" aria-hidden="true">${ALL.slice(1).concat(ALL[0]).map(p => miniAv(p, L, 'st')).join('')}</span><svg class="farr" aria-hidden="true" viewBox="0 0 26 18" width="22" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M2 9c5-6 12-6 19 0"/><path d="M14.5 8.5l6.5 1 1-6.5"/></svg><span><em class="new">${tr('Nouveau', 'New')}</em> <b>${esc(latest.nom)}</b>${latest.entreprise ? ', ' + esc(latest.entreprise) : ''}</span></a>`
          // Mention « Nouveau » désactivée (heroNouveau: false dans data/site.js) : seulement la rangée de photos, vers la page Talents
          : latest ? `<a class="faces" href="${L('talents/')}" aria-label="${tr('Voir tous les talents', 'See all talents')}"><span class="stack" aria-hidden="true">${ALL.slice(1).concat(ALL[0]).map(p => miniAv(p, L, 'st')).join('')}</span></a>` : '') +
        '</div>';
      // Entreprises actuelles + passées (parcours), sauf talents à entreprise masquée (ni actuelle ni anciennes)
      const cos = []; const seen = new Set();
      const addCo = c => { if (!has(c)) return; c = String(c).replace(/\s*\([^)]*\)\s*$/, ''); const k = norm(canon(c)); if ([...seen].some(x => x === k || x.startsWith(k) || k.startsWith(x))) return; seen.add(k); cos.push(c); };
      ALL.filter(p => !p.entrepriseMasquee).forEach(p => addCo(p.entreprise)); list(SITE.entreprisesEnPlus).forEach(addCo);
      ALL.forEach(p => list(p.careerPath).filter(c => c.type === 'experience' && !c.anonyme && !(p.entrepriseMasquee && norm(c.etape) === norm(p.entreprise))).forEach(c => addCo(c.etape)));
      if (cos.length) h += `<div class="wrap"><p class="logos-t">${tr('Les talents NextGen travaillent chez', 'NextGen talents work at')}</p><div class="marq"><div class="mtrack"><ul class="mrun">${cos.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div></div></div>` +
        `<script>(function(){var t=document.currentScript.previousElementSibling.querySelector('.mtrack'),r=t.firstElementChild;for(var i=0;i<3;i++){var c=r.cloneNode(true);c.setAttribute('aria-hidden','true');t.appendChild(c);}})();</script>`;
      h += '</section>';
      // Talents à suivre, dans l'ordre NextGen #01, #02, #03… (Robin, 2026-12-28)
      h += `<section class="band pb-s" aria-labelledby="meet-h"><div class="wrap"><div class="head"><div><p class="eyebrow">${PROMO}${esc(SITE.promoActuelle || '')}</p><h2 id="meet-h">${tr('Les talents <span class="hl">à suivre.</span>', 'The talents <span class="hl">to follow.</span>')}</h2></div><a class="more" href="${L('talents/')}">${tr('Tous les talents →', 'All the talents →')}</a></div>` +
        `<div class="hc-wrap"><div class="pgrid hrow" id="meet-row">${ALL.slice().sort((a, b) => a.numeroFixe - b.numeroFixe).map(p => pcard(p, L, 'h3')).join('')}${nextCard(L)}</div><button class="hc-b hc-prev js-only" type="button" data-dir="-1" aria-controls="meet-row" aria-label="${tr('Talents précédents', 'Previous talents')}">←</button><button class="hc-b hc-next js-only" type="button" data-dir="1" aria-controls="meet-row" aria-label="${tr('Talents suivants', 'Next talents')}">→</button></div></div></section>` +
        `<script>(function(){var r=document.getElementById('meet-row');if(!r)return;var bs=document.querySelectorAll('.hc-b'),busy=false;function w(){var c=r.firstElementChild;return c?c.getBoundingClientRect().width+parseFloat(getComputedStyle(r).columnGap||18):300;}function snap(on){r.style.scrollSnapType=on?'':'none';}function go(d){if(busy)return;busy=true;var s=w();snap(false);if(d<0){r.insertBefore(r.lastElementChild,r.firstElementChild);r.scrollLeft+=s;}r.scrollBy({left:d*s,behavior:'smooth'});setTimeout(function(){if(d>0){r.appendChild(r.firstElementChild);r.scrollLeft-=s;}snap(true);busy=false;},450);}bs.forEach(function(b){b.disabled=false;b.addEventListener('click',function(){go(+b.getAttribute('data-dir'));});});})();</script>`;
      // Ressources (en avance de phase : outils et contenus cités dans des interviews à venir)
      const RA = SITE.ressourcesAccueil || {};
      const mentorsPh = MENTORS.filter(m => m.photo).slice(0, 4), books = RESS.filter(r => r.image).slice(0, 2);
      h += `<section class="band ires pt-s" aria-labelledby="insp-h"><div class="wrap"><div class="center"><p class="eyebrow">${tr('Les ressources', 'Resources')}</p><h2 id="insp-h">${tr('Ce qui les fait <span class="hl">avancer.</span>', 'What keeps them <span class="hl">moving.</span>')}</h2><p class="lead">${tr('Les outils, les mentors et les lectures qui les accompagnent au quotidien.', 'The tools, mentors and reads that support them every day.')}</p></div>` +
        `<div class="icards anc-w"><img class="anc anc-r" src="${L.a('images/mascottes/m-reader.webp')}" alt="" width="360" height="349" loading="lazy" decoding="async">` +
        `<a class="icard" href="${L('inspirations/')}#people"><span class="picto" aria-hidden="true">${mentorsPh.map(m => `<i class="ph"><img src="${esc(L.a(m.photo))}" alt="" width="44" height="44" loading="lazy"></i>`).join('')}</span><span class="ie c1">${tr('Mentors &amp; références', 'Mentors &amp; references')}</span><b>${tr('Les personnes', 'The people')}</b><small>${tr('qui les inspirent', 'who inspire them')}</small></a>` +
        `<a class="icard" href="${L('inspirations/')}#toolbox"><span class="picto" aria-hidden="true">${list(RA.outils).map(o => `<i class="lg"><img src="${L.a('images/logos/' + o[1] + '.webp')}" alt="" width="40" height="40" loading="lazy" title="${esc(o[0])}"></i>`).join('')}</span><span class="ie c2">${tr('Au quotidien', 'Every day')}</span><b>${tr('Les outils', 'The tools')}</b><small>${tr("qu'ils utilisent", 'they use')}</small></a>` +
        `<a class="icard" href="${L('inspirations/')}#rwl"><span class="picto" aria-hidden="true">${books.map(r => `<i class="cv"><img src="${esc(L.a(r.image))}" alt="" width="40" height="40" loading="lazy"></i>`).join('')}${list(RA.contenus).map(o => `<i class="cv"><img src="${L.a('images/logos/' + o[1] + '.webp')}" alt="" width="40" height="40" loading="lazy" title="${esc(o[0])}"></i>`).join('')}</span><span class="ie c3">${tr('Pour aller plus loin', 'Going further')}</span><b>${tr('Les contenus', 'The content')}</b><small>${tr('qui nourrissent leur pratique', 'that feeds their practice')}</small></a>` +
        `</div><p class="imore"><a class="btn ghost" href="${L('inspirations/')}">${tr('Voir les ressources →', 'See the resources →')}</a></p></div></section>`;
      // Top 3 du moment (Robin, 2026-12-28) : uniquement des offres avec une entreprise identifiée et un logo, une seule par entreprise.
      // Ordre : CRO dans l'intitulé, puis métier CRO, puis le reste ; logo local (images/logos/) avant logo récupéré par domaine ; la plus récente ; la plus accessible (expérience demandée).
      if (JOBS_RAW && JOBS.length) {
        const nomme = j => has(j.entreprise) && !/\(via |non communiqu|confidenti|anonyme/i.test(j.entreprise);
        const cro = j => /\bCRO\b|conversion|A\/B test/i.test(j.titre) ? 2 : j.metier === 'cro' ? 1 : 0;
        const local = j => LOCAL_LOGO(j.entreprise) ? 1 : 0;
        const annees = j => /stage|alternance/.test(j.contrat) ? 0 : +((String(j.xp || '').match(/\d+/) || [2])[0]);
        const vues = new Set();
        // Choix manuel (site.js → top3Offres) en tête, dans son ordre ; la sélection automatique complète s'il manque une offre
        const choix = list(SITE.top3Offres).map(s => { const j = JOBS.find(x => x.slug === s); if (!j) console.log('Top 3 de l\'accueil : offre « ' + s + ' » introuvable ou archivée, remplacée automatiquement.'); return j; }).filter(Boolean);
        const top = choix.concat(JOBS.filter(j => nomme(j) && (local(j) || j.domaine || LOGOS[norm(canon(j.entreprise))]))
          .sort((a, b) => cro(b) - cro(a) || local(b) - local(a) || (b.vuLe || '').localeCompare(a.vuLe || '') || annees(a) - annees(b)))
          .filter(j => { const k = norm(canon(j.entreprise)); if (vues.has(k)) return false; vues.add(k); return true; }).slice(0, 3);
        h += `<section class="band pt0" aria-labelledby="pj-h"><div class="wrap"><div class="jobs-h"><div class="jin"><p class="eyebrow">Jobs</p><h2 id="pj-h">${tr('Ton prochain job <span class="hl">commence ici.</span>', 'Your next job <span class="hl">starts here.</span>')}</h2><p class="lead">${tr('Premier job, prochain cap ou poste d\'expert : une sélection d\'offres CRO et e-commerce, avec notre avis sur chacune.', 'First job, next step or expert role: a selection of CRO and e-commerce offers with our take on each.')}</p><a class="btn" href="${L('jobs/')}">${tr('Voir les ' + JOBS.length + ' offres →', 'See the ' + JOBS.length + ' offers →')}</a><img class="jcroc" src="${L.a('images/mascottes/m-sac.webp')}" alt="${tr('La mascotte crocodile, sac à dos et café à la main, prête pour son premier jour', 'The crocodile mascot with a backpack and a coffee, ready for day one')}" width="586" height="536" loading="lazy" decoding="async"></div>` +
          `<div class="jlist"><p class="hand" aria-hidden="true">${TOP3} <svg class="harr" viewBox="0 0 40 46" width="30" height="34" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M5 4c14 2 24 12 22 34"/><path d="M19 31l8 8 6-10"/></svg></p><ul>` +
          top.map(j => `<li><a class="card job" href="${L(j.path)}" data-umami-event="job-page" data-umami-event-position="accueil">${jobLogoSm(j)}<span><b>${esc(j.titre)}</b><small>${esc(j.entreprise)}${j.ville ? ' · ' + esc(j.ville) : ''}</small></span><em class="ct">${esc(CONTRATS[j.contrat] || j.contrat)}</em></a></li>`).join('') + '</ul></div></div></div></section>';
      }
      // Extraits d'interviews
      if (QPOOL.length) {
        const first3 = [], seenP = new Set(), seenQ = new Set();
        QPOOL.forEach((x, k) => { if (first3.length < 3 && !seenP.has(x.p) && !seenQ.has(x.q)) { seenP.add(x.p); seenQ.add(x.q); first3.push(k); } });
        const qc = k => { const x = QPOOL[k]; return `<article class="card qc" data-k="${k}"><p class="bubble">${esc(x.q)}</p><p class="qa">${OQ}${esc(x.a)}${CQ}</p><div class="by">${miniAv(x.p, L)}<span><a href="${L(x.p.path)}">${esc(x.p.prenom)}</a>${x.p.entreprise ? '<br>' + esc(x.p.entreprise) : ''}</span><button class="nextq js-only" type="button" aria-label="${tr('Afficher une autre réponse', 'Show another answer')}" title="${tr('Une autre réponse', 'Another answer')}">${REFRESH}</button></div></article>`; };
        const pool = QPOOL.map(x => [x.q, x.a, ALL.indexOf(x.p)]);
        const ppl = ALL.map(p => [p.prenom, p.entreprise, L(p.path), p.photo ? L.a(variants(p.photo).length ? variants(p.photo)[0][0] : p.photo) : '']);
        h += `<section class="band pt-s" aria-labelledby="qs-h"><div class="wrap center"><p class="eyebrow">${tr("Extraits d'interviews", 'Interview excerpts')}</p><h2 id="qs-h">${tr('Des parcours vrais. <span class="hl">Zéro langue de bois.</span>', 'Real careers. <span class="hl">No spin.</span>')}</h2><p class="lead one">${tr("Méthodes, convictions, conseils : un extrait de ce qu'ils partagent dans leur portrait.", 'Methods, convictions, advice: a taste of what they share in their portrait.')}</p></div>` +
          `<div class="wrap anc-w"><div class="cards3" id="qs" aria-live="polite">${first3.map(qc).join('')}</div></div></section>` +
          `<script>(function(){var P=${json(pool)},T=${json(ppl)},E=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});},box=document.getElementById('qs');` +
          `box.addEventListener('click',function(e){var b=e.target.closest('.nextq');if(!b)return;var c=b.closest('.qc'),on=[].map.call(box.querySelectorAll('.qc'),function(x){return +x.getAttribute('data-k');}),k=+c.getAttribute('data-k');do{k=(k+1)%P.length;}while(on.indexOf(k)>=0&&on.length<P.length);` +
          `var x=P[k],t=T[x[2]];c.setAttribute('data-k',k);c.querySelector('.bubble').textContent=x[0];c.querySelector('.qa').textContent='${OQ}'+x[1]+'${CQ}';var by=c.querySelector('.by span');by.innerHTML='<a href="'+E(t[2])+'">'+E(t[0])+'</a>'+(t[1]?'<br>'+E(t[1]):'');var im=c.querySelector('.mini-av');if(im&&im.tagName==='IMG'&&t[3])im.src=t[3];c.classList.remove('qin');void c.offsetWidth;c.classList.add('qin');});})();</script>`;
      }
      // #MotClé
      const W = ALL.filter(p => p.motFin);
      if (W.length) h += `<section class="band pt0" aria-labelledby="mot-h"><div class="wrap center"><p class="eyebrow">${tr('#MotClé', '#KeyWord')}</p><h2 id="mot-h">${tr('Le CRO sans […], <span class="hl">ce n\'est pas du CRO.</span>', 'CRO without […] <span class="hl">isn\'t CRO.</span>')}</h2></div>` +
        `<div class="wrap"><ul class="kws">${W.map(p => `<li><a class="card kw" href="${L(p.path)}"><b style="--n:${[...String(p.motFin)].length}">${esc(p.motFin)}</b><small>${miniAv(p, L)}${esc(p.prenom)} →</small></a></li>`).join('')}${W.length % 3 ? `<li class="kcroc" aria-hidden="true"><img src="${L.a('images/mascottes/m-diese.webp')}" alt="" width="608" height="515" loading="lazy" decoding="async"></li>` : ''}</ul><p class="imore"><a class="more" href="${L('mur-de-mots/')}">${tr('Voir le mur des mots →', 'See the word wall →')}</a></p></div></section>`;
      // Proposer un talent
      if (EMAIL) h += `<section class="band pt0" aria-labelledby="fin-h"><div class="wrap"><div class="final"><img class="fcroc" src="${L.a('images/mascottes/m-loupe.webp')}" alt="${tr('La mascotte crocodile cherche le prochain talent à la loupe', 'The crocodile mascot looking for the next talent with a magnifying glass')}" width="360" height="313" loading="lazy" decoding="async">` +
        `<div><p class="eyebrow">${tr('Proposer un talent', 'Suggest a talent')}</p><h2 id="fin-h">${tr('Qui sera la prochaine <span class="hl">Next Gen ?</span>', 'Who will be the next <span class="hl">Next Gen?</span>')}</h2><p>${tr("Tu connais un talent du CRO ou de l'e-commerce ?<br>Envoie son profil LinkedIn : la prochaine Next Gen est peut-être déjà dans ton réseau.", 'Know a rising star in CRO or e-commerce? Send their LinkedIn profile: the next Next Gen may already be in your network.')}</p>` +
        suggestForm('accueil-fin') + '</div>' + SUGGEST_JS + '</div></div></section>';
      return h;
    }
  });

  /* ---------- PEOPLE (directory) ---------- */
  page({
    path: 'talents/', nav: 'people', priority: '0.9', crumbs: [['Talents', 'talents/']], script: true,
    title: T60(tr('Talents CRO & e-commerce', 'CRO & e-commerce talents')),
    desc: clamp(tr('Meet the Next Gen : ', 'Meet the Next Gen: ') + ALL.slice(0, 4).map(p => p.nom + (p.entreprise ? ' (' + p.entreprise + ')' : '')).join(', ') + (N > 4 ? '…' : '.') + (FILTRES_TALENTS ? tr(' Recherchez par nom, entreprise, expertise, outil ou sujet.', ' Search by name, company, expertise, tool or topic.') : tr(' Leurs parcours et leurs convictions, un portrait à la fois.', ' Their careers and convictions, one portrait at a time.'))),
    ld: [{ '@type': 'CollectionPage', name: 'Meet the Next Gen', url: U('talents/'), inLanguage: INLANG, isPartOf: { '@id': abs('#website') },
      mainEntity: { '@type': 'ItemList', numberOfItems: N, itemListElement: ALL.map((p, k) => ({ '@type': 'ListItem', position: k + 1, url: U(p.path), name: p.nom })) } }],
    main: L => `<section class="page-head"><p class="eyebrow">Meet the Next Gen · ${plural(N, 'talent', 'talents')} · ${PROMOS.map(x => PROMO + esc(x)).join(' · ')}</p><h1>${tr('Les talents <span class="hl">à suivre.</span>', 'The talents <span class="hl">to follow.</span>')}</h1><p class="lead">${tr('Les talents qui font bouger le CRO et le e-commerce : leurs parcours et leurs convictions, un portrait à la fois.', 'The talents shaping CRO and e-commerce: their careers and convictions, one portrait at a time.')}</p></section>` +
      (!FILTRES_TALENTS ? '' : `<div class="searchbar js-only"><label class="search"><span aria-hidden="true">⌕</span><input id="q" type="search" placeholder="${tr('Nom, entreprise, expertise, outil, sujet…', 'Name, company, expertise, tool, topic…')}" aria-label="${tr('Rechercher un talent', 'Search for a talent')}"><button id="clear" class="hidden" type="button">${tr('Effacer ✕', 'Clear ✕')}</button></label>` +
      `<p class="mono small" id="result-label" data-one="talent" data-many="talents" aria-live="polite">${plural(N, 'talent', 'talents')}</p></div>` +
      (XP.length > 1 ? `<div class="filters js-only" role="group" aria-label="${tr('Filtrer par expertise', 'Filter by expertise')}"><button type="button" class="filter on" data-filter="exp" data-value="" aria-pressed="true">${tr('Tous', 'All')}</button>${XP.map(x => `<button type="button" class="filter" data-filter="exp" data-value="${esc(norm(x.name))}" aria-pressed="false">${esc(x.name)} <small>${x.n}</small></button>`).join('')}</div>` : '')) +
      `<div class="sortbar js-only" role="group" aria-label="${tr('Trier les talents', 'Sort the talents')}"><span class="sort-l">${tr('Trier par', 'Sort by')}</span><button type="button" class="filter on" data-sort="num" aria-pressed="true">${tr('N° Next Gen', 'Next Gen no.')}</button><button type="button" class="filter" data-sort="prenom" aria-pressed="false">${tr('Prénom (A-Z)', 'First name (A-Z)')}</button><button type="button" class="filter" data-sort="nom" aria-pressed="false">${tr('Nom (A-Z)', 'Last name (A-Z)')}</button></div>` +
      `<div data-list>${PROMOS.map(pr => { const ps = ALL.filter(p => p.promo === pr).sort((a, b) => a.numeroFixe - b.numeroFixe); return `<section class="promo" data-group aria-labelledby="promo-${esc(pr)}"><h2 class="promo-h" id="promo-${esc(pr)}">${PROMO}${esc(pr)} <span>${ps.length}</span></h2><div class="pgrid">${ps.map(p => pcard(p, L, 'h3', true)).join('')}${pr === PROMOS[0] ? nextCard(L) : ''}</div></section>`; }).join('')}</div>` +
      tr('<p class="empty hidden" id="empty" data-tpl="Aucun talent ne correspond à ce filtre." data-tpl-q="Aucun talent ne correspond à « {q} »."></p>', '<p class="empty hidden" id="empty" data-tpl="No talent matches this filter." data-tpl-q="No talent matches “{q}”."></p>')
  });

  /* ---------- FICHE PEOPLE ---------- */
  ALL.forEach((p, idx) => {
    const prev = ALL[(idx - 1 + N) % N], next = ALL[(idx + 1) % N], multi = N > 1, sim = similar(p);
    const P = p.prenom, dP = de(P);
    const covered = [];
    const PATH_LBL = tr('son parcours dans le CRO', 'their path into CRO'), XP_LBL = tr('son expérience', 'their experience');
    if ((p.sections.declic || []).length) covered.push(PATH_LBL);
    if (p.outils.length) covered.push(tr('ses outils', 'their tools'));
    if (p.mentors.length) covered.push(tr('ses inspirations', 'their inspirations'));
    if ((p.sections.conseil || []).length) covered.push(tr('ses conseils', 'their advice'));
    if ((p.sections.hottake || []).length) covered.push(tr('sa vision du e-commerce', 'their take on e-commerce'));
    const andJoin = a => a.length > 1 ? a.slice(0, -1).join(', ') + tr(' et ', ' and ') + a[a.length - 1] : (a[0] || XP_LBL);
    // « En bref » : la phrase « Sa conviction : … » part toujours à la ligne, la conviction est surlignée comme les autres blocs (mark.u)
    const briefIntro = (t) => {
      const m = /(^|\s)((?:Sa|Son|His|Her|Their) conviction\s*:\s*)(.+?)(\s*)$/i.exec(t);
      if (!m) return esc(t);
      return `${esc(t.slice(0, m.index).trim())}<span class="b-conv">${esc(m[2].trim())} <span class="b-conv-t">${esc(m[3])}</span></span>`;
    };
    const autoIntro = ENG ? `Meet ${p.nom}, ${p.poste}${CHEZ(p)}, who shares ${andJoin(covered)}.` : `Rencontre avec ${p.nom}, ${p.poste}${CHEZ(p)}, qui partage ${andJoin(covered)}.`;
    const descRest = covered.filter(c => c !== PATH_LBL).join(', ') || XP_LBL;
    const desc = clamp(ENG ? `Discover ${poss(p.nom)} career path, ${p.poste}${CHEZ(p)}: ${descRest}${p.citation ? '. “' + p.citation + '”' : '.'}` : `Découvrez le parcours ${de(p.nom)}, ${p.poste}${CHEZ(p)} : ${descRest}${p.citation ? '. « ' + p.citation + ' »' : '.'}`);
    const person = personLD(p);
    person.description = p.intro || autoIntro;
    const art = { '@type': 'Article', '@id': U(p.path) + '#article', headline: clamp(p.nom + ', ' + p.poste + CHEZ(p), 110), description: desc, inLanguage: INLANG,
      url: U(p.path), mainEntityOfPage: U(p.path), image: p.photo ? abs(p.photo) : abs('images/og-image.png'), author: ROBIN, publisher: { '@id': ORG['@id'] }, about: { '@id': person['@id'] },
      keywords: p.expertises.concat(p.outils.map(o => o.nom), p.sujets).join(', ') };
    if (p.date) { art.datePublished = p.date; art.dateModified = p.maj || p.date; }
    const profile = { '@type': 'ProfilePage', url: U(p.path), inLanguage: INLANG, mainEntity: person, isPartOf: { '@id': abs('#website') } };
    if (p.date) { profile.dateCreated = p.date; profile.dateModified = p.maj || p.date; }
    page({
      path: p.path, nav: 'people', ogType: 'article', published: p.date, lastmod: p.maj || p.date, priority: '0.8', image: p.photo, imageAlt: tr('Portrait de ', 'Portrait of ') + p.nom, preload: p.photo,
      crumbs: [['Talents', 'talents/'], [p.nom, p.path]],
      title: T60(`${p.nom}, ${p.poste}`), full: true, script: true,
      desc, ld: [profile, art, ORG],
      main: L => {
        const S = p.sections, lines = v => list(v).filter(has);
        let h = '';
        const LAY = (opts.layout || {})[p.slug] || {}, LB = LAY.blocs || {};
        const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, ' ');
        // Redondance : deux libellés qui disent la même chose (mots de contenu communs) ne sont pas affichés tous les deux
        const STOPW = /^(les|des|que|qui|une|sur|dans|pour|par|est|pas|ton|tes|ses|son|aux|avec|vos|nos|elle|lui|ils|mon|mes|the|and)$/;
        const toks = s => norm(strip(s)).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => (w.length >= 3 || /^\d+$/.test(w)) && !STOPW.test(w)).map(w => w.slice(0, 4));
        const redundant = (a, b) => { const A = toks(a || ''), B = toks(b || ''); if (!A.length || !B.length) return false; return A.filter(w => B.indexOf(w) >= 0).length / Math.min(A.length, B.length) >= .6; };
        const usedIds = {}, bid = t => { const b0 = 'b-' + slugify(strip(t)).slice(0, 48); usedIds[b0] = (usedIds[b0] || 0) + 1; return usedIds[b0] > 1 ? b0 + '-' + usedIds[b0] : b0; };
        const sec = (lbl, title, body, cls, rq) => `<section class="sec${cls ? ' ' + cls : ''}%%F%%" id="${bid(title)}"><div class="sec-l">${lbl && !redundant(lbl, title) && !redundant(lbl, rq) ? `<p class="eyebrow pinkd">${lbl}</p>` : ''}${rq && !/^libre antenne$/i.test(rq) && !redundant(rq, title) ? `<p class="q-sub">${esc(rq)}</p>` : ''}<h2 class="sec-h">${title}</h2></div><div class="sec-b">${body}</div></section>`;
        const q = () => ''; // la question (pastille violette) est affichée par sec(), avant le titre
        const ttl = (rs, def) => esc((rs.find(r => has(r.titreSection)) || {}).titreSection || def);
        // Mots mis en avant (expressions reprises mot pour mot de la réponse, voir data/mise-en-page.js)
        const methDone = {};
        const rich = (name, txt) => { let s = esc(txt); ((LB[name] || {}).mots || []).forEach(m => { const e = esc(m), i = s.indexOf(e); if (i >= 0) s = s.slice(0, i) + '<mark class="u">' + e + '</mark>' + s.slice(i + e.length); }); return linkMethodes(s, L, methDone); };
        const pullOf = name => { const e = (LB[name] || {}).extrait; return e ? `<figure class="pull"><blockquote><p>${OQ}${esc(e.charAt(0).toUpperCase() + e.slice(1)).replace(/\s([:;!?»])/g, '\u00a0$1')}${CQ}</p></blockquote></figure>` : ''; };
        // Chapitres : parcours → apprentissages → vécu → expertise → inspirations → vision et partis pris → conseils
        const CH = [['parcours', tr('Formation et débuts', 'Education and early days')], ['appris', tr('Sur le terrain', 'On the job')], ['vecu', tr('Réussites, défis et erreurs', 'Wins, challenges and mistakes')], ['expertise', tr('Expertise et méthode', 'Expertise and method')], ['inspirations', tr('Inspirations', 'Inspirations')], ['vision', tr('Vision et partis pris', 'Vision and hot takes')], ['conseils', tr('Conseils', 'Advice')]];
        const chapOf = k => /sur le tas|^ce qu.elle a appris/.test(k) ? 'appris' : /reussite|defi\b|echec|erreur|ce que ca lui a appris|surprise|decouverte/.test(k) ? 'vecu' : /definition|challenge|framework|stack|kpi|secret sauce|competence|process/.test(k) ? 'expertise' : /inspiration/.test(k) ? 'inspirations' : /conseil|hack pour|dernier mot|libre antenne/.test(k) ? 'conseils' : /parcours|profil|declic/.test(k) ? 'parcours' : 'vision';
        const SHOWREL = {}; // seuls « Mentor » et « Recommandé » apportent une information
        const blocks = {}; CH.forEach(c => { blocks[c[0]] = []; });
        let seq = 0;
        const add = (ch, html, o) => blocks[ch].push(Object.assign({ html, seq: seq++, ord: 0 }, o || {}));

        h += `<section class="phead tp"><div class="wrap"><nav class="crumbs" aria-label="${tr("Fil d'Ariane", 'Breadcrumb')}"><a href="${L('')}">${tr('Accueil', 'Home')}</a> / <a href="${L('talents/')}">Talents</a> / <span aria-current="page">${esc(p.nom)}</span></nav>` +
          `<div class="thead">${portrait(p, L, { eager: true, cls: 'tpic', sizes: '200px' })}<div class="ph-txt"><p class="eyebrow">NextGen #${p.num} · ${PROMO}${esc(p.promo)}${XPT(p) ? ' · ' + esc(XPT(p)) : ''}</p>` +
          `<h1><span class="ph-name">${esc(p.nom)}</span><span class="vh"> — </span><span class="ph-role">${esc(p.poste)}${p.posteDetail ? esc(' (' + p.posteDetail + ')') : ''}${p.entreprise ? `<span class="vh">${CHEZW(p)}</span><span aria-hidden="true"> · </span><b>${esc(p.entreprise)}</b>` : ''}</span></h1>` +
          (p.citation ? `<blockquote class="tq" style="--n:${[...String(p.citation)].length + 2}"><p><span class="hl">${OQ}${esc(p.citation)}${CQ}</span></p></blockquote>` : '') + sample(p) +
          `<p class="ph-meta">${tr('Interview par', 'Interview by')} <a href="${L('a-propos/')}">${esc(AUTHOR.nom || '')}</a></p></div></div></div>` +
          `<img class="pcroc" src="${L.a('images/mascottes/croc-wave.webp')}" alt="" width="200" height="105" aria-hidden="true"></section>`;
        h += '<div class="wrap pbody">%%TOC%%<div class="tgrid"><article class="fiche">';
        let side = '';
        // En bref (bloc court : l'intro seule)
        h += `<section class="brief" aria-labelledby="brief-h"><h2 class="sec-h" id="brief-h">${tr('En bref', 'At a glance')}<span class="vh"> : ${esc(P)}</span></h2><p class="b-intro">${briefIntro(p.intro || autoIntro)}</p></section>` + (p.lienLinkedin ? `<div class="li-inline">${miniAv(p, L, 'li-av')}<p><b>${tr(`Échangez avec ${esc(P)}`, `Talk with ${esc(P)}`)}</b><br>${tr('Une question, une opportunité ?', 'A question or an opportunity?')}</p>${liBtn(p, P, 'en-bref')}</div>` : '');
        // À retenir
        if (p.aRetenir) {
          const pts = list(p.aRetenir.points);
          h += `<section class="remember" aria-labelledby="rem-h"><div class="sec-l"><p class="eyebrow pinkd">${tr('À retenir', 'Key takeaways')}</p><h2 class="sec-h" id="rem-h">${tr(`${pts.length} choses à retenir de l'interview ${esc(dP)}`, `${pts.length} takeaways from ${esc(poss(P))} interview`)}</h2></div>` +
            `<ol>${pts.map((x, k) => `<li><span class="r-n">${pad(k + 1)}</span><h3>${esc(x.titre)}</h3>${x.texte ? `<p>${esc(x.texte)}</p>` : ''}</li>`).join('')}</ol></section>`;
        }
        // Son parcours : étapes (logo + nom + poste) reliées par des flèches, regroupées par phase soulignée (Formation, Stage, Premier emploi…)
        if (p.careerPath.length) {
          const phaseOf = c => has(c.phase) ? String(c.phase) : c.type === 'formation' ? tr('Formation', 'Education') : /stage|intern/i.test(c.detail || '') ? tr('Stage', 'Internship') : /altern/i.test(c.detail || '') ? tr('Alternance', 'Work-study') : tr('Emploi', 'Job');
          const groups = [];
          p.careerPath.forEach(c => { const ph = phaseOf(c), g = groups[groups.length - 1]; if (g && g.ph === ph) g.items.push(c); else groups.push({ ph, items: [c] }); });
          const lastC = p.careerPath[p.careerPath.length - 1];
          const longC = p.careerPath.length > 6;
          add('parcours', `<section class="career${longC ? ' c-long' : ''}" id="b-parcours" aria-labelledby="career-h"><h2 class="sec-h" id="career-h">${tr('Son parcours', 'Career path')}<span class="vh"> : ${tr(`le parcours ${esc(dP)} en ${p.careerPath.length} étapes`, `${esc(poss(P))} journey in ${p.careerPath.length} steps`)}</span></h2>${longC ? `<div class="c-scroll"><button class="c-arr c-prev js-only" type="button" aria-controls="c-phases" aria-label="${tr('Étapes précédentes', 'Previous steps')}" disabled>←</button><button class="c-arr c-next js-only" type="button" aria-controls="c-phases" aria-label="${tr('Étapes suivantes', 'Next steps')}">→</button>` : ''}<ol class="c-phases" id="c-phases">` +
            groups.map(g => `<li class="c-phase" style="--n:${g.items.length}"><p class="ph-l"><span class="hl">${esc(g.ph)}</span></p><ol class="c-steps">${g.items.map(c => { const role = String(c.detail || '').replace(/\s*(en|\/|·|-)?\s*alternance\b/i, '').replace(/^\s*[,·\-–]\s*/, '').trim(); const showRole = c.type !== 'formation' && role && norm(role) !== norm(g.ph) && !/^(stage|alternance)$/i.test(role); return `<li${c === lastC ? ' class="now"' : ''}>${LOGOS[norm(canon(c.etape))] || LOCAL_LOGO(c.etape) ? logo(c.etape, 104, true) : (c.type === 'formation' ? '<span class="logo no-logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.2 2.7 2.5 6 2.5s6-1.3 6-2.5v-4.5"/></svg></span>' : '<span class="logo no-logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 13h18"/></svg></span>')}<span class="c-t"><strong>${esc(c.etape)}</strong>${showRole ? `<span class="c-d">${esc(role)}</span>` : ''}</span></li>`; }).join('')}</ol></li>`).join('') + '</ol>' + (longC ? `</div><script>(function(){var r=document.getElementById('c-phases'),w=r.parentNode,a=w.querySelector('.c-prev'),b=w.querySelector('.c-next');function st(){a.disabled=r.scrollLeft<4;b.disabled=r.scrollLeft+r.clientWidth>=r.scrollWidth-4;w.classList.toggle('c-fits',r.scrollWidth<=r.clientWidth+4);}a.onclick=function(){r.scrollBy({left:-r.clientWidth*.6,behavior:'smooth'});};b.onclick=function(){r.scrollBy({left:r.clientWidth*.6,behavior:'smooth'});};r.addEventListener('scroll',st,{passive:true});addEventListener('resize',st);st();})();</script>` : '') + '</section>');
        }
        // Déclic
        const dec = (S.declic || []).filter(r => has(r.reponse));
        if (dec.length) { const T = ttl(dec, tr(`Le déclic : comment ${P} a découvert le CRO`, `The spark: how ${P} discovered CRO`)); add('parcours', sec(tr('Le déclic', 'The spark'), T, dec.map(r => q(r, T) + lines(r.reponse).map(l => `<p>${rich('declic', l)}</p>`).join('')).join(''), '', dec[0].question), { tile: true }); const pq = pullOf('declic'); if (pq) add('parcours', pq); }
        // Mindset (tuile sombre : change le rythme)
        (S.mindset || []).filter(r => has(r.titre) || has(r.reponse)).forEach(r => {
          add('expertise', `<section class="mind" id="b-mindset"><p class="eyebrow">Mindset</p><h2 class="mind-h">${ttl([r], tr(`La phrase qui guide ${P}`, `The phrase that guides ${P}`))}</h2>` +
            (r.titre ? `<blockquote class="mind-q"><p>${OQ}${esc(r.titre)}${CQ}</p>${r.auteur && norm(r.auteur) !== norm(p.nom) ? `<footer>— ${esc(r.auteur)}</footer>` : ''}</blockquote>` : '') +
            (r.reponse ? `<p class="mind-p">${esc(r.reponse)}</p>` : '') + (r._extra || []).map(l => `<p class="mind-p">${esc(l)}</p>`).join('') + '</section>', { ord: 9 });
        });
        if (p.methode) {
          add('expertise', `<section class="method"><div class="sec-l"><p class="eyebrow pinkd">${tr('Méthode', 'Method')}</p><h2 class="sec-h">${esc(p.methode.titre || tr('La méthode ' + dP, poss(P) + ' method'))}</h2>${p.methode.synthese ? `<p class="note">${tr(`Synthèse rédigée par NextGen à partir de l'interview, et non une méthode formulée telle quelle par ${esc(P)}.`, `Summary written by NextGen from the interview, not a method stated as such by ${esc(P)}.`)}</p>` : ''}</div>` +
            `<ol class="steps${list(p.methode.etapes).length === 4 ? ' steps-4' : ''}">${list(p.methode.etapes).map((e, k) => `<li><span>${pad(k + 1)}</span><h3>${esc(e.titre)}</h3>${e.texte ? `<p>${esc(e.texte)}</p>` : ''}</li>`).join('')}</ol></section>`, { ord: -1 });
        }
        const xxlHtml = p.citation ? `<figure class="xxl"><blockquote><p>${OQ}${esc(p.citation)}${CQ}</p></blockquote></figure>` : '';
        // Conseil
        const cons = (S.conseil || []).filter(r => has(r.titre) || has(r.reponse));
        if (cons.length) { const T = ttl(cons, tr(`Le conseil ${dP} aux juniors`, `${poss(P)} advice to juniors`)); add('conseils', sec(tr('Conseil', 'Advice'), T, cons.map(r => q(r, T) + (r.titre && norm(r.titre).replace(/[.!]$/, '') !== norm(p.citation).replace(/[.!]$/, '') ? `<p class="big">${esc(r.titre)}</p>` : '') + (r.reponse ? `<p>${rich('conseil', r.reponse)}</p>` : '')).join(''), '', cons[0].question), { tile: true }); }
        // Toolbox (tuile dans la colonne de droite, sous le mot de la fin)
        let tbSide = '';
        if (p.outils.length) {
          tbSide = `<section class="tb tb-side" aria-labelledby="tb-h"><p class="eyebrow pinkd">Toolbox</p><h2 class="h2" id="tb-h">${tr(`Les outils ${esc(dP)}`, `${esc(poss(P))} tools`)}<span class="vh">${tr(` : ce que ${esc(P)} utilise au quotidien`, ` : what ${esc(P)} uses every day`)}</span></h2><div class="tb-list">` +
            p.outils.map(o => { const m = methodeOf(o.nom), t = m ? { page: true, path: m.path } : toolOf(o.nom), cat = TOOLCAT[norm(o.nom)]; return `<div class="tb-i">${logo(o.nom, 36)}<div><h3>${t && t.page ? `<a href="${L(t.path)}">${esc(o.nom)}</a>` : esc(o.nom)}</h3>${cat ? `<p class="tb-cat">${esc(cat)}</p>` : ''}${o.usage ? `<p>${esc(o.usage)}</p>` : ''}</div></div>`; }).join('') +
            `</div><a class="link-arrow" href="${L('inspirations/')}#toolbox">${tr('Les outils des autres talents →', 'The other talents\' tools →')}</a></section>`;
        }
        // Inspirations
        // Inspirations et contenus : 1-2 éléments = « affiches » (image en grand) ; 3 ou plus = une vedette + une liste. Liens multiples = puces (la première est la principale).
        const IB_LINK = { book: tr('Découvrir', 'Discover'), podcast: tr('Écouter', 'Listen'), newsletter: tr("S'abonner", 'Subscribe'), video: tr('Voir', 'Watch'), website: tr('Visiter', 'Visit'), event: tr('Découvrir', 'Discover'), media: tr('Lire', 'Read') };
        const chips = ls => ls.map((l, k) => `<a class="ib-c${k === 0 ? ' pri' : ''}" href="${esc(utm(l.url))}" target="_blank" rel="noopener"${l.attrs || ''}>${esc(l.label)} ↗</a>`).join('');
        const ibRows = (items, N) => { const n = N || items.length; return `<div class="ib ${n === 1 ? 'ib-1' : n === 2 ? 'ib-2' : 'ib-n'}">${items.map((it, k) => `<div class="ib-i ${it.kind}${n >= 3 ? ' ib-row' : ''}"><div class="ib-img">${it.img}</div><div class="ib-b">${it.top ? `<div class="rwl-top">${it.top}</div>` : ''}<h3>${it.title}</h3>${it.sub ? `<p class="insp-x">${it.sub}</p>` : ''}${it.quote ? `<p class="ib-q">${it.quote}</p>` : ''}${it.links.length ? `<div class="ib-l">${chips(it.links)}</div>` : ''}</div></div>`).join('')}</div>`; };
        const IB_ORD = ['m', 'newsletter', 'podcast', 'book', 'video', 'website', 'media', 'event'];
        // Ressources (3 ou plus, plusieurs types) : deux colonnes, newsletters et autres à gauche, événements à droite ; ligne = pastille carrée + nom + flèche
        const ibList = (items, k) => items.map(it => {
          const inner = `<span class="ib-lg">${it.img}</span><span class="ib-ln"><b>${it.plain}</b>${it.sub ? `<small>${it.sub}</small>` : ''}</span>`;
          return it.href ? `<a class="ib-lr" href="${esc(utm(it.href))}" target="_blank" rel="noopener">${inner}<span class="go" aria-hidden="true">↗</span><span class="vh"> (${esc(it.hrefLabel)})</span></a>` : `<a class="ib-lr" href="${it.intHref}">${inner}</a>`;
        }).join('');
        const ibGrid = items => {
          const n = items.length, ty = it => it.type || 'm';
          const types = [...new Set(items.map(ty))].sort((a, c) => IB_ORD.indexOf(a) - IB_ORD.indexOf(c));
          if (n < 3 || types.length < 2) return ibRows(items);
          if (items.some(it => it.kind !== 'r')) return ibRows(items);
          const grp = t => `<div class="ib-g"><p class="ib-grp">${esc((TYPES_FR[t] || t).replace(/^./, c => c.toUpperCase()))}</p><div class="ib-l2">${ibList(items.filter(it => ty(it) === t))}</div></div>`;
          const hasEv = types.indexOf('event') >= 0, left = hasEv ? types.filter(t => t !== 'event') : types.slice(0, 1), right = hasEv ? ['event'] : types.slice(1);
          return `<div class="ib-cols${right.length ? '' : ' one'}"><div>${left.map(grp).join('')}</div>${right.length ? `<div>${right.map(grp).join('')}</div>` : ''}</div>`;
        };
        if (p.mentors.length) {
          const items = p.mentors.map(m => {
            const fiche = byName[norm(m.nom)], mo = mentorOf(m.nom);
            const links = [{ label: tr('LinkedIn', 'LinkedIn'), url: m.lienLinkedin || liSearch(m.nom), attrs: ` data-umami-event="linkedin-mentor" data-umami-event-mentor="${esc(m.nom)}"` }].concat(m.liens.map(l => ({ label: l.label || tr('Site', 'Website'), url: l.url })));
            return { kind: 'm', img: avatar(m.nom, m.photo, 112, L), top: SHOWREL[m.relation] ? `<span class="rel">${REL[m.relation].tag}</span>` : '', title: fiche ? `<a href="${L(fiche.path)}">${esc(m.nom)}</a>` : `<a href="${L('inspirations/')}#p-${mo.slug}">${esc(m.nom)}</a>`, sub: [m.expertise, m.organisation].filter(Boolean).map(esc).join(' · '), quote: esc(m.citation), links };
          });
          add('inspirations', sec('Inspirations', tr(`Qui inspire ${esc(P)} ?`, `Who inspires ${esc(P)}?`), ibGrid(items), 'sec-insp'), { ord: 5 });
        }
        if (p.ressources.length) {
          const items = p.ressources.map(r => {
            const ro = resOf(r.titre);
            const links = (r.lien ? [{ label: IB_LINK[r.type] || tr('Voir', 'View'), url: r.lien }] : []).concat(r.liens.map(l => ({ label: l.label || tr('Voir', 'View'), url: l.url })));
            return { kind: 'r', type: r.type, plain: esc(r.titre), href: links[0] ? links[0].url : '', hrefLabel: links[0] ? links[0].label : '', intHref: `${L('inspirations/')}#r-${ro.slug}`, img: r.image ? `<img class="rwl-thumb" src="${esc(L.a(r.image))}" alt="${tr('Couverture : ', 'Cover: ')}${esc(r.titre)}" width="128" height="170" loading="lazy">` : `<span class="rwl-ph" aria-hidden="true">${esc(initials(r.titre))}</span>`, top: `<span class="rtype">${TYPES[r.type]}</span>${SHOWREL[r.relation] ? `<span class="rel">${REL[r.relation].tag}</span>` : ''}`, title: `<a href="${L('inspirations/')}#r-${ro.slug}">${esc(r.titre)}</a>`, sub: esc(r.auteur), quote: r.raison ? `${OQ}${esc(r.raison)}${CQ}` : '', links };
          });
          add('inspirations', sec('Read · Watch · Listen', tr(`Les contenus cités par ${esc(P)}`, `The content ${esc(P)} mentions`), ibGrid(items)), { ord: 6 });
        }
        // Hot take (structuré : Oui / Non)
        const hotTake = () => (S.hottake || []).filter(r => has(r.question) && (has(r.oui) || has(r.non))).forEach(r => {
          add('vision', `<section class="hot" id="${bid(r.question)}"><div class="hot-q"><p class="eyebrow pinkd">Vision · ${tr('#SansFiltre', '#NoFilter')}</p><h2 class="sec-h">${ttl([r], tr(`Le hot take ${dP}`, `${poss(P)} hot take`))}</h2><h3 class="hot-question">${esc(r.question)}</h3></div><div class="hot-a">` +
            (has(r.oui) && r.oui !== '—' ? `<div class="yes"><b>${tr('Oui', 'Yes')}</b>${r.ouiContexte ? `<span class="mono small">${esc(r.ouiContexte)}</span>` : ''}<p>${esc(r.oui)}</p></div>` : '') +
            (has(r.non) ? `<div><b>${tr('Non', 'No')}</b>${r.nonContexte ? `<span class="mono small">${esc(r.nonContexte)}</span>` : ''}<p>${esc(r.non)}</p></div>` : '') + '</div></section>');
        });
        // Sections libres
        const KNOWN = ['parcours', 'declic', 'mindset', 'conseil'];
        const VARIANT = k => /sans filtre|hot take|personne n.ose/.test(k) ? 'hot' : /mythe/.test(k) ? 'myth' : /waouh|aie/.test(k) ? 'duel' : /kpi/.test(k) ? 'kpi' : /reussite|surprise|defi|echec|erreur/.test(k) ? 'figs' : '';
        Object.keys(S).filter(k => KNOWN.indexOf(k) < 0 && !(p.outils.length && /^sa stack$/.test(k) && !((LB[(S[k][0] || {}).section] || {}).garder))).forEach(k => {
          const items = S[k].filter(r => has(r.reponse) && !r._fused && !(/cro sans quoi/i.test(r.question || '') && k === 'libre antenne'));
          if (k === 'hottake') { hotTake(); return; }
          if (!items.length) return;
          // « Ses inspirations » : quand la réponse ne fait que répéter les cartes (personnes, contenus) et que data/mise-en-page.js le demande (masquer: true), seule sa phrase propre reste en citation
          // Sans extrait, le bloc est simplement masqué (les cartes suffisent)
          if (/^ses inspirations$/.test(k) && (p.mentors.length || p.ressources.length) && ((LB[items[0].section] || {}).masquer)) { if ((LB[items[0].section] || {}).extrait) add('inspirations', pullOf(items[0].section), { ord: 10 }); return; }
          const ch = chapOf(k), od = k === 'et demain' ? 8 : 0, put = (html, o) => { add(ch, html, Object.assign({ ord: od }, o || {})); const pq = pullOf(lbl0); if (pq) add(ch, pq, { ord: od }); };
          const lbl0 = items[0].section || tr('Et aussi', 'And also'), T0 = ttl(items, lbl0), r0 = items[0], txt = lines(r0.reponse).join(' ');
          const plain = () => items.map(r => q(r, T0) + lines(r.reponse).concat(r._extra || []).map(l => `<p>${rich(lbl0, l)}</p>`).join('')).join('');
          const v = VARIANT(k);
          // Tuiles « qui cassent la monotonie », choisies d'après le type de réponse (aucun texte ajouté : tout vient de l'interview)
          if (v === 'hot') { put(sec('🔥 ' + esc(lbl0), T0, q(r0, T0) + `<p class="v-big">${rich(lbl0, txt)}</p>`, 'v-hot', r0.question)); return; }
          if (v === 'myth') { const m = /^(.+?[.!?](?:\s?»)?)\s+(.+)$/.exec(txt); if (m) { put(sec(esc(lbl0), T0, `<p class="v-myth-k">${tr('Idée reçue', 'Myth')}</p><p class="v-myth-x">${rich(lbl0, m[1])}</p><p class="v-myth-k ok">${tr('En réalité', 'Actually')}</p><p>${rich(lbl0, m[2])}</p>`, 'v-myth', r0.question)); return; } }
          if (v === 'duel') { const iw = txt.search(/«?\s*waouh/i), ia = txt.search(/«?\s*a[iï]e\b/i); if (iw >= 0 && ia > iw) { const cut = x => x.replace(/[,;]?\s*(mais|et)?\s*$/i, '').trim(), intro = txt.slice(0, iw).trim(); put(sec(esc(lbl0), T0, q(r0, T0) + (intro ? `<p class="v-duel-i">${esc(intro)}</p>` : '') + `<div class="v-duel"><div class="w"><b>${tr('Waouh', 'Wow')}</b><p>${esc(cut(txt.slice(iw, ia).replace(/^«?\s*waouh\s*»?\s*/i, '')))}</p></div><div class="a"><b>${tr('Aïe', 'Ouch')}</b><p>${esc(cut(txt.slice(ia).replace(/^«?\s*a[iï]e\s*»?\s*/i, '')))}</p></div></div>`, 'v-duelc', r0.question)); return; } }
          if (v === 'kpi' && lines(r0.reponse).length >= 2) { const tag = l => /pr[ée]f[ée]r/i.test(l) ? tr('Le préféré', 'Favourite') : /n[ée]glig/i.test(l) ? tr('Le plus négligé', 'Most overlooked') : /mal utilis/i.test(l) ? tr('Le plus mal utilisé', 'Most misused') : ''; put(sec(esc(lbl0), T0, q(r0, T0) + `<div class="v-kpi"><img class="v-kpi-m" src="${L.a('images/mascottes/m-loupe.webp')}" alt="" width="120" height="104" loading="lazy" decoding="async">${lines(r0.reponse).map((l, i) => `<div class="k${i}">${tag(l) ? `<span class="v-kpi-t">${tag(l)}</span>` : ''}<p>${esc(l)}</p></div>`).join('')}</div>`, 'v-kpic', r0.question)); return; }
          if (v === 'figs') { const figs = []; txt.replace(/([+−–-]\s?\d+(?:[.,]\d+)?\s?%)([^.,;:!?]*)/g, (m0, num, rest) => { const lab = rest.split(/\s(?:et|mais|alors)\s/)[0].trim().split(/\s+/).slice(0, 5).join(' '); if (figs.length < 3 && !figs.some(f => f[0] === num)) figs.push([num.replace('-', '−'), lab]); return m0; }); if (figs.length >= 2) { put(sec(esc(lbl0), T0, `<div class="v-figs">${figs.map(f => `<div><b>${esc(f[0])}</b>${f[1] ? `<span>${esc(f[1])}</span>` : ''}</div>`).join('')}</div>` + plain(), 'v-figc', r0.question)); return; } }
          put(sec(esc(lbl0), T0, plain(), '', r0.question), { tile: true, force: !!(LB[lbl0] || {}).tuile });
        });
        let xxlDone = !xxlHtml, cn = 0;
        const tocData = [];
        CH.forEach(c => {
          const bl = blocks[c[0]].slice().sort((a, b) => a.ord - b.ord || a.seq - b.seq);
          if (!bl.length) return;
          if (!xxlDone && ['expertise', 'inspirations', 'vision', 'conseils'].indexOf(c[0]) >= 0) { const lp = h.lastIndexOf('<figure class="pull"'); if (lp >= 0 && h.indexOf('</figure>', lp) + 9 === h.length) h = h.slice(0, lp); h += xxlHtml; xxlDone = true; }
          cn++;
          h += `<p class="chap" id="ch-${c[0]}"><span class="chap-n">${pad(cn)}</span><span class="chap-t">${esc(c[1])}</span></p>`;
          const items = [];
          bl.forEach(b => { const mid = /^<section[^>]*\sid="([^"]+)"/.exec(b.html); if (!mid) return; const lab = /<(?:p|h3) class="(?:q-sub|hot-question)">(.*?)<\/(?:p|h3)>/.exec(b.html) || /<h2 class="(?:sec-h|mind-h)"[^>]*>(.*?)(?:<span class="vh">|<\/h2>)/.exec(b.html); items.push([mid[1], lab ? lab[1].replace(/<[^>]+>/g, '') : '']); });
          tocData.push({ id: c[0], n: pad(cn), t: c[1], items });
          let streak = 0; // pas plus de deux tuiles blanches d'affilée : la troisième est « à plat » (sans carte)
          bl.forEach(b => { if (b.tile && b.force) { h += b.html.replace('%%F%%', ''); streak = 1; } else if (b.tile) { if (streak >= 2) { h += b.html.replace('%%F%%', ' flat'); streak = 0; } else { h += b.html.replace('%%F%%', ''); streak++; } } else { h += b.html.replace('%%F%%', ''); streak = 0; } });
        });
        if (!xxlDone) h += xxlHtml;
        // Sommaire « Aller à… » (menu repliable collé sous l'en-tête + fil de progression de lecture)
        const tocHtml = tocData.length >= 3 ? `<nav class="toc" data-toc data-start="${esc(tr('Début du portrait', 'Start of the portrait'))}" aria-label="${tr('Sommaire du portrait', 'Portrait contents')}"><div class="toc-bar"><details class="toc-d"><summary class="toc-btn"><span aria-hidden="true">☰</span> ${tr('Aller à…', 'Jump to…')}</summary><div class="toc-panel"><p class="toc-h">${tr('Aller à une question', 'Jump to a question')}</p>${tocData.map(c => `<div class="toc-c"><h2><a href="#ch-${c.id}"><s>${c.n}</s>${esc(c.t)}</a></h2>${c.items.length ? `<ul>${c.items.map(it => `<li><a href="#${it[0]}">${it[1]}</a></li>`).join('')}</ul>` : ''}</div>`).join('')}</div></details><span class="toc-cur">${tr('Vous lisez :', 'Reading:')} <b><span class="toc-n"></span> <span class="toc-t">${esc(tr('Début du portrait', 'Start of the portrait'))}</span></b></span><span class="toc-arr js-only"><button type="button" class="toc-prev" aria-label="${tr('Chapitre précédent', 'Previous chapter')}">←</button><button type="button" class="toc-next" aria-label="${tr('Chapitre suivant', 'Next chapter')}">→</button></span></div><div class="toc-prog" aria-hidden="true"><i></i></div></nav>` : '';
        h = h.replace('%%TOC%%', tocHtml);
        if (p.sujets.length) h += `<section class="radar" aria-labelledby="radar-h"><div class="radar-t"><h2 class="eyebrow" id="radar-h">${tr(`Sur le radar ${esc(dP)}`, `On ${esc(poss(P))} radar`)}</h2><ul>${p.sujets.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div><img class="radar-croc" src="${L.a('images/mascottes/m-radar.webp')}" alt="" width="480" height="310" loading="lazy" decoding="async" aria-hidden="true"></section>`;
        if (p.motFin) {
          side += `<section class="motfin" aria-labelledby="mf-h"><img class="mf-croc" src="${L.a('images/mascottes/m-thumb-r.webp')}" alt="" width="360" height="338" loading="lazy" decoding="async"><h2 class="vh" id="mf-h">${tr(`Le mot de la fin ${esc(dP)}`, `${esc(poss(P))} final word`)}</h2><p class="s">${tr('Le CRO sans', 'CRO without')}</p><p class="w" style="--n:${[...String(p.motFin)].length};--L:${Math.max(...String(p.motFin).split(/\s+/).map(w => [...w].length))}"><span>${esc(p.motFin)}</span></p><p class="s">${tr("ce n'est pas du CRO.", "isn't CRO.")}</p>` +
            `<a class="link-arrow" href="${L('mur-de-mots/')}">${tr('Voir le mur des mots →', 'See the word wall →')}</a></section>`;
        }
        side += tbSide;
        if (p.lienLinkedin) side += `<section class="li-cta" aria-labelledby="li-h"><div><p class="eyebrow">${tr('Talents &amp; recruteurs', 'Talents &amp; recruiters')}</p><h2 class="h2" id="li-h">${tr(`Envie d'échanger avec ${esc(P)} ?`, `Want to talk with ${esc(P)}?`)}</h2><p>${tr(`Une question, une opportunité ?`, `A question or an opportunity?`)}</p></div>${liBtn(p, P, 'fin')}</section>`;
        if (sim.length) side += `<section class="card related-mini" aria-labelledby="rel-h"><h2 id="rel-h">${tr("D'autres portraits", 'More portraits')}</h2><ul>${sim.map(x => `<li><a class="who" href="${L(x.path)}">${portrait(x, L, { cls: 'sm' })}<span><b>${esc(x.nom)}</b><small>${esc(PC(x))}</small></span></a></li>`).join('')}</ul><a class="more" href="${L('talents/')}">${tr('Tous les talents →', 'All the talents →')}</a></section>`;
        h += '</article>' + (side ? `<aside class="tside" aria-label="${tr('En marge du portrait', 'Alongside the portrait')}">${side}</aside>` : '') + '</div>';
        h += offersBlock(L, JOBS.filter(j => j.metier === p.metier).slice(0, 3), tr('Jobs : offres en ', 'Jobs: offers in ') + esc((METIERS.find(m => m.key === p.metier) || {}).nom || ''), 'pj-h');
        if (multi) h += `<nav class="pn" aria-label="${tr('Profil précédent et suivant', 'Previous and next profile')}"><a href="${L(prev.path)}" rel="prev">${miniAv(prev, L, 'pn-av')}<span class="pn-t"><span>${tr('← Précédent', '← Previous')}</span><span>${esc(prev.nom)}</span></span></a><a class="r" href="${L(next.path)}" rel="next"><span class="pn-t"><span>${tr('Suivant →', 'Next →')}</span><span>${esc(next.nom)}</span></span>${miniAv(next, L, 'pn-av')}</a></nav>`;
        return h + '</div>';
      }
    });
  });

  // Espaces insécables : ponctuation double, guillemets, pourcentages et milliers
  const typo = t => esc(t).replace(/ ([:;!?»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0');
  // Carte entièrement cliquable (lien du titre étendu en CSS) ; les pastilles visage mènent aux portraits
  const methodeCard = (m, L) => `<div class="m-card">${m.by.length ? faces(m.by, L, 'Cité par') : ''}<span class="job-badge">${esc(m.typeNom)}</span><h3><a href="${L(m.path)}">${esc(m.nom)}</a></h3><p>${typo(m.resume)}</p></div>`;
  /* ---------- INSPIRATIONS (People to Follow · Toolbox · Read Watch Listen) + pages outil ---------- */
  // Ordre alphabétique du nom affiché sur la page Ressources ; ailleurs, les plus cités restent en premier
  const az = (l, k) => l.slice().sort((a, b) => a[k].localeCompare(b[k], 'fr', { sensitivity: 'base', ignorePunctuation: true }));
  const MENTORS_AZ = az(MENTORS, 'nom'), RESS_AZ = az(RESS, 'titre'), TOOLS_AZ = az(TOOLS, 'name');
  page({
    path: 'inspirations/', nav: 'inspirations', priority: '0.8', crumbs: [[tr('Ressources', 'Resources'), 'inspirations/']],
    title: T60(tr('Ressources CRO : experts, outils, lectures', 'CRO resources: experts, tools, reads')),
    desc: tr('Découvrez les experts, outils, livres, podcasts et newsletters cités par les professionnels du CRO et du e-commerce interviewés sur ', 'Discover the experts, tools, books, podcasts and newsletters cited by the CRO and e-commerce professionals interviewed on ') + BRAND + '.',
    ld: [{ '@type': 'CollectionPage', name: tr('Inspirations de la Next Gen', 'Next Gen Inspirations'), url: U('inspirations/'), inLanguage: INLANG, isPartOf: { '@id': abs('#website') },
      hasPart: [
        MENTORS.length && { '@type': 'ItemList', name: 'People to Follow', numberOfItems: MENTORS.length, itemListElement: MENTORS_AZ.map((m, k) => ({ '@type': 'ListItem', position: k + 1, url: U('inspirations/') + '#p-' + m.slug, item: { '@type': 'Person', name: m.nom, jobTitle: m.expertise || undefined, sameAs: m.lien ? [m.lien] : undefined } })) },
        TOOLS.length && { '@type': 'ItemList', name: 'Toolbox', numberOfItems: TOOLS.length, itemListElement: TOOLS_AZ.map((t, k) => ({ '@type': 'ListItem', position: k + 1, url: t.page ? U(t.path) : abs('inspirations/') + '#t-' + t.slug, item: { '@type': 'SoftwareApplication', name: t.name, applicationCategory: t.cat || undefined } })) },
        RESS.length && { '@type': 'ItemList', name: 'Read · Watch · Listen', numberOfItems: RESS.length, itemListElement: RESS_AZ.map((r, k) => ({ '@type': 'ListItem', position: k + 1, url: U('inspirations/') + '#r-' + r.slug, item: { '@type': SCHEMA[r.type], name: r.titre, author: r.auteur ? { '@type': 'Person', name: r.auteur } : undefined, sameAs: r.lien || undefined } })) },
        METHODES.length && { '@type': 'DefinedTermSet', '@id': U('inspirations/') + '#methodes', name: METH_NOM, url: U('inspirations/') + '#methodes', hasDefinedTerm: METHODES.map(m => ({ '@type': 'DefinedTerm', '@id': U(m.path) + '#notion', name: m.nom, url: U(m.path) })) }
      ].filter(Boolean) }],
    main: L => {
      const secs = [MENTORS.length && ['people', tr('Les personnes', 'People'), MENTORS.length], RESS.length && ['rwl', tr('Les contenus', 'Content'), RESS.length], TOOLS.length && ['toolbox', tr('Les outils', 'Tools'), TOOLS.length], METHODES.length && ['methodes', esc(METH_NOM), METHODES.length]].filter(Boolean);
      const kinds = [].concat(MENTORS.length ? [tr('personnes à suivre', 'people to follow')] : [], TOOLS.length ? [tr('outils', 'tools')] : [], Object.keys(TYPES).filter(t => RESS.some(r => r.type === t)).map(t => TYPES_FR[t]));
      let h = `<section class="page-head insp-head"><p class="eyebrow">${tr("Ressources · le carnet d'inspirations de la Promo", "Resources · the class's inspiration notebook")}</p><h1>${tr('Leurs inspirations, <span class="hl">à portée de main.</span>', 'Their inspirations, <span class="hl">within reach.</span>')}</h1>` +
        `<p class="lead">${tr("Les personnes qu'ils suivent, les outils et les méthodes qu'ils utilisent, et les contenus qui nourrissent leur pratique.", 'The people they follow, the tools they use and the content that feeds their practice.')}</p>` +
        '</section>' + (secs.length > 1 ? `<nav class="insp-idx" aria-label="${tr('Sections de la page', 'Page sections')}">${secs.map(s => `<a href="#${s[0]}">${s[1]}<em>${s[2]}</em></a>`).join('')}</nav>` : '');
      let k = 0;
      if (MENTORS.length) {
        k++;
        h += `<section class="ip" id="people" aria-labelledby="people-h"><div class="ip-head"><p class="eyebrow">People to Follow</p><h2 id="people-h">${tr('Les personnes <span class="hl2">qui les inspirent.</span>', 'The people <span class="hl2">who inspire them.</span>')}</h2><p class="note">${tr('Les personnes citées comme références ou inspirations par les talents NextGen, avec leurs mots.', 'The people NextGen talents cite as references or inspirations, in their own words.')}</p></div><div class="ip-grid">` +
          MENTORS_AZ.map(m => `<article class="ip-i${m.by.length > 1 ? ' multi' : ''}" id="p-${m.slug}"><div class="ip-ph">${portrait({ nom: m.nom, photo: m.photo, photos: [] }, L, { cls: 'ip-portrait' })}` +
            `<a class="ip-li" href="${esc(utm(m.lien || liSearch(m.nom)))}" target="_blank" rel="noopener" aria-label="LinkedIn ${esc(de(m.nom))}" title="LinkedIn" data-umami-event="linkedin-mentor" data-umami-event-mentor="${esc(m.nom)}">${LI_ICON}</a></div><div class="ip-txt"><div class="ip-id"><h3>${esc(m.nom)}</h3>` +
            (m.expertise ? `<p class="insp-x">${esc(m.expertise)}</p>` : '') + (m.organisation ? co(m.organisation, 28, 'ip-co') : '') + '</div>' +
            m.by.filter(x => x.citation).map(x => `<p class="ip-q">${OQ}${esc(x.citation)}${CQ}</p>`).join('') + `</div></article>`).join('') + '</div></section>';
      }
      if (RESS.length) {
        k++;
        const rTypes = Object.keys(TYPES).filter(t => RESS.some(r => r.type === t));
        h += `<section class="rwl" id="rwl" aria-labelledby="rwl-h"><div class="ip-head"><p class="eyebrow">Read · Watch · Listen</p><h2 id="rwl-h">${tr('Les contenus <span class="hl2">qui nourrissent leur pratique.</span>', 'The content <span class="hl2">that feeds their practice.</span>')}</h2><p class="note">${tr('Les livres, podcasts, newsletters et contenus cités par les talents NextGen.', 'The books, podcasts, newsletters and content cited by NextGen talents.')}</p></div>${rTypes.length > 1 ? `<div class="filters js-only rwl-filters" role="group" aria-label="${tr('Filtrer par type de contenu', 'Filter by content type')}"><button type="button" class="filter on" data-rf="" aria-pressed="true">${tr('Tous', 'All')} <small>${RESS.length}</small></button>${rTypes.map(t => `<button type="button" class="filter" data-rf="${t}" aria-pressed="false">${TYPES[t]} <small>${RESS.filter(r => r.type === t).length}</small></button>`).join('')}</div>` : ''}<div class="rwl-grid">` +
          RESS_AZ.map((r, i) => `<article class="rwl-i" data-rtype="${r.type}" id="r-${r.slug}"><div class="cover c${i % 4} t-${r.type}${r.image ? ' has-img' : ''}">${r.image ? `<img src="${esc(L.a(r.image))}" alt="${tr('Couverture : ', 'Cover: ')}${esc(r.titre)}${r.auteur ? ' (' + esc(r.auteur) + ')' : ''}" width="400" height="520" loading="lazy">` : `<span class="cv-type" aria-hidden="true">${TYPES[r.type]}</span><span class="cv-t" aria-hidden="true">${esc(r.titre)}</span>${r.auteur ? `<span class="cv-a" aria-hidden="true">${esc(r.auteur)}</span>` : ''}`}</div>` +
            `<span class="rtype">${TYPES[r.type]}</span><h3>${r.lien ? `<a href="${esc(utm(r.lien))}" target="_blank" rel="noopener">${esc(r.titre)}\u00a0↗</a>` : esc(r.titre)}</h3>${r.auteur ? `<p class="insp-x">${esc(r.auteur)}</p>` : ''}` +
            faces(r.by, L) + '</article>').join('') + '</div><script>(function(){var b=[].slice.call(document.querySelectorAll("[data-rf]")),c=[].slice.call(document.querySelectorAll(".rwl-i[data-rtype]"));b.forEach(function(x){x.addEventListener("click",function(){var t=x.getAttribute("data-rf");c.forEach(function(e){e.hidden=!!t&&e.getAttribute("data-rtype")!==t});b.forEach(function(y){var on=y===x;y.classList.toggle("on",on);y.setAttribute("aria-pressed",on)})})})})();</script></section>';
      }
      if (TOOLS.length) {
        k++;
        h += `<section class="itb" id="toolbox" aria-labelledby="toolbox-h"><div class="ip-head"><p class="eyebrow">Toolbox</p><h2 id="toolbox-h">${tr('Les outils <span class="hl">qu\'ils utilisent.</span>', 'The tools <span class="hl">they use.</span>')}</h2><p class="note">${tr("Les outils utilisés et cités par les professionnels CRO et e-commerce interviewés sur NextGen, et l'usage qu'ils en décrivent.", 'The tools used and cited by the CRO and e-commerce professionals interviewed on NextGen, and how they describe using them.')}</p></div><ol class="itb-list">` +
          TOOLS_AZ.map(t => `<li id="t-${t.slug}">${faces(t.by, L, tr('Utilisé par', 'Used by'))}<div class="itb-name">${logo(t.name, 64)}<div><h3>${t.page ? `<a href="${L(t.path)}">${esc(t.name)}</a>` : esc(t.name)}</h3>${t.cat ? `<span class="tb-cat">${esc(t.cat)}</span>` : ''}</div></div>` +
            (t.by.some(x => x.usage) ? `<ul class="itb-uses">${t.by.filter(x => x.usage).map(x => `<li><p>${esc(x.usage)}</p></li>`).join('')}</ul>` : '') + '</li>').join('') + '</ol></section>';
      }
      if (METHODES.length) {
        h += `<section class="itb" id="methodes" aria-labelledby="methodes-h"><div class="ip-head"><p class="eyebrow">${esc(METH_NOM)}</p><h2 id="methodes-h">Les méthodes <span class="hl2">sur lesquelles ils s'appuient.</span></h2><p class="note">Les frameworks, méthodes et principes cités par les talents NextGen, expliqués simplement : définition, utilité en CRO et exemple.</p></div><ul class="m-list">` +
          METHODES.map(m => `<li>${methodeCard(m, L)}</li>`).join('') + '</ul></section>';
      }
      return h;
    }
  });
  TOOLS.filter(t => t.page).forEach(t => {
    page({
      path: t.path, nav: 'inspirations', priority: '0.5', lastmod: t.by.map(b => b.p.maj || b.p.date).sort().pop() || LAST, crumbs: [[tr('Ressources', 'Resources'), 'inspirations/'], [t.name, t.path]],
      title: T60(ENG ? `${t.name}: how CRO talents use it` : `${t.name} : comment les talents CRO l'utilisent`),
      desc: clamp(synth(t) + (ENG ? ' See how ' + t.by.slice(0, 3).map(b => b.p.nom).join(', ') + ' use it day to day.' : ' Découvrez comment ' + t.by.slice(0, 3).map(b => b.p.nom).join(', ') + ' l\'utilisent au quotidien.')),
      ld: [{ '@type': 'CollectionPage', name: t.name, url: U(t.path), inLanguage: INLANG, isPartOf: { '@id': abs('#website') }, about: { '@type': 'SoftwareApplication', name: t.name, applicationCategory: t.cat || undefined },
        mentions: t.by.map(b => ({ '@type': 'Person', name: b.p.nom, url: U(b.p.path) })) }],
      main: L => `<section class="page-head"><div class="row">${logo(t.name, 56)}${t.cat ? `<p class="eyebrow">${esc(t.cat)}</p>` : ''}</div><h1>${esc(t.name)}</h1><p class="lead">${esc(synth(t))}</p></section>` +
        `<section><h2 class="eyebrow rule">${tr('Comment ils utilisent', 'How they use')} ${esc(t.name)}</h2><div class="uses">${t.by.map(b => `<div class="use">${portrait(b.p, L, { cls: 'sm' })}<div><h3><a href="${L(b.p.path)}">${esc(b.p.nom)}</a></h3><p class="pc-role">${esc(b.p.poste)}</p>${b.p.entreprise ? co(b.p.entreprise, 24) : ''}${b.usage ? `<blockquote><p>${OQ}${esc(b.usage)}${CQ}</p></blockquote>` : ''}<a class="link-arrow" href="${L(b.p.path)}#tb-h">${tr('Voir la toolbox de ' + esc(b.p.prenom), 'See ' + esc(poss(b.p.prenom)) + ' toolbox')} →</a></div></div>`).join('')}</div></section>` +
        offersBlock(L, JOBS.filter(j => j.outils.some(o => norm(o) === norm(t.name))).slice(0, 3), tr('Jobs : offres qui citent ', 'Jobs: offers that mention ') + esc(t.name), 'pj-h')
    });
  });

  /* ---------- FICHES MÉTHODES (/ressources/methodes/[slug]/) ---------- */
  METHODES.forEach(m => {
    const id = U(m.path);
    page({
      path: m.path, nav: 'inspirations', priority: '0.7', ogType: 'article', lastmod: m.maj, crumbs: [['Ressources', 'inspirations/'], [m.nom, m.path]],
      title: T60(m.titreSeo || m.titre || m.nom), desc: clamp(m.definition),
      ld: [{ '@type': 'WebPage', '@id': id, url: id, name: m.titre || m.nom, description: clamp(m.definition), inLanguage: INLANG, isPartOf: { '@id': abs('#website') }, dateModified: m.maj, author: ROBIN, publisher: { '@id': ORG['@id'] }, mainEntity: { '@id': id + '#notion' },
          mentions: m.by.map(b => ({ '@type': 'Person', '@id': abs(b.p.path) + '#personne', name: b.p.nom, url: U(b.p.path) })) },
        { '@type': 'DefinedTerm', '@id': id + '#notion', name: m.nom, description: m.definition, url: id, inDefinedTermSet: { '@type': 'DefinedTermSet', '@id': U('inspirations/') + '#methodes', name: METH_NOM, url: U('inspirations/') + '#methodes' } }, ORG],
      main: L => {
        const paras = a => a.map(t => `<p>${typo(t)}</p>`).join('');
        const bloc = (label, titre, body) => `<section class="sec"><div class="sec-l"><p class="eyebrow pinkd">${label}</p><h2 class="sec-h">${titre}</h2></div><div class="sec-b">${body}</div></section>`;
        const autres = METHODES.filter(x => x !== m);
        return `<section class="page-head"><p class="eyebrow">${esc(METH_NOM)} · ${esc(m.typeNom)}</p><h1>${esc(m.titre || m.nom)}</h1><p class="lead">${typo(m.resume)}</p></section>` +
          '<article class="m-fiche">' +
          bloc('Définition', `${esc(m.nom)}\u00a0: de quoi s'agit-il\u00a0?`, `<p class="big">${typo(m.definition)}</p>${m.formule ? `<p class="m-formule">${typo(m.formule)}</p>` : ''}${m.origine ? `<p>${typo(m.origine)}</p>` : ''}`) +
          (m.points.length ? `<section class="method"><h2 class="sec-h">${esc(m.pointsTitre)}</h2><ul class="steps m-points" style="--c:${m.points.length % 4 ? 3 : 4}">${m.points.map(x => `<li><h3>${esc(x.titre)}</h3><p>${typo(x.texte)}</p></li>`).join('')}</ul></section>` : '') +
          (m.utilite.length ? bloc('Utilité', 'À quoi ça sert en CRO et en UX\u00a0?', paras(m.utilite)) : '') +
          (m.exemple ? bloc('Exemple', typo(m.exemple.titre), (has(m.exemple.intro) ? paras([m.exemple.intro]) : '') + `<ul class="steps m-points m-cas" style="--c:${list(m.exemple.cas).length}">${list(m.exemple.cas).map(x => `<li><h3>${typo(x.titre)}</h3><p>${typo(x.texte)}</p>${x.score ? `<p class="m-score">${typo(x.score)}</p>` : ''}</li>`).join('')}</ul>` + (m.exemple.suite ? `<div class="m-suite"><h3>${typo(m.exemple.suite.titre)}</h3><p>${typo(m.exemple.suite.texte)}</p></div>` : '') + '<p class="note">Cas fictif rédigé par NextGen pour illustrer la méthode.</p>') : '') +
          '</article>' +
          (m.by.length ? `<section><h2 class="eyebrow rule">Les talents qui en parlent</h2><div class="uses">${m.by.map(b => `<div class="use">${portrait(b.p, L, { cls: 'sm' })}<div><h3><a href="${L(b.p.path)}">${esc(b.p.nom)}</a></h3><p class="pc-role">${esc(PC(b.p))}</p>${b.extraits.length ? `<blockquote>${b.extraits.map(e => `<p>${OQ}${typo(e)}${CQ}</p>`).join('')}</blockquote>` : ''}<a class="link-arrow" href="${L(b.p.path)}">Lire le portrait ${esc(de(b.p.prenom))} →</a></div></div>`).join('')}</div></section>` : '') +
          (autres.length ? `<section><h2 class="eyebrow rule">Les autres méthodes</h2><ul class="m-list">${autres.map(x => `<li>${methodeCard(x, L)}</li>`).join('')}</ul><p class="m-all"><a class="link-arrow" href="${L('inspirations/')}#methodes">Toutes les ressources →</a></p></section>` : '');
      }
    });
  });

  /* ---------- MUR DE MOTS ---------- */
  const groups = ALL.filter(p => p.motsCles.length);
  page({
    path: 'mur-de-mots/', nav: 'communaute', crumbs: (COMMU ? [[tr('Communauté', 'Community'), 'communaute/']] : []).concat([[tr('Mur des mots', 'Word wall'), 'mur-de-mots/']]),
    title: T60(tr('Le mur des mots : le CRO sans […]', 'The word wall: CRO without […]')),
    desc: clamp(tr('Le mot sans lequel le CRO n\'existe pas, selon ', 'The word CRO cannot exist without, according to ') + groups.length + tr(' talents : ', ' talents: ') + groups.slice(0, 6).map(p => p.motFin + ' (' + p.nom + ')').join(', ') + '…'),
    main: L => {
      const palette = ['#FFF7FA', '#FF8DB8', 'transparent'], sizes = [1, 0.5, 0.8, 0.4, 0.95, 0.6, 0.7, 0.45];
      return `<section class="page-head"><p class="eyebrow">${tr('#MotClé', '#KeyWord')} · ${plural(groups.length, 'talent', 'talents')}</p><h1>${tr('Le CRO sans […], <span class="hl">ce n\'est pas du CRO.</span>', 'CRO without […] <span class="hl">isn\'t CRO.</span>')}</h1></section>` +
        `<div class="wall">${groups.map((p, k) => {
          const r = sizes[k % sizes.length], c = palette[k % 3];
          return `<a class="wgroup" href="${L(p.path)}"><span class="words">${p.motsCles.map((w, j) => { const rr = j ? r * 0.55 : r; return `<span class="word" style="font-size:min(clamp(${Math.round(32 + 40 * rr)}px,${(4 + 8 * rr).toFixed(1)}vw,${Math.round(64 + 100 * rr)}px),calc((100vw - 110px) / ${([...String(w)].length * 0.72).toFixed(2)}));font-weight:${rr > 0.7 ? 800 : (k % 2 ? 500 : 700)};color:${c};-webkit-text-stroke:${c === 'transparent' ? '1.5px #FFF7FA' : '0'}">${esc(w)}</span>`; }).join('')}</span><span class="by">${esc(p.nom)}</span></a>`;
        }).join('')}</div><p class="mono small" style="margin-top:14px">${tr('Regroupés par talent · cliquez pour découvrir la personne.', 'Grouped by talent · click to meet the person.')}</p>`;
    }
  });

  /* ---------- COMMUNAUTÉ (masquée si SITE.communaute = false) ---------- */
  if (COMMU) page({
    path: 'communaute/', nav: 'communaute', crumbs: [[tr('Communauté', 'Community'), 'communaute/']],
    title: tr('Communauté WhatsApp CRO & e-commerce — ', 'CRO & e-commerce WhatsApp community — ') + BRAND,
    desc: ENG ? 'Join the ' + BRAND + ' community: peer discussions, jobs and internships, CRO news and tools. And suggest the next talent to interview.' : 'Rejoignez la communauté ' + BRAND + ' : échanges entre pairs, jobs et stages, veille et outils CRO. Et proposez le prochain talent à interviewer.',
    main: L => {
      const WA = 'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg';
      return `<section class="wa"><div class="wa-txt"><p class="wa-tag">${tr('Communauté WhatsApp', 'WhatsApp community')}</p><h1>${ENG ? `Join the <span>${esc(NAME)}</span> community` : `Rejoins la communauté <span>${esc(NAME)}</span>`}</h1><p>${tr('Le groupe où les Talents et les passionnés de CRO se retrouvent pour avancer ensemble.', 'The group where the Talents and CRO enthusiasts meet to grow together.')}</p>` +
        (ENG ? `<ul class="wa-perks"><li><strong>Discussions</strong><span>Tests, methods and lessons learned, shared between peers.</span></li><li><strong>Jobs &amp; internships</strong><span>Openings shared by the community.</span></li><li><strong>News &amp; tools</strong><span>Tips, articles and what's new right now.</span></li></ul>` : `<ul class="wa-perks"><li><strong>Échanges</strong><span>Tests, méthodes, retours d'expérience entre pairs.</span></li><li><strong>Jobs &amp; stages</strong><span>Offres partagées par la communauté.</span></li><li><strong>Veille &amp; outils</strong><span>Les bons plans, articles et nouveautés du moment.</span></li></ul>`) +
        (has(SITE.whatsapp) ? `<a class="wa-btn" href="${esc(SITE.whatsapp)}" target="_blank" rel="noopener" data-umami-event="whatsapp"><img src="${WA}" alt="" width="34" height="34">${tr('Rejoindre le groupe WhatsApp →', 'Join the WhatsApp group →')}</a>` : '') + '</div>' +
        `<div class="wa-art" aria-hidden="true"><span class="wa-bubble">${tr("Miam, on t'attend !", "Yum, we're waiting for you!")}</span><div class="wa-frame"><div class="box"><img src="${L.a('images/mascotte.png')}" alt="" width="349" height="246"></div><img src="${WA}" alt="" width="120" height="120"></div></div></section>` +
        `<section class="sec"><div class="sec-l"><p class="eyebrow pinkd">${tr('Proposer un talent', 'Suggest a talent')}</p><h2 class="sec-h">${tr('Qui sera la prochaine Next Gen ?', 'Who will be the next Next Gen?')}</h2></div><div class="sec-b"><p>${ENG ? `Mention them in a comment on LinkedIn so ${esc(first(AUTHOR.nom))} can reach out. The next Next Gen may already be in your network.` : `Mentionnez-la en commentaire sur LinkedIn pour que ${esc(first(AUTHOR.nom))} aille à sa rencontre. La prochaine Next Gen est peut-être déjà dans votre réseau.`}</p>${PROPOSER ? `<p><a class="btn" href="${esc(PROPOSER)}" target="_blank" rel="noopener" data-umami-event="proposer-talent">${tr('Proposer un talent →', 'Suggest a talent →')}</a></p>` : ''}</div></section>` +
        `<section class="sec"><div class="sec-l"><p class="eyebrow pinkd">${tr('Le mur des mots', 'The word wall')}</p><h2 class="sec-h">${tr("Le CRO sans […], ce n'est pas du CRO.", "CRO without […] isn't CRO.")}</h2></div><div class="sec-b"><p>${tr('Chaque interview se termine par un mot. Réunis, ils dessinent ce que la nouvelle génération met au cœur du métier : ', 'Every interview ends with one word. Together, they sketch what the new generation puts at the heart of the job: ')}${groups.slice(0, 6).map(p => `<a href="${L(p.path)}">${esc(p.motFin.toLowerCase())}</a>`).join(', ')}…</p><p><a class="link-arrow" href="${L('mur-de-mots/')}">${tr('Voir le mur des mots →', 'See the word wall →')}</a></p></div></section>`;
    }
  });

  /* ---------- JOBS : cartes, lieux et sélections partagés par la page Jobs et les pages par ville ou métier ---------- */
  const DEPTS = Object.fromEntries("01 Ain|02 Aisne|03 Allier|04 Alpes-de-Haute-Provence|05 Hautes-Alpes|06 Alpes-Maritimes|07 Ardèche|08 Ardennes|09 Ariège|10 Aube|11 Aude|12 Aveyron|13 Bouches-du-Rhône|14 Calvados|15 Cantal|16 Charente|17 Charente-Maritime|18 Cher|19 Corrèze|20 Corse|21 Côte-d'Or|22 Côtes-d'Armor|23 Creuse|24 Dordogne|25 Doubs|26 Drôme|27 Eure|28 Eure-et-Loir|29 Finistère|30 Gard|31 Haute-Garonne|32 Gers|33 Gironde|34 Hérault|35 Ille-et-Vilaine|36 Indre|37 Indre-et-Loire|38 Isère|39 Jura|40 Landes|41 Loir-et-Cher|42 Loire|43 Haute-Loire|44 Loire-Atlantique|45 Loiret|46 Lot|47 Lot-et-Garonne|48 Lozère|49 Maine-et-Loire|50 Manche|51 Marne|52 Haute-Marne|53 Mayenne|54 Meurthe-et-Moselle|55 Meuse|56 Morbihan|57 Moselle|58 Nièvre|59 Nord|60 Oise|61 Orne|62 Pas-de-Calais|63 Puy-de-Dôme|64 Pyrénées-Atlantiques|65 Hautes-Pyrénées|66 Pyrénées-Orientales|67 Bas-Rhin|68 Haut-Rhin|69 Rhône|70 Haute-Saône|71 Saône-et-Loire|72 Sarthe|73 Savoie|74 Haute-Savoie|75 Paris|76 Seine-Maritime|77 Seine-et-Marne|78 Yvelines|79 Deux-Sèvres|80 Somme|81 Tarn|82 Tarn-et-Garonne|83 Var|84 Vaucluse|85 Vendée|86 Vienne|87 Haute-Vienne|88 Vosges|89 Yonne|90 Territoire de Belfort|91 Essonne|92 Hauts-de-Seine|93 Seine-Saint-Denis|94 Val-de-Marne|95 Val-d'Oise".split('|').map(x => [x.slice(0, 2), x.slice(3)]));
  const IDF = /^(75|77|78|91|92|93|94|95)$/;
  const deptOf = j => (/\((\d{2,3})\)\s*$/.exec(j.ville) || [])[1] || '';
  const isAbroad = j => { const m = /\(([^)]+)\)\s*$/.exec(j.ville); return !!(m && PAYS[norm(m[1])]) || norm(j.ville) === 'monaco'; };
  // Codes de lieu d'une offre pour le filtre : « idf 75 », « region 59 », « etranger », ou rien si l'annonce ne dit que « France »
  const lieux = j => { const d = deptOf(j); return isAbroad(j) ? 'etranger' : d ? (IDF.test(d) ? 'idf ' : 'region ') + d : ''; };
  JOBS.forEach(j => { const d = deptOf(j); if (d && !DEPTS[d]) throw new Error(`Offre « ${j.titre} » : département ${d} inconnu.`); });
  const salChiffre = j => /€/.test(j.salaire);
  // Télétravail, seulement si l'annonce le dit
  const teletravail = j => {
    const c = list((j.fiche || {}).conditions).find(x => /^télétravail/i.test(x));
    if (!c || /non (précisé|indiqué)/i.test(c)) return '';
    if (/occasionnel/i.test(c)) return tr('Télétravail occasionnel', 'Occasional remote work');
    const n = /(?:\d à )?(\d) jours? par semaine/i.exec(c);
    return n ? tr(`Télétravail jusqu'à ${n[1]} j/semaine`, `Remote up to ${n[1]} d/week`) : tr('Télétravail possible', 'Remote work possible');
  };
  const jobTitre = j => j.titre.replace(/\s*\((janvier 2027|alternance, janvier 2027|1er semestre 2027|stage curriculaire)\)/i, '');
  const poLogo = j => { const d = j.domaine || LOGOS[norm(canon(j.entreprise))]; return `<span class="po-lg" aria-hidden="true"><span class="job-ini">${esc(initials(j.entreprise))}</span>${d || LOCAL_LOGO(j.entreprise) ? `<img src="${LOCAL_LOGO(j.entreprise) || 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(d) + '&amp;sz=256'}" alt="" width="64" height="64" loading="lazy" onerror="this.remove()">` : ''}</span>`; };
  // Plus récentes d'abord ; à date égale, les métiers sont répartis pour que le CRO et l'analytics ne finissent pas en bas de liste
  const JOBS_TRIES = (() => {
    const total = {}, rang = {}, pos = new Map();
    JOBS.forEach(j => { const k = j.vuLe + j.metier; total[k] = (total[k] || 0) + 1; });
    JOBS.forEach(j => { const k = j.vuLe + j.metier; rang[k] = (rang[k] || 0) + 1; pos.set(j, (rang[k] - .5) / total[k]); });
    return JOBS.slice().sort((a, b) => b.vuLe.localeCompare(a.vuLe) || pos.get(a) - pos.get(b));
  })();
  const jobCard = (j, L, position) => {
    const f = j.fiche || {}, tt = teletravail(j), metier = METIERS.find(m => m.key === j.metier);
    const q = norm([j.titre, j.entreprise, j.ville, DEPTS[deptOf(j)] || '', metier ? metier.nom : '', CONTRATS[j.contrat] || '', j.outils.join(' ')].join(' '));
    const fait = (cls, txt) => txt ? `<li class="${cls}">${esc(txt)}</li>` : '';
    return `<li class="jc" data-po-item data-niveau="${j.niveau}" data-contrat="${j.contrat}" data-metier="${j.metier}" data-lieu="${lieux(j)}" data-salaire="${salChiffre(j) ? 1 : ''}" data-teletravail="${tt ? 1 : ''}" data-q="${esc(q)}">${poLogo(j)}` +
      `<div class="jc-m"><h3><a href="${L(j.path)}" data-umami-event="job-page" data-umami-event-entreprise="${esc(j.entreprise)}" data-umami-event-metier="${j.metier}" data-umami-event-position="${position}">${esc(jobTitre(j))}</a></h3>` +
      `<p class="jc-co"><b>${esc(j.entreprise)}</b>${j.ville ? ' · ' + esc(j.ville) : ''}</p>` +
      `<ul class="jc-f"><li class="job-badge c-${j.contrat}">${esc(CONTRATS[j.contrat] || j.contrat)}</li>${fait('', NIVEAUX[j.niveau])}${fait('jc-sal', j.salaire)}${fait('', tt)}${fait('', f.debut ? tr('Début : ', 'Start: ') + f.debut : '')}</ul>` +
      (j.pourquoi ? `<p class="jc-why"><b>${tr('Notre avis', 'Our take')}</b> ${esc(j.pourquoi)}</p>` : '') + '</div>' +
      (j.vuLe ? `<p class="jc-d">${tr('Repérée le ', 'Spotted on ')}<time datetime="${j.vuLe}">${esc(fmtDate(j.vuLe))}</time></p>` : '') + '</li>';
  };
  // Pages par ville ou par métier : créées seulement à partir de 5 offres ouvertes, pour ne jamais publier une page vide
  const SELECTIONS = [
    { slug: 'stage-e-commerce-paris', nom: tr('Stage e-commerce à Paris', 'E-commerce internships in Paris'), h1: tr('Stage e-commerce <span class="hl">à Paris</span>', 'E-commerce internships <span class="hl">in Paris</span>'), ou: tr('à Paris et en Île-de-France', 'in Paris and Île-de-France'), ok: j => j.contrat === 'stage' && j.metier === 'ecommerce' && /^idf/.test(lieux(j)) },
    { slug: 'alternance-e-commerce', nom: tr('Alternance e-commerce', 'E-commerce work-study'), h1: tr('Alternance <span class="hl">e-commerce</span>', 'E-commerce <span class="hl">work-study</span>'), ou: '', ok: j => j.contrat === 'alternance' && j.metier === 'ecommerce' },
    { slug: 'cdi-e-commerce', nom: tr('CDI e-commerce', 'Permanent e-commerce jobs'), h1: tr('CDI <span class="hl">e-commerce</span>', 'Permanent <span class="hl">e-commerce jobs</span>'), ou: '', ok: j => j.contrat === 'cdi' && j.metier === 'ecommerce' },
    { slug: 'jobs-cro', nom: tr('Jobs CRO', 'CRO jobs'), h1: tr('Jobs <span class="hl">CRO</span>', '<span class="hl">CRO</span> jobs'), ou: '', ok: j => j.metier === 'cro' },
    { slug: 'jobs-web-analytics', nom: tr('Jobs web analytics', 'Web analytics jobs'), h1: tr('Jobs <span class="hl">web analytics</span>', '<span class="hl">Web analytics</span> jobs'), ou: '', ok: j => j.metier === 'analytics' },
    { slug: 'jobs-e-commerce-lille', nom: tr('Jobs e-commerce et data à Lille', 'E-commerce and data jobs in Lille'), h1: tr('Jobs e-commerce et data <span class="hl">à Lille</span>', 'E-commerce and data jobs <span class="hl">in Lille</span>'), ou: tr('à Lille et dans le Nord', 'in Lille and the Nord area'), ok: j => deptOf(j) === '59' }
  ].map(s => Object.assign(s, { path: 'jobs/' + s.slug + '/', jobs: JOBS_TRIES.filter(s.ok) })).filter(s => s.jobs.length >= 5);
  SELECTIONS.forEach(s => { if (JOBS_TOUTES.some(j => j.slug === s.slug)) warn(`Page « ${s.nom} » : même adresse qu'une offre.`); });
  const selLinks = (L, sauf) => { const l = SELECTIONS.filter(s => s !== sauf); return l.length ? `<nav class="jsel" aria-label="${tr('Sélections par métier et par ville', 'Selections by field and city')}"><p class="eyebrow">${tr('Par métier et par ville', 'By field and city')}</p><ul>${l.map(s => `<li><a class="filter" href="${L(s.path)}">${esc(s.nom)} <small>${s.jobs.length}</small></a></li>`).join('')}</ul></nav>` : ''; };

  /* ---------- JOBS (/jobs/) : parcours des talents + offres en 3 niveaux, Premier job, Prochain cap et Expert & lead ---------- */
  if (JOBS_RAW) page({
    path: 'jobs/', nav: 'jobs', priority: '0.8', lastmod: JOBS_MAJ || LAST, script: true, crumbs: [['Jobs', 'jobs/']],
    title: T60(tr('Jobs CRO & e-commerce, du stage au poste de lead', 'CRO & e-commerce jobs, from internship to lead'), tr('Jobs CRO, du stage au poste de lead', 'CRO jobs, from internship to lead')),
    desc: clamp(ENG ? `How the Next Gen got started, plus ${plural(JOBS.length, 'offer', 'offers')} in CRO, web analytics, UX and e-commerce, from internship to lead, each with our take.` : `D'où sont partis les talents de la Next Gen, et ${plural(JOBS.length, 'offre', 'offres')} en CRO, web analytics, UX et e-commerce, du stage au poste de lead, avec notre avis sur chacune.`),
    ld: [{ '@type': 'CollectionPage', name: tr('Jobs CRO & e-commerce : premier job, prochain cap, expert & lead', 'CRO & e-commerce jobs: first job, next step, expert & lead'), url: U('jobs/'), inLanguage: INLANG, isPartOf: { '@id': abs('#website') }, dateModified: JOBS_MAJ || undefined },
      { '@type': 'ItemList', name: tr('Offres sélectionnées', 'Selected offers'), numberOfItems: JOBS.length, itemListElement: JOBS_TRIES.map((j, k) => ({ '@type': 'ListItem', position: k + 1, url: U(j.path), name: j.titre + ' — ' + j.entreprise })) }],
    main: L => {
      let h = `<section class="page-head"><p class="eyebrow">Jobs</p>` +
        `<h1>${tr('Ton prochain job <span class="hl">commence ici.</span>', 'Your next job <span class="hl">starts here.</span>')}</h1>` +
        `<p class="lead wide">${tr("Du premier stage au poste de lead : des offres CRO, analytics, UX et e-commerce pour chaque étape, avec notre avis sur chacune. Et le chemin qu'ont pris les talents de la Next Gen.", 'From a first internship to a lead role: CRO, analytics, UX and e-commerce offers for every step, each with our take. And the path the Next Gen talents took.')}</p></section>`;
      const steps = ALL.map(p => ({ p, f: firstStep(p) })).filter(x => x.f);
      // Leur premier pas : cartes qui défilent (photo + prénom, 1er pas ⟶ aujourd'hui). Étapes anonymes exclues ; employeur masqué jamais affiché.
      const trips = steps.filter(x => !x.f.anonyme);
      if (trips.length) {
        const card = ({ p, f }) => `<li><a class="fp-c" href="${L(p.path)}">${portrait(p, L, { cls: 'fc', sizes: '48px' })}<span class="fp-txt"><strong>${esc(p.prenom)}</strong>` +
          `<span class="fp-r"><span class="fp-b fp-${f.k}">${esc(f.contrat)}</span>${esc(f.entreprise)}<span class="fp-arr" aria-label="${tr("puis aujourd'hui", 'then today')}">⟶</span>` +
          `<span class="fp-now">${esc(p.poste)}${p.entreprise && !p.entrepriseMasquee ? ` · <b>${esc(p.entreprise)}</b>` : ''}</span></span></span></a></li>`;
        const run = trips.map(card).join('');
        h += `<section class="fp" aria-labelledby="fp-h"><div class="fp-head"><h2 class="eyebrow" id="fp-h">${tr("D'où ils sont partis, où ils en sont", 'Where they started, where they are now')}</h2><a href="${L('talents/')}">${tr('Voir leurs parcours →', 'See their paths →')}</a></div>` +
          `<div class="fp-mq"><div class="fp-t"><ul>${run}</ul><ul aria-hidden="true" inert>${run}</ul></div></div></section>`;
      }
      /* Offres : cartes pleine largeur, recherche et filtres. Tout est dans le HTML ; app.js filtre et affiche par paquets. */
      const nb = f => JOBS.filter(f).length;
      const opt = (v, txt, n) => `<option value="${v}">${esc(txt)}${n == null ? '' : ` (${n})`}</option>`;
      const sel = (key, label, tous, opts) => `<label class="jf-s"><span class="sr">${esc(label)}</span><select data-pf="${key}">${opt('', tous)}${opts}</select></label>`;
      const parDept = zone => { const n = {}; JOBS.forEach(j => { const [z, d] = lieux(j).split(' '); if (z === zone && d) n[d] = (n[d] || 0) + 1; }); return Object.keys(n).sort((a, b) => n[b] - n[a] || DEPTS[a].localeCompare(DEPTS[b], 'fr')).map(d => opt(d, DEPTS[d], n[d])).join(''); };
      const lieuOpts = (nb(j => /^idf/.test(lieux(j))) ? `<optgroup label="${tr('Île-de-France', 'Île-de-France')}">${opt('idf', tr('Toute l\'Île-de-France', 'All Île-de-France'), nb(j => /^idf/.test(lieux(j))))}${parDept('idf')}</optgroup>` : '') +
        (nb(j => /^region/.test(lieux(j))) ? `<optgroup label="${tr('En région', 'Outside Paris')}">${opt('region', tr('Toutes les régions', 'All regions'), nb(j => /^region/.test(lieux(j))))}${parDept('region')}</optgroup>` : '') +
        (nb(isAbroad) ? opt('etranger', tr("À l'étranger", 'Abroad'), nb(isAbroad)) : '');
      const nivs = Object.keys(NIVEAUX).filter(n => nb(j => j.niveau === n));
      h += `<section class="jobs po" aria-labelledby="jobs-h" data-po><div class="row-between"><h2 class="h2" id="jobs-h">${tr('Les offres du moment', 'Current offers')}</h2><p class="mono small" id="po-count" aria-live="polite" data-one="${tr('offre', 'offer')}" data-many="${tr('offres', 'offers')}">${plural(JOBS.length, tr('offre', 'offer'), tr('offres', 'offers'))}</p></div>` +
        `<p class="note">${tr("Repérées par NextGen sur les sites d'emploi. Chaque offre a sa page, avec notre avis ; la candidature se fait sur l'annonce d'origine.", 'Spotted by NextGen on job boards. Each offer has its own page with our take; you apply on the original listing.')}</p>`;
      if (!JOBS.length) h += `<p class="empty">${tr('Pas d\'offre sélectionnée pour le moment : la prochaine sélection arrive bientôt.', 'No offers selected right now: the next selection is coming soon.')}</p>`;
      else h += `<form class="jf js-only" role="search" aria-label="${tr('Filtrer les offres', 'Filter the offers')}">` +
        (nivs.length > 1 ? `<div class="po-tabs" role="group" aria-label="${tr('Niveau', 'Level')}">` + ['', ...nivs].map(n => `<button type="button" class="filter${n ? '' : ' on'}" data-niv="${n}" aria-pressed="${n ? 'false' : 'true'}">${n ? esc(NIVEAUX[n]) : tr('Toutes', 'All')} <span>${n ? nb(j => j.niveau === n) : JOBS.length}</span></button>`).join('') + '</div>' : '') +
        `<div class="jf-r"><label class="jf-q"><span class="sr">${tr('Rechercher une offre', 'Search offers')}</span><input type="search" data-pq placeholder="${tr('Métier, entreprise, ville, outil…', 'Job, company, city, tool…')}" autocomplete="off" enterkeyhint="search"></label>` +
        sel('contrat', tr('Contrat', 'Contract'), tr('Tous les contrats', 'All contracts'), Object.keys(CONTRATS).filter(c => nb(j => j.contrat === c)).map(c => opt(c, CONTRATS[c], nb(j => j.contrat === c))).join('')) +
        sel('metier', tr('Métier', 'Field'), tr('Tous les métiers', 'All fields'), METIERS.filter(m => nb(j => j.metier === m.key)).map(m => opt(m.key, m.nom, nb(j => j.metier === m.key))).join('')) +
        sel('lieu', tr('Lieu', 'Location'), tr('Partout', 'Anywhere'), lieuOpts) + '</div>' +
        `<div class="jf-c"><label><input type="checkbox" data-pc="salaire"> ${tr('Salaire affiché', 'Salary shown')} <small>${nb(salChiffre)}</small></label><label><input type="checkbox" data-pc="teletravail"> ${tr('Télétravail', 'Remote work')} <small>${nb(j => teletravail(j))}</small></label><button type="button" class="jf-x" id="po-reset" hidden>${tr('Tout effacer', 'Clear all')}</button></div></form>` +
        `<ul class="jc-l">${JOBS_TRIES.map(j => jobCard(j, L, 'page-jobs')).join('')}</ul>` +
        `<p class="empty hidden" id="po-empty">${tr('Aucune offre pour cette recherche. Essayez un autre mot ou retirez un filtre.', 'No offer matches. Try another word or remove a filter.')}</p>` +
        `<p class="jc-more js-only"><button type="button" class="btn ghost" id="po-more" hidden data-txt="${tr('Voir plus d\'offres', 'Show more offers')}"></button></p>` + selLinks(L);
      h += '</section>';
      if (EMAIL) h += `<section class="sec"><div class="sec-l"><p class="eyebrow pinkd">${tr('Experts & recruteurs', 'Experts & recruiters').replace('&', '&amp;')}</p><h2 class="sec-h">${tr('Vous cherchez des talents en CRO ou e-commerce ?', 'Looking for talents in CRO or e-commerce?')}</h2></div><div class="sec-b"><p>${tr("Vous montez une équipe ou vous voulez échanger avec la nouvelle génération du métier ? Découvrez leurs parcours, leurs méthodes et leurs outils dans leurs portraits.", 'Building a team, or want to talk with the new generation of the field? Discover their paths, methods and tools in their portraits.')}</p><p><a class="btn" href="${L('talents/')}" data-umami-event="jobs-voir-talents">${tr('Rencontrer les talents →', 'Meet the talents →')}</a></p><p>${tr("Un poste ouvert ? Envoyez votre offre : si elle correspond à l'esprit de la sélection, elle rejoint la page. Une offre déjà pourvue ? Dites-le aussi, on la retire.", 'Got an opening? Send us your offer: if it fits the spirit of the selection, it joins the page. Offer already filled? Let us know and we\'ll take it down.')}</p>` +
        `<p><a class="btn ghost" href="mailto:${esc(EMAIL)}?subject=${encodeURIComponent(tr('Offre pour NextGen', 'Offer for NextGen'))}" data-umami-event="job-submit">${tr('Proposer une offre →', 'Submit an offer →')}</a></p></div></section>`;
      return h;
    }
  });

  /* ---------- JOBS : pages par ville ou par métier (pas de JobPosting ici, il reste sur la page de chaque offre) ---------- */
  if (JOBS_RAW) SELECTIONS.forEach(s => {
    const n = s.jobs.length, avecSal = s.jobs.filter(salChiffre).length, avecTt = s.jobs.filter(j => teletravail(j)).length;
    const freq = {}; s.jobs.forEach(j => j.outils.forEach(o => { freq[o] = (freq[o] || 0) + 1; }));
    const outils = Object.keys(freq).filter(o => freq[o] > 1).sort((a, b) => freq[b] - freq[a]).slice(0, 5);
    const maj = s.jobs.reduce((m, j) => j.vuLe > m ? j.vuLe : m, '') || JOBS_MAJ || LAST;
    const phrase = tr(`${n} offres ouvertes${s.ou ? ' ' + s.ou : ''}, choisies une par une par NextGen, avec notre avis sur chacune.`, `${n} open offers${s.ou ? ' ' + s.ou : ''}, hand-picked by NextGen, each with our take.`);
    page({
      path: s.path, nav: 'jobs', priority: '0.7', lastmod: maj, crumbs: [['Jobs', 'jobs/'], [s.nom, s.path]],
      title: T60(tr(`${s.nom} : ${n} offres avec notre avis`, `${s.nom}: ${n} offers with our take`), tr(`${s.nom} : ${n} offres`, `${s.nom}: ${n} offers`), s.nom),
      desc: clamp(`${s.nom} : ${phrase}`),
      ld: [{ '@type': 'CollectionPage', name: s.nom, url: U(s.path), inLanguage: INLANG, isPartOf: { '@id': abs('#website') }, dateModified: maj },
        { '@type': 'ItemList', name: s.nom, numberOfItems: n, itemListElement: s.jobs.map((j, k) => ({ '@type': 'ListItem', position: k + 1, url: U(j.path), name: j.titre + ' — ' + j.entreprise })) }],
      main: L => `<section class="page-head"><p class="eyebrow">Jobs</p><h1>${s.h1}</h1><p class="lead wide">${esc(phrase)}</p></section>` +
        `<section class="jobs po"><ul class="jsel-f"><li><b>${n}</b> ${tr('offres ouvertes', 'open offers')}</li>` +
        (avecSal ? `<li><b>${avecSal}</b> ${tr(avecSal > 1 ? 'affichent leur salaire' : 'affiche son salaire', 'show pay')}</li>` : '') +
        (avecTt ? `<li><b>${avecTt}</b> ${tr(avecTt > 1 ? 'mentionnent du télétravail' : 'mentionne du télétravail', 'mention remote work')}</li>` : '') +
        (outils.length ? `<li>${tr('Outils les plus cités : ', 'Most named tools: ')}<b>${outils.map(esc).join(', ')}</b></li>` : '') + '</ul>' +
        `<ul class="jc-l">${s.jobs.map(j => jobCard(j, L, s.slug)).join('')}</ul>` +
        `<p class="jc-more"><a class="btn" href="${L('jobs/')}">${tr(`Voir les ${JOBS.length} offres →`, `See all ${JOBS.length} offers →`)}</a></p>${selLinks(L, s)}</section>`
    });
  });

  /* ---------- PREMIER JOB : une page par offre (texte rédigé par NextGen, jamais recopié) ---------- */
  if (JOBS_RAW) JOBS_TOUTES.forEach(j => {
    const metier = METIERS.find(m => m.key === j.metier), contrat = CONTRATS[j.contrat] || j.contrat;
    const ul = a => `<ul class="offer-list">${list(a).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const ficheHtml = f => `<h2 class="h3">${tr('Le poste', 'The role')}</h2>${f.equipe ? `<p>${esc(f.equipe)}</p>` : ''}${ul(f.missions)}` +
      (list(f.profil).length ? `<h2 class="h3">${tr('Le profil recherché', 'Who they are looking for')}</h2>${ul(f.profil)}` : '') +
      (list(f.conditions).length ? `<h2 class="h3">${tr('Les conditions', 'Terms')}</h2>${ul(f.conditions)}` : '') +
      `<p class="offer-note">${f.debut ? tr('Démarrage souhaité : ', 'Desired start date: ') + esc(f.debut) : tr('Date de démarrage non indiquée dans l\'annonce.', 'Start date not stated in the listing.')}</p>`;
    page({
      path: j.path, nav: 'jobs', priority: '0.7', horsSitemap: j.archivee, lastmod: j.vuLe || JOBS_MAJ || LAST, ogType: 'article',
      crumbs: [['Jobs', 'jobs/'], [j.titre, j.path]],
      title: (() => { const t0 = j.titre.replace(/\s*\([^)]*\)/g, '').trim(), t1 = t0.split(/\s+[–—]\s+/)[0]; return T60(`${j.titre} chez ${j.entreprise}`, `${t0} · ${j.entreprise}`, `${t1} · ${j.entreprise}`, t0, t1); })(),
      desc: clamp(`${contrat}${j.ville ? ' · ' + j.ville : ''}. ${j.pourquoi}`),
      ld: [{ '@type': 'WebPage', name: j.titre + ' — ' + j.entreprise, url: U(j.path), inLanguage: INLANG, isPartOf: { '@id': abs('#website') }, datePublished: j.vuLe || undefined, dateModified: j.vuLe || undefined,
        about: { '@type': 'Organization', name: j.entreprise }, author: { '@type': 'Person', name: AUTHOR.nom || BRAND, url: U('a-propos/') }, publisher: { '@id': ORG['@id'] } }].concat(jobLD(j)),
      main: L => {
        const d = j.domaine || LOGOS[norm(canon(j.entreprise))];
        const logoBox = `<span class="job-logo offer-logo" aria-hidden="true"><span class="job-ini">${esc(initials(j.entreprise))}</span>${d || LOCAL_LOGO(j.entreprise) ? `<img src="${LOCAL_LOGO(j.entreprise) || 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(d) + '&amp;sz=256'}" alt="" width="64" height="64" loading="lazy" onerror="this.remove()">` : ''}</span>`;
        const tool = n => { const t = toolOf(n); return t && t.page ? `<a class="chip" href="${L(t.path)}">${esc(n)}</a>` : `<span class="chip">${esc(n)}</span>`; };
        const proche = x => (x.metier === j.metier ? 4 : 0) + (x.contrat === j.contrat ? 2 : 0) + (lieux(j) && lieux(x).split(' ')[0] === lieux(j).split(' ')[0] ? 1 : 0);
        const others = JOBS_TRIES.filter(x => x.slug !== j.slug).sort((a, b) => proche(b) - proche(a)).slice(0, 3);
        const autres = !others.length ? '' : `<section class="offer-more" aria-labelledby="om-h"><h2 class="eyebrow rule" id="om-h">${j.archivee ? tr('Des offres proches, encore ouvertes', 'Similar offers, still open') : tr("D'autres offres", 'More offers')}</h2><ul class="offer-more-l">` +
          others.map(x => `<li><a href="${L(x.path)}"><span class="job-badge">${esc(CONTRATS[x.contrat] || x.contrat)}</span><strong>${esc(x.titre)}</strong><span>${esc(x.entreprise)}${x.ville ? ' · ' + esc(x.ville) : ''}</span></a></li>`).join('') + '</ul>' +
          `<p><a class="link-arrow" href="${L('jobs/')}">${tr('Toutes les offres →', 'All offers →')}</a></p></section>`;
        let h = `<section class="page-head"><p class="eyebrow">${esc(contrat)}${metier ? ' · ' + esc(metier.nom) : ''}</p>` +
          `<h1 class="offer-h1">${esc(j.titre)}</h1><p class="lead wide"><strong>${esc(j.entreprise)}</strong>${j.ville ? ' · ' + esc(j.ville) : ''}${j.pourquoi ? '. ' + esc(j.pourquoi) : ''}</p></section>`;
        if (j.archivee) h += `<p class="offer-closed" role="note"><strong>${tr('Offre fermée.', 'Closed offer.')}</strong> ${tr("Cette annonce a été pourvue ou n'est plus en ligne. Voici des offres proches, encore ouvertes.", 'This listing has been filled or is no longer online. Here are similar offers, still open.')}</p>` + autres;
        h += '<div class="offer-grid"><article class="offer-main">' +
          (j.fiche ? ficheHtml(j.fiche) : '') +
          (j.avis.length ? `<h2 class="h3">${tr('Notre regard', 'Our take')}</h2>` + j.avis.map(t => `<p>${esc(t)}</p>`).join('') : '') +
          (j.conseil ? `<h2 class="h3">${tr('Pour candidater', 'Applying')}</h2><p>${esc(j.conseil)}</p>` : '') +
          // Talent du même métier : bouton « Discuter avec » vers son LinkedIn (Robin, 2026-12-16), sinon vers sa fiche
          (() => { const t = ALL.find(p => p.metier === j.metier); return t ? `<h2 class="h3">${tr('Un talent NextGen du même métier', 'A NextGen talent in the same field')}</h2><ul class="offer-rel"><li class="fp-i fp-talk"><a class="fp-who" href="${L(t.path)}">${portrait(t, L, { cls: 'sm' })}<span class="fp-txt"><strong>${esc(t.nom)}</strong><span class="fp-k">${esc(PC(t))}</span></span></a>` +
            (t.lienLinkedin ? `<a class="btn sm li-btn" href="${esc(t.lienLinkedin)}" target="_blank" rel="noopener" data-umami-event="talent-linkedin" data-umami-event-position="page-offre">${LI_ICON}${tr('Discuter avec ', 'Chat with ')}${esc(t.prenom)} ↗</a>` : `<a class="btn sm ghost" href="${L(t.path)}">${tr('Découvrir son parcours →', 'Discover their path →')}</a>`) + '</li></ul>' : ''; })() +
          `</article>` +
          `<aside class="offer-aside" aria-label="${tr("L'essentiel", 'Key facts')}">${logoBox}<h2 class="eyebrow">${tr("L'essentiel", 'Key facts')}</h2><dl class="offer-facts">` +
          `<div><dt>${tr('Entreprise', 'Company')}</dt><dd>${esc(j.entreprise)}</dd></div><div><dt>${tr('Niveau', 'Level')}</dt><dd>${esc(NIVEAUX[j.niveau])}</dd></div><div><dt>${tr('Contrat', 'Contract')}</dt><dd>${esc(contrat)}</dd></div>` + (j.xp ? `<div><dt>${tr('Expérience demandée', 'Experience required')}</dt><dd>${esc(j.xp)}</dd></div>` : '') + (j.salaire ? `<div><dt>${SAL_LBL(j.contrat)}</dt><dd>${esc(j.salaire)}</dd></div>` : '') +
          (j.ville ? `<div><dt>${tr('Lieu', 'Location')}</dt><dd>${esc(j.ville)}</dd></div>` : '') + (metier ? `<div><dt>${tr('Métier', 'Field')}</dt><dd>${esc(metier.nom)}</dd></div>` : '') +
          (j.vuLe ? `<div><dt>${tr('Annonce repérée le', 'Listing spotted on')}</dt><dd><time datetime="${j.vuLe}">${esc(fmtDate(j.vuLe))}</time></dd></div>` : '') + '</dl>' +
          (j.outils.length ? `<p class="eyebrow">${tr('Outils cités', 'Tools named')}</p><p class="job-tools">${j.outils.map(tool).join('')}</p>` : '') +
          (j.archivee ? '' : `<a class="btn offer-go" href="${esc(utm(j.lien))}" target="_blank" rel="noopener nofollow" data-umami-event="job-click" data-umami-event-entreprise="${esc(j.entreprise)}" data-umami-event-metier="${j.metier}" data-umami-event-position="page-offre">${tr("Voir l'annonce d'origine", 'View the original listing')} ↗</a>`) +
          '</aside></div>';
        if (!j.archivee) h += autres;
        return h;
      }
    });
  });

  /* ---------- PROPOSER UN TALENT ---------- */
  if (EMAIL) page({
    path: 'proposer-un-talent/', nav: 'proposer', priority: '0.5', crumbs: [[tr('Proposer un talent', 'Suggest a talent'), 'proposer-un-talent/']],
    title: T60(tr('Proposer un talent CRO ou e-commerce', 'Suggest a CRO or e-commerce talent')),
    desc: tr('Vous connaissez un talent du CRO ou de l\'e-commerce ? Envoyez son profil LinkedIn pour qu\'elle soit interviewée sur ', 'Know a talent in CRO or e-commerce? Send their LinkedIn profile so they can be interviewed on ') + BRAND + '.',
    main: L => {
      const subj = tr('Proposition de talent NextGen', 'NextGen talent suggestion');
      return `<section class="page-head"><p class="eyebrow">${tr('Proposer un talent', 'Suggest a talent')}</p><h1>${tr('Qui sera la prochaine <span class="hl">Next Gen ?</span>', 'Who will be the next <span class="hl">Next Gen?</span>')}</h1>` +
        `<p class="lead">${ENG ? `Know a talent in CRO or e-commerce? Send their LinkedIn profile to ${esc(first(AUTHOR.nom))}, who will reach out to them.` : `Vous connaissez un talent du CRO ou de l'e-commerce ? Envoyez son profil LinkedIn à ${esc(first(AUTHOR.nom))}, qui ira à sa rencontre.`}</p></section>` +
        `<div class="sg-card">${suggestForm('page-proposer')}<p class="note">${tr('Ton email sert seulement à te recontacter si besoin. Une question ? Écris à', 'Your email is only used to get back to you. A question? Write to')} <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>.</p></div>` + SUGGEST_JS;
    }
  });

  /* ---------- À PROPOS ---------- */
  const A = SITE.apropos || {};
  page({
    path: 'a-propos/', nav: 'apropos', crumbs: [[tr('À propos', 'About'), 'a-propos/']], image: authorPhoto || '', imageAlt: authorPhoto ? tr('Portrait de ', 'Portrait of ') + AUTHOR.nom : '',
    title: T60(tr('À propos : pourquoi ce projet existe', 'About: why this project exists')),
    desc: clamp(tr('Pourquoi ' + BRAND + ' existe, pourquoi maintenant, le format des interviews et qui est derrière le projet : ', 'Why ' + BRAND + ' exists, why now, the interview format and who is behind the project: ') + (AUTHOR.nom || '') + (AUTHOR.entreprise ? ' (' + AUTHOR.entreprise + ')' : '') + '.'),
    ld: [Object.assign({}, ROBIN, { description: AUTHOR.bio || '', knowsAbout: list(AUTHOR.tags), address: AUTHOR.lieu ? { '@type': 'PostalAddress', addressLocality: String(AUTHOR.lieu).split(',')[0].trim(), addressCountry: 'FR' } : undefined }),
      { '@type': 'AboutPage', name: tr('À propos', 'About'), url: U('a-propos/'), inLanguage: INLANG, isPartOf: { '@id': abs('#website') }, mainEntity: { '@id': ROBIN['@id'] } }],
    main: L => {
      const au = AUTHOR; let k = 0;
      const eb = lbl => { k++; return `<p class="eyebrow"><span class="ab-n">${pad(k)}</span>${lbl}</p>`; };
      const sm = p => p.photo ? L.a(variants(p.photo).length ? variants(p.photo)[0][0] : p.photo) : '';
      const pq = list(A.pourquoi), mt = list(A.maintenant);
      // En-tête : titre, citation, signature de l'auteur avec sa photo
      let h = `<section class="page-head ab-head"><p class="eyebrow">${tr('À propos', 'About')}</p><h1>${tr('À propos ' + esc(de(BRAND)), 'About ' + esc(BRAND))}</h1>${A.citation ? `<blockquote class="ab-q"><p>${A.citation}</p>${A.citationAuteur ? `<footer>— ${esc(A.citationAuteur)}</footer>` : ''}</blockquote>` : ''}` +
        (has(au.nom) ? `<a class="ab-by" href="#auteur">${authorPhoto ? `<img src="${esc(L.a(authorPhoto))}" alt="" width="40" height="40">` : ''}<span>${tr('Une série imaginée par', 'A series by')} <b>${esc(au.nom)}</b></span></a>` : '') + `</section>`;
      // 01 · Manifeste : la 1re phrase en très grand, le reste en deux colonnes
      h += `<section class="ab-man" aria-labelledby="ab-pq">${eb(tr('Pourquoi NextGen existe', 'Why NextGen exists'))}` +
        (pq[0] ? `<h2 id="ab-pq" class="ab-big">${pq[0]}</h2>` : '') + (pq.length > 1 ? `<div class="ab-duo">${pq[1] ? `<div class="ab-duo-a"><p class="eyebrow">${tr('L\'ambition', 'The ambition')}</p><p>${pq[1]}</p></div>` : ''}` +
          (pq[2] ? `<div class="ab-duo-b"><p class="eyebrow">${tr('L\'origine', 'The origin')}</p><p>${pq[2]}</p>${list(A.pourquoiSujets).length ? `<ul class="ab-chips">${list(A.pourquoiSujets).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>` : '') + `</div>` : '') + `</section>`;
      // 02 · Pourquoi maintenant : texte + grande citation, croco radar posé sur la carte
      h += `<section class="ab-now" aria-labelledby="ab-mt"><div class="ab-now-t">${eb(tr('Pourquoi maintenant', 'Why now'))}<h2 id="ab-mt" class="ab-h">${mt[0] || ''}</h2>${mt.slice(1).map(t => `<p>${t}</p>`).join('')}</div>` +
        (A.maintenantCitation ? `<figure class="ab-cite"><blockquote><p>${esc(A.maintenantCitation)}</p></blockquote><figcaption>— ${esc(A.maintenantAuteur || '')}</figcaption><img class="ab-corn" src="${L.a('images/mascottes/m-corneille.webp')}" alt="" width="520" height="481" loading="lazy" decoding="async"></figure>` : '') + `</section>`;
      // 03 · Le format : 5 étapes numérotées
      h += `<section class="ab-fmt" aria-labelledby="ab-fm">${eb(tr('Le format', 'The format'))}<h2 id="ab-fm" class="ab-h">${tr('Chaque interview explore <span class="hl">cinq angles.</span>', 'Every interview explores <span class="hl">five angles.</span>')}</h2><p class="ab-sub">${tr('Simple et sans filtre.', 'Simple and unfiltered.')}</p>` +
        `<ol class="ab-steps">${list(A.format).map((f, i) => `<li><span class="ab-num" aria-hidden="true">${pad(i + 1)}</span><h3>${esc(f.titre)}</h3><p>${esc(f.texte)}</p></li>`).join('')}</ol></section>`;
      // 04 · Qui est Next Gen : visages des talents + 3 critères
      const faces = ALL.filter(p => p.photo);
      h += `<section class="ab-who" aria-labelledby="ab-qe"><div class="ab-who-t">${eb(tr('Les talents', 'The talents'))}<h2 id="ab-qe" class="ab-h">${tr('Qui est <span class="hl">Next Gen ?</span>', 'Who is <span class="hl">Next Gen?</span>')}</h2>` +
        (faces.length ? `<a class="ab-faces" href="${L('talents/')}" aria-label="${tr('Voir tous les talents', 'See all talents')}">${faces.map(p => `<img src="${esc(sm(p))}" alt="${esc(p.prenom)}" title="${esc(p.prenom)}" width="56" height="56" loading="lazy" decoding="async">`).join('')}<span>Meet the Next Gen →</span></a>` : `<p><a class="link-arrow" href="${L('talents/')}">Meet the Next Gen →</a></p>`) + `</div>` +
        `<ul class="ab-crit">${list(A.quiEst).map((t, i) => `<li><span aria-hidden="true">${pad(i + 1)}</span><p>${t}</p></li>`).join('')}</ul></section>`;
      // 05 · Qui est derrière le projet : grande photo, croco micro, parcours en frise
      if (has(au.nom)) {
        h += `<section class="ab-me" id="auteur" aria-labelledby="ab-au"><div class="ab-me-ph">` +
          (authorPhoto ? `<img class="ab-me-img" src="${esc(L.a(authorPhoto))}" alt="${tr('Portrait de', 'Portrait of')} ${esc(au.nom)}" width="700" height="700" loading="lazy" decoding="async">` : avatar(au.nom, '', 220, L)) +
          `<img class="ab-mic" src="${L.a('images/mascottes/m-micro.webp')}" alt="" width="480" height="376" loading="lazy" decoding="async"></div>` +
          `<div class="ab-me-in">${eb(tr('Qui est derrière le projet ?', "Who's behind the project?"))}<h2 id="ab-au" class="ab-name">${esc(au.nom)}</h2>` +
          (au.titre ? `<p class="ab-role">${esc(au.titre)}</p>` : '') + (au.bio ? `<p>${esc(au.bio)}</p>` : '') +
          ((au.lieu || list(au.tags).length) ? `<ul class="ab-tags">${au.lieu ? `<li class="loc">${esc(au.lieu)}</li>` : ''}${list(au.tags).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '') +
          (list(au.parcours).length ? `<ol class="ab-path">${list(au.parcours).map(x => `<li><strong>${esc(x.titre)}</strong>${x.detail ? `<span>${esc(x.detail)}</span>` : ''}</li>`).join('')}</ol>` : '') +
          (has(LINKS.linkedin) ? `<a class="btn-li" href="${esc(LINKS.linkedin)}" target="_blank" rel="noopener">${tr('Suivre ' + esc(first(au.nom)) + ' sur LinkedIn', 'Follow ' + esc(first(au.nom)) + ' on LinkedIn')} ↗</a>` : '') + '</div></section>';
      }
      h += joinBlock(L, tr('Proposer quelqu\'un', 'Suggest someone'));
      return h;
    }
  });

  /* ---------- INSIGHTS ---------- */
  if (INSIGHTS.length) {
    page({
      path: 'insights/', nav: 'insights', priority: '0.8', crumbs: [['Insights', 'insights/']], title: T60(tr('Insights CRO & e-commerce', 'CRO & e-commerce insights')),
      desc: clamp(tr('Ce que la nouvelle génération du CRO pense, utilise et apprend : ', 'What the new generation of CRO thinks, uses and learns: ') + INSIGHTS.slice(0, 3).map(x => x.titre).join(' · ')),
      main: L => `<section class="page-head"><p class="eyebrow pinkd">${plural(INSIGHTS.length, 'insight', 'insights')}</p><h1 class="h1">Insights</h1><p class="lead">${tr('Des enseignements transversaux, tirés des interviews.', 'Cross-cutting lessons drawn from the interviews.')}</p></section>` +
        `<ul class="ins-list">${INSIGHTS.map(x => `<li><a href="${L(x.path)}"><span class="mono small">${esc(fmtDate(x.date))}</span><h2>${esc(x.titre)}</h2>${x.chapo ? `<p>${esc(x.chapo)}</p>` : ''}</a></li>`).join('')}</ul>`
    });
    INSIGHTS.forEach(x => {
      const ppl = Array.from(new Set([].concat(...x.sections.map(s => s.people))));
      page({
        path: x.path, nav: 'insights', ogType: 'article', published: x.date, lastmod: x.date || LAST, crumbs: [['Insights', 'insights/'], [x.titre, x.path]], title: T60(x.titre), desc: clamp(x.chapo || x.titre),
        ld: [{ '@type': 'Article', headline: clamp(x.titre, 110), description: x.chapo, datePublished: x.date || undefined, author: ROBIN, publisher: { '@id': ORG['@id'] }, url: U(x.path), inLanguage: INLANG, mentions: ppl.map(p => ({ '@type': 'Person', name: p.nom, url: U(p.path) })) }, ORG],
        main: L => `<nav class="crumbs" aria-label="${tr("Fil d'Ariane", 'Breadcrumb')}"><a href="${L('insights/')}">← Insights</a></nav><article><header class="page-head"><p class="eyebrow pinkd">Insight${x.date ? ' · <time datetime="' + x.date + '">' + esc(fmtDate(x.date)) + '</time>' : ''}</p><h1 class="h1">${esc(x.titre)}</h1>${x.chapo ? `<p class="lead">${esc(x.chapo)}</p>` : ''}</header>` +
          x.sections.map((s, i) => `<section class="sec"><div class="sec-l"><p class="eyebrow pinkd">${pad(i + 1)}</p><h2 class="sec-h">${esc(s.titre)}</h2></div><div class="sec-b">${s.texte.map(t => `<p>${esc(t)}</p>`).join('')}${s.people.length ? `<p class="mono small">${tr('Avec', 'With')} ${s.people.map(p => `<a href="${L(p.path)}">${esc(p.nom)}</a>`).join(', ')}</p>` : ''}</div></section>`).join('') + '</article>' +
          (ppl.length ? `<section class="related"><h2 class="h2">${tr('Les Talents cités', 'Talents mentioned')}</h2><div class="pgrid three">${ppl.slice(0, 6).map(p => pcard(p, L, 'h3')).join('')}</div></section>` : '')
      });
    });
  }

  /* ---------- 404, redirections, sitemap, robots, llms ---------- */
  page({
    path: '404/', file: '404.html', absolute: true, noindex: true, title: T60(tr('Page introuvable', 'Page not found')), desc: tr('Cette page n\'existe pas.', 'This page does not exist.'),
    main: L => `<section class="page-head center">${mascot(L, 240)}<p class="eyebrow pinkd">${tr('Erreur 404', 'Error 404')}</p><h1 class="h1">${tr('Page introuvable', 'Page not found')}</h1><p class="lead">${tr("Le croco a dû la manger. Revenez à l'accueil ou partez à la rencontre des Talents.", 'The croc must have eaten it. Head back home or go meet the Talents.')}</p><div class="ctas"><a class="btn" href="${L('')}">${tr('Accueil', 'Home')}</a><a class="btn ghost" href="${L('talents/')}">Meet the Next Gen</a></div></section>`
  });
  const idx = LOCAL ? 'index.html' : '';
  if (!ENG) {
  FILES['interview.html'] = `<!DOCTYPE html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="robots" content="noindex">\n<title>Redirection… — ${esc(BRAND)}</title>\n<script>var id=new URLSearchParams(location.search).get("id");location.replace(id?"talents/"+encodeURIComponent(id)+"/${idx}":"talents/${idx}");</script>\n</head>\n<body>\n<p><a href="talents/${idx}">Voir tous les Talents</a></p>\n</body>\n</html>\n`;
  FILES['_redirects'] = [
    // Portrait retiré du site le 2026-12-10 (demande de Robin) : l'ancienne URL renvoie vers la liste des talents
    '/outils/ab-tasty /outils/wingify-ex-ab-tasty/ 301', '/outils/ab-tasty/ /outils/wingify-ex-ab-tasty/ 301', '/jobs/aurlom-alternance-assistant-ecommerce-lille /jobs/ 301', '/jobs/aurlom-alternance-assistant-ecommerce-lille/ /jobs/ 301', '/talents/lisa-kolodziejczak /talents/ 301', '/talents/lisa-kolodziejczak/ /talents/ 301', '/talents/lisa-kolodziejczak/* /talents/ 301',
    '/ressources /inspirations/ 301', '/ressources/ /inspirations/ 301', '/ressources/methodes /inspirations/#methodes 301', '/ressources/methodes/ /inspirations/#methodes 301',
    '/people /talents/ 301', '/people/ /talents/ 301', '/people/* /talents/:splat 301', '/interviews /talents/ 301', '/interviews/ /talents/ 301', '/interviews/* /talents/:splat 301', '/profils/ /talents/ 301', '/profils /talents/ 301', '/mentors/ /inspirations/ 301', '/mentors /inspirations/ 301', '/outils /inspirations/ 301', '/outils/ /inspirations/ 301', '/marques-outils/ /inspirations/ 301', '/marques-outils /inspirations/ 301', '/interviews.html /talents/ 301', '/profils.html /talents/ 301', '/mentors.html /inspirations/ 301', '/marques-outils.html /inspirations/ 301', '/mur-de-mots.html /mur-de-mots/ 301', '/a-propos.html /a-propos/ 301'].concat(COMMU ? [] : ['/communaute/ / 302', '/communaute / 302'],
    // Version anglaise retirée : chaque ancienne URL /en/ renvoie vers son équivalent français
    ['/en / 301', '/en/ / 301', '/en/talents /talents/ 301', '/en/talents/* /talents/:splat 301', '/en/inspirations /inspirations/ 301', '/en/inspirations/* /inspirations/ 301',
      '/en/tools/* /outils/:splat 301', '/premier-job /jobs/ 301', '/premier-job/* /jobs/:splat 301', '/en/first-job /jobs/ 301', '/en/first-job/* /jobs/:splat 301', '/en/about /a-propos/ 301', '/en/about/ /a-propos/ 301',
      '/en/word-wall /mur-de-mots/ 301', '/en/word-wall/ /mur-de-mots/ 301', '/en/suggest-a-talent /proposer-un-talent/ 301', '/en/suggest-a-talent/ /proposer-un-talent/ 301',
      '/en/community / 302', '/en/community/ / 302', '/en/llms.txt /llms.txt 301', '/en/* / 301']).join('\n') + '\n';
  FILES['sitemap.xml'] = sitemapXml(SITEMAP); // remplacé par le sitemap bilingue complet dans l'exécution Node
  const BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Googlebot', 'Bingbot', 'Applebot', 'Applebot-Extended', 'CCBot'];
  FILES['robots.txt'] = `# ${BRAND} — tous les robots sont les bienvenus, y compris ceux des IA.\n\nUser-agent: *\nAllow: /\n\n` + BOTS.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n') + `\nSitemap: ${abs('sitemap.xml')}\n`;
  }
  FILES[ENG ? 'en/llms.txt' : 'llms.txt'] = `# ${BRAND}\n\n> ${strip(SITE.description || '')} ${tr('Série créée par', 'Series created by')} ${AUTHOR.nom || ''}${AUTHOR.entreprise ? ' (' + AUTHOR.entreprise + ')' : ''}. ${ENG ? plural(N, 'profile', 'profiles') + ' published, in English (translated from the original French interviews).' : plural(N, 'profil publié', 'profils publiés') + ', en français.'}\n\n` +
    (BILINGUE ? (ENG ? `French original: ${abs('llms.txt')}\n\n` : `English version: ${abs('en/llms.txt')}\n\n`) : '') +
    tr('Chaque profil (« Talent ») documente une personne : rôle, entreprise, expertises, parcours, déclic CRO, mentors, toolbox (outil + usage réel), conseil, hot take et mot de la fin (« Le CRO sans … ce n\'est pas du CRO »). Les citations sont attribuées et les synthèses rédigées par NextGen sont signalées. Toutes les pages sont en HTML statique.\n\n', 'Each profile (“Talent”) documents one person: role, company, expertise, career path, how they got into CRO, mentors, toolbox (tool + actual use), advice, hot take and final word (“CRO without … isn\'t CRO”). Quotes are attributed and summaries written by NextGen are flagged. All pages are static HTML.\n\n') +
    '## Talents\n\n' + ALL.map(p => `- [${p.nom} — ${PC(p, ', ')}](${U(p.path)})${p.date ? ' (' + p.date + ')' : ''}${p.expertises.length ? ' · ' + p.expertises.join(', ') : ''}${p.citation ? tr(' : « ', ': “') + p.citation + CQ : ''}${p.exemple ? tr(' [profil d\'exemple]', ' [sample profile]') : ''}`).join('\n') + '\n\n' +
    tr('## Pages principales\n\n', '## Main pages\n\n') + [[tr('Accueil', 'Home'), ''], [tr('Meet the Next Gen (tous les Talents)', 'Meet the Next Gen (all Talents)'), 'talents/'], [tr('Inspirations : experts, outils et ressources cités', 'Inspirations: experts, tools and resources cited'), 'inspirations/'], [tr('Mur des mots', 'Word wall'), 'mur-de-mots/'], [tr('À propos', 'About'), 'a-propos/']].concat(JOBS_RAW ? [[tr('Jobs : parcours des talents et offres sélectionnées, du premier job au poste de lead', 'Jobs: how the talents started and hand-picked offers, from first job to lead'), 'jobs/']] : [], COMMU ? [[tr('Communauté', 'Community'), 'communaute/']] : [], EMAIL ? [[tr('Proposer un talent', 'Suggest a talent'), 'proposer-un-talent/']] : []).concat(INSIGHTS.length ? [['Insights', 'insights/']] : []).map(x => `- [${x[0]}](${U(x[1])})`).join('\n') + '\n\n' +
    (TOOLS.length ? tr('## Outils les plus cités\n\n', '## Most cited tools\n\n') + TOOLS.slice(0, 10).map(t => `- ${t.page ? `[${t.name}](${U(t.path)})` : t.name}${tr(' : ', ': ')}${synth(t)}`).join('\n') + '\n' : '') +
    (METHODES.length ? '\n## ' + METH_NOM + '\n\n' + METHODES.map(m => `- [${m.nom}](${U(m.path)}) : ${m.definition}${m.by.length ? ' Cité par ' + m.by.map(b => b.p.nom).join(', ') + '.' : ''}`).join('\n') + '\n' : '') +
    (MENTORS.length ? tr('\n## People to Follow (cités par les talents)\n\n', '\n## People to Follow (cited by the talents)\n\n') + MENTORS.map(m => `- ${m.nom}${m.expertise ? ' (' + m.expertise + ')' : ''}${tr(' : ', ': ')}${m.by.map(x => REL[x.relation].by.toLowerCase() + ' ' + x.p.nom).join(', ')}`).join('\n') + '\n' : '') +
    (RESS.length ? '\n## Read · Watch · Listen\n\n' + RESS.map(r => `- ${r.titre} [${TYPES[r.type]}]${r.auteur ? ', ' + r.auteur : ''}${tr(' : ', ': ')}${r.by.map(x => REL[x.relation].by.toLowerCase() + ' ' + x.p.nom).join(', ')}`).join('\n') + '\n' : '') +
    (JOBS.length ? tr('\n## Jobs : premier job, prochain cap, expert & lead (stage, alternance, CDI), avec notre avis sur chacune\n\n', '\n## Jobs: first job, next step, expert & lead (internship, work-study, permanent), each with our take\n\n') + JOBS.map(j => `- [${j.titre} — ${j.entreprise}](${U(j.path)}) (${CONTRATS[j.contrat] || j.contrat}${j.ville ? ', ' + j.ville : ''})${j.pourquoi ? ' : ' + j.pourquoi : ''}`).join('\n') + '\n' : '') +
    (INSIGHTS.length ? '\n## Insights\n\n' + INSIGHTS.map(x => `- [${x.titre}](${U(x.path)})`).join('\n') + '\n' : '');

  return { files: FILES, sitemap: SITEMAP, warnings, count: { mentors: MENTORS.length, ressources: RESS.length, people: N, outils: TOOLS.length, methodes: METHODES.length, pagesOutils: TOOLS.filter(t => t.page).length, insights: INSIGHTS.length } };
}

if (typeof module !== 'undefined') module.exports = { buildSite, sitemapXml, deepMerge };

/* ---------- exécution Node ---------- */
if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  const fs = require('fs'), path = require('path'), vm = require('vm');
  const ROOT = __dirname, OUT = path.join(ROOT, 'dist');
  const args = process.argv.slice(2);
  const load = (file, key, optional) => {
    const p = path.join(ROOT, file);
    if (optional && !fs.existsSync(p)) return undefined;
    const ctx = { window: {} }; vm.createContext(ctx);
    try { vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: file }); }
    catch (e) { console.error('✗ Erreur dans ' + file + ' : ' + e.message + '\n  (virgule ou guillemet manquant ?)'); process.exit(1); }
    return ctx.window[key];
  };
  const SITE = load('data/site.js', 'SITE'), INTERVIEWS = load('data/interviews.js', 'INTERVIEWS'), EN = null; // version anglaise retirée le 2026-12-04 (redirections 301 dans _redirects)
  const ver = require('crypto').createHash('md5').update(['assets/css/style.css', 'assets/js/app.js'].map(f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f)) : '').join('')).digest('hex').slice(0, 8);
  const common = { ver, jobs: load('data/jobs.js', 'JOBS', true), insights: load('data/insights.js', 'INSIGHTS', true), methodes: load('data/methodes.js', 'METHODES', true), layout: load('data/mise-en-page.js', 'MISE_EN_PAGE', true), local: args.indexOf('--local') >= 0, exists: p => fs.existsSync(path.join(ROOT, p)) };
  const res = buildSite(SITE, INTERVIEWS, Object.assign({}, common, { lang: 'fr', bilingue: !!EN }));
  if (EN) {
    // Version anglaise : seuls les avertissements propres à la traduction sont affichés (les autres l'ont déjà été en français)
    const en = buildSite(SITE, INTERVIEWS, Object.assign({}, common, { lang: 'en', en: EN, warn: m => { if (/Version anglaise/.test(m)) console.warn(m); } }));
    Object.assign(res.files, en.files);
    res.files['sitemap.xml'] = sitemapXml(res.sitemap.concat(en.sitemap));
    res.warnings = res.warnings.concat(en.warnings.filter(m => /Version anglaise/.test(m)));
  }
  fs.rmSync(OUT, { recursive: true, force: true });
  Object.keys(res.files).forEach(f => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, res.files[f]); });
  ['assets', 'images'].forEach(d => { if (fs.existsSync(path.join(ROOT, d))) fs.cpSync(path.join(ROOT, d), path.join(OUT, d), { recursive: true }); });
  // Page d'attente « Bientôt en ligne » (servie à la place de l'accueil par functions/_middleware.js quand elle est activée).
  // On y recopie le titre, la description, le canonical, les balises de partage et le JSON-LD de l'accueil : rien ne change pour Google ni pour les aperçus de liens.
  if (fs.existsSync(path.join(ROOT, 'attente', 'index.html'))) {
    fs.cpSync(path.join(ROOT, 'attente'), path.join(OUT, 'attente'), { recursive: true });
    const head = ((res.files['index.html'] || '').match(/<head>([\s\S]*?)<\/head>/) || ['', ''])[1];
    const seo = head.split('\n').filter(l => /^<(title>|meta name="(description|robots|twitter:)|meta property="og:|link rel="(canonical|alternate)"|script type="application\/ld\+json")/.test(l)).join('\n');
    const p = path.join(OUT, 'attente', 'index.html');
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace('<!--SEO-ACCUEIL-->', seo));
  }
  // favicon.ico à la racine : c'est là que Google et les navigateurs le cherchent par défaut
  if (fs.existsSync(path.join(ROOT, 'images', 'favicon.ico'))) fs.copyFileSync(path.join(ROOT, 'images', 'favicon.ico'), path.join(OUT, 'favicon.ico'));
  console.log(`✓ ${Object.keys(res.files).length} fichiers générés dans dist/${EN ? ' (FR + EN)' : ''} · ${res.count.people} Talents, ${res.count.outils} outils (${res.count.pagesOutils} pages), ${res.count.methodes} méthodes, ${res.count.insights} insights` + (res.warnings.length ? ` · ⚠ ${res.warnings.length} avertissement(s) ci-dessus` : ''));
  if (args.indexOf('--strict') >= 0 && res.warnings.length) process.exit(1);
}
