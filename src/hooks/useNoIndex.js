import { useEffect } from 'react';

// Pede aos buscadores que não indexem a tela atual. O nginx responde 200 para
// qualquer rota (SPA), então a meta é o que o Google vê ao renderizar. Reforço
// da regra da Cloudflare que manda X-Robots-Tag em /admin e /login.
export function addRobotsMeta(doc, content = 'noindex, nofollow') {
  const meta = doc.createElement('meta');
  meta.name = 'robots';
  meta.content = content;
  doc.head.appendChild(meta);
  return () => meta.remove();
}

export function useNoIndex(content = 'noindex, nofollow') {
  useEffect(() => addRobotsMeta(document, content), [content]);
}
