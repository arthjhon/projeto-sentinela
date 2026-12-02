import { useEffect } from 'react';

// Título da aba e meta description por página. O index.html traz os valores
// padrão (e a prévia Open Graph, que robôs de redes sociais leem sem rodar
// JS); isto só refina para quem executa JS, como o Google. Ao sair da página,
// restaura o que havia antes.
export function usePageMeta(title, description) {
  useEffect(() => {
    const previousTitle = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');

    if (title) document.title = title;
    if (meta && description) meta.setAttribute('content', description);

    return () => {
      document.title = previousTitle;
      if (meta && previousDescription != null) meta.setAttribute('content', previousDescription);
    };
  }, [title, description]);
}
