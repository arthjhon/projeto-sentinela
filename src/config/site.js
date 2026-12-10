// Endereço público do site. A página de links é servida também em
// links.sentinela.eco.br, onde os botões precisam de URL absoluta para levar
// ao site principal.
export const SITE_URL = 'https://sentinela.eco.br';

// Host da página de links ("link na bio"): mesmo build do site, mas a raiz
// mostra só a página de links (ver App.jsx).
export const isLinksHost = (hostname) => /^links\./i.test(hostname ?? '');
