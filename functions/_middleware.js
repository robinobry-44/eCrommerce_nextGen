// Redirige l'ancienne adresse Cloudflare (ecrommerce-nextgen.pages.dev) et la version www
// vers le domaine principal, pour qu'il n'existe qu'une seule version du site (SEO).
// Les URL de prévisualisation (xxxx.ecrommerce-nextgen.pages.dev) ne sont pas redirigées.
const CANONICAL_HOST = 'ecrommerce-nextgen.fr';
const REDIRECT_HOSTS = ['ecrommerce-nextgen.pages.dev', 'www.ecrommerce-nextgen.fr'];

// ---------- Page d'attente « Bientôt en ligne » ----------
// actif   : true pour masquer, false pour revenir au site normal (une ligne à changer, puis publier).
// portee  : 'accueil' = seule la page d'accueil est masquée (recommandé : les fiches talents gardent leur trafic et leur référencement)
//           'site'    = tout le site est masqué (à réserver à 1 ou 2 jours maximum)
// statut  : 503 = « fermé temporairement » : Google garde la page en mémoire telle quelle (recommandé jusqu'à 2 jours environ).
//           200 = page normale : à préférer si l'attente dure plus longtemps (Google indexe alors la page d'attente,
//                 qui reprend le titre, la description et le canonical de l'accueil).
// Pour voir le vrai site pendant que la page est active : ajouter ?apercu=nextgen à l'adresse (un cookie le retient 7 jours),
// et ?apercu=off pour revoir la page d'attente.
const ATTENTE = { actif: false, portee: 'accueil', statut: 200, retryAfter: 86400, cleApercu: 'nextgen' };

// Fichiers jamais masqués : la page d'attente elle-même, les images, le CSS, et surtout robots.txt
// (Google conseille de ne jamais renvoyer 503 sur robots.txt, sinon il arrête d'explorer tout le site).
const TOUJOURS_LIBRES = /^\/(attente\/|images\/|assets\/|favicon\.ico$|robots\.txt$|sitemap\.xml$|llms\.txt$|_)/;

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  if (REDIRECT_HOSTS.includes(url.hostname)) {
    url.hostname = CANONICAL_HOST;
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  // Page d'attente désactivée : son adresse directe renvoie vers l'accueil (302 : elle pourra resservir)
  if (!ATTENTE.actif && /^\/attente(\/(index\.html)?)?$/.test(url.pathname)) return Response.redirect(new URL('/', url).toString(), 302);
  if (!ATTENTE.actif || !['GET', 'HEAD'].includes(request.method)) return context.next();

  // La page d'attente ouverte directement à son adresse (/attente/) ne doit pas être indexée en doublon de l'accueil
  if (url.pathname.startsWith('/attente/')) {
    const r = await context.next();
    if (!/text\/html/.test(r.headers.get('content-type') || '')) return r;
    const res = new Response(r.body, r);
    res.headers.set('X-Robots-Tag', 'noindex');
    return res;
  }
  if (TOUJOURS_LIBRES.test(url.pathname)) return context.next();

  // Accès d'aperçu pour Robin
  const q = url.searchParams.get('apercu');
  if (q === ATTENTE.cleApercu || q === 'off') {
    url.searchParams.delete('apercu');
    const cookie = q === 'off' ? 'nextgen_apercu=; Path=/; Max-Age=0; Secure; SameSite=Lax' : `nextgen_apercu=${ATTENTE.cleApercu}; Path=/; Max-Age=604800; Secure; HttpOnly; SameSite=Lax`;
    return new Response(null, { status: 302, headers: { Location: url.pathname + url.search, 'Set-Cookie': cookie, 'Cache-Control': 'no-store' } });
  }
  if ((request.headers.get('cookie') || '').includes(`nextgen_apercu=${ATTENTE.cleApercu}`)) return context.next();

  const masque = ATTENTE.portee === 'site' || url.pathname === '/' || url.pathname === '/index.html';
  if (!masque) return context.next();

  const page = await env.ASSETS.fetch(new URL('/attente/', url.origin));
  const headers = new Headers({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  if (ATTENTE.statut === 503) headers.set('Retry-After', String(ATTENTE.retryAfter));
  return new Response(request.method === 'HEAD' ? null : page.body, { status: ATTENTE.statut, headers });
}
