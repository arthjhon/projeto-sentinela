# Imagem de compartilhamento (1200 × 630)

`public/og-sentinela.jpg` é a prévia que aparece ao compartilhar o site
(WhatsApp, Instagram, LinkedIn etc.). Ela é gerada a partir de `og.html`, no
mesmo visual do hero da Home.

## Gerar de novo

1. Edite o texto ou o estilo em `og.html`.
2. Abra o arquivo no navegador (Chrome), com a página em 1200 × 630
   (DevTools → modo responsivo → 1200 × 630, zoom 100%).
3. DevTools → menu ⋮ → "Capture node screenshot" no elemento `.og`, ou
   capture com o Playwright:

   ```js
   await page.setViewportSize({ width: 1200, height: 630 });
   await page.goto('file:///<caminho>/scripts/og-image/og.html');
   await page.evaluate(() => document.fonts.ready);
   await page.locator('.og').screenshot({ path: 'public/og-sentinela.jpg', type: 'jpeg', quality: 86 });
   ```

4. Troque o `?v=` do `og:image` no `index.html` (ex.: `?v=3`): as redes guardam
   a prévia em cache pelo endereço, e sem isso continuam mostrando a antiga.
