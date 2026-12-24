# Projeto Sentinela

> **Monitoramento da qualidade da água das lagoas Mundaú e Manguaba, em Alagoas.**
> Boias com sensores enviam as leituras pela internet para uma plataforma web pública e um painel de gestão.

![Status](https://img.shields.io/badge/Status-Protótipo%20em%20testes-orange)
![React](https://img.shields.io/badge/React-19-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-7-B73BFE?style=flat&logo=vite&logoColor=FFD62E)

**Site:** [sentinela.eco.br](https://sentinela.eco.br) · **Monitoramento ao vivo:** [sentinela.eco.br/monitoramento](https://sentinela.eco.br/monitoramento) · **Links:** [links.sentinela.eco.br](https://links.sentinela.eco.br) · **Instagram:** [@sentinelaecobr](https://www.instagram.com/sentinelaecobr/) · **Contato:** contato@sentinela.eco.br

<br/>

## Sobre o projeto

O **Projeto Sentinela** mede, de forma contínua, a qualidade da água do Complexo Estuarino-Lagunar
Mundaú-Manguaba (CELMM), em Alagoas. Uma boia com microcontrolador ESP32-S3 lê os sensores e envia
os valores por MQTT. O site mostra as leituras ao vivo e o histórico, com faixas de referência
baseadas na Resolução CONAMA 357/2005.

O foco é o estuário e quem vive dele, em especial a cata do sururu (*Mytella charruana*), que
sustenta milhares de famílias ribeirinhas. A plataforma também foi pensada para aquicultura
(viveiros de tilápia, camarão e outros cultivos que exigem acompanhamento frequente da água).

**Estágio atual:** uma boia protótipo, planejada para a Lagoa Mundaú, em fase de testes, com a
calibração dos sensores em andamento. O projeto é feito por estudantes do Centro Universitário
Mário Pontes Jucá (UMJ), no Kode.Lab, com apoio do Programa Centelha 3 Alagoas.

<br/>

## O que está neste repositório

| Está aqui | Não está aqui |
|---|---|
| Site público e painel administrativo (React + Vite) | Firmware da boia |
| Esquema do banco, políticas de acesso (RLS) e Edge Functions do Supabase | Projeto da placa eletrônica e da case |
| Worker de dados (Open-Meteo, ANA, detector de falha de sensor, status) | Coeficientes e procedimentos de calibração |
| Infraestrutura como código (stack de dados, broker, nginx, CI/CD) | Documentos de gestão, propostas e dados de parceiros |

<br/>

## Funcionalidades

### Site público

- **Início:** apresentação do projeto, como funciona, vida no estuário e os indicadores que a boia
  mede ou vai medir.
- **Monitoramento** (`/monitoramento`): valores ao vivo com selo Saudável / Atenção / Crítico,
  gráfico ao vivo, série temporal com a faixa saudável, mínimo/média/máximo sobre as faixas de
  referência, distribuição das leituras, índice de qualidade do projeto (0 a 100), saúde do
  dispositivo, mapa com as boias e área de coleta, e imagem para compartilhar.
- **Entenda os dados** (`/entenda`): o que cada parâmetro significa, de onde vêm as faixas
  (CONAMA 357/2005), sensores planejados, o que os dados **não** dizem e perguntas frequentes.
- **Equipe** (`/equipe`) e **Apoie** (`/apoie`).
- **Página de links** em `links.sentinela.eco.br` (link na bio do Instagram).
- Mapa com status real de cada boia: "ao vivo" só quando a placa está conectada ao broker
  (mensagem `<serial>/availability`), não quando o navegador está.
- Responsivo, com o mascote Sururuzinho. Painel e login ficam fora da indexação dos buscadores.

### Painel administrativo (`/admin`)

- **Acesso por papel:** admin, operador e visualizador (Supabase Auth + RLS). Contas novas sempre
  nascem como visualizador.
- **Visão geral:** estado da frota, clima e aporte de água doce, e os dados da boia selecionada
  (histórico 1h / 24h / 7d / 30d, exportação CSV, eventos do detector, diagnóstico da placa).
- **Boias:** frota com cadastro (lagoa, posição, modo bancada/campo, número de série) e uma
  **ficha por boia** (`/admin/boias/<código>`), com dispositivo, sensores, calibrações e linha do
  tempo de manutenção, firmware e saúde. Trocar a placa de uma boia não exige deploy.
- **Firmware (OTA):** atualização remota pelo servidor, com verificação de integridade e volta
  automática à versão anterior se a nova falhar.
- **Contexto ambiental:** previsão do tempo (Open-Meteo) e chuva, vazão e nível do rio Mundaú (ANA).
- **Status do sistema:** saúde da plataforma e da coleta do worker.
- **Configurações:** site público, changelog, operadores e auditoria (log append-only; o autor é
  gravado pelo servidor).

<br/>

## Arquitetura

<p align="center">
  <img src=".github/assets/arquitetura.svg" width="900"
       alt="Arquitetura: a boia envia as medições por MQTT ao Mosquitto, que repassa ao Telegraf e ao InfluxDB. O navegador recebe os dados ao vivo do broker, o site e o histórico pelo nginx, e usa o Supabase para login e cadastros. O worker em Python busca clima e rios em APIs públicas e grava no InfluxDB e no Supabase. O tráfego passa pela Cloudflare, que serve uma cópia do site no GitHub Pages se o servidor cair." />
</p>

| Camada | Tecnologia |
|---|---|
| Frontend | React 19, Vite 7, React Router, Recharts, Leaflet, Lucide; CSS próprio, sem framework |
| Testes | Vitest (frontend), pytest (worker), testes de shell da infra |
| Dispositivo | ESP32-S3 (Heltec WiFi LoRa 32 V3), MQTT sobre WebSocket com TLS; serial e senha MQTT na memória da placa, nunca no código |
| Broker | Mosquitto próprio. Navegadores leem de forma anônima e só leitura; placas e a função de OTA usam outra porta, com senha |
| Backend | Supabase self-hosted (auth, Postgres com RLS, storage, Edge Functions) |
| Séries temporais | InfluxDB, alimentado pelo Telegraf |
| Worker | Python: Open-Meteo, ANA (HidroWebService), detector de falha de sensor, status da plataforma |
| Rede e borda | Cloudflare (DNS, Tunnel, Worker de failover), Tailscale para o deploy |
| E-mail | Resend (envio do painel) e Cloudflare Email Routing (recebimento) |

<br/>

## Parâmetros e faixas de referência

| Parâmetro | Saudável | Atenção | Fonte |
|---|---|---|---|
| Temperatura | 22 a 30 °C | 18 a 32 °C | Critério do projeto (a CONAMA 357 não fixa temperatura) |
| pH | 6,5 a 8,5 | 6,0 a 9,0 | CONAMA 357/2005, Art. 21 (salobras classe 1) e Art. 14 |
| Turbidez | até 40 NTU | até 100 NTU | CONAMA 357/2005, Art. 14 e 15 (salobras pedem "virtualmente ausentes") |
| Oxigênio dissolvido *(planejado)* | não inferior a 5 mg/L | — | CONAMA 357/2005, Art. 21 |
| Salinidade / condutividade *(planejado)* | 0,5 a 30 ‰ | — | CONAMA 357/2005, Art. 2º |

As faixas ficam em `src/config/waterQuality.js` e são as mesmas do site e do painel.

<br/>

## Atualização remota (OTA)

<p align="center">
  <img src=".github/assets/ota.svg" width="860"
       alt="Atualização remota: o admin envia o .bin pelo painel ao Storage privado, com SHA-256 calculado no navegador; a Edge Function ota-command confere no servidor que quem chamou é admin e publica em serial/ota/command a url assinada, a versão e o sha256; a placa baixa, confere o SHA-256, grava no outro slot e reinicia; a imagem nova só é confirmada depois de falar com o broker, senão a placa volta sozinha à anterior." />
</p>

O navegador nunca publica no broker. Cada placa tem número de série permanente (`snt-NNNN`) e
senha MQTT própria, gravados por USB com `infra/bin/provision-board.py`.

<br/>

## Deploy e alta disponibilidade

- **Produção:** o site é servido por nginx numa VM, atrás de um Cloudflare Tunnel (sem porta
  exposta). Todo push na `main` gera o build no GitHub Actions (`deploy.yml`) e envia só o
  `dist/` para a VM, com aprovação manual no environment `production`.
- **Stack de dados:** mudanças em `worker/` ou `infra/` passam por teste e são implantadas pelo
  workflow `stack.yml`, também com aprovação.
- **Failover:** depois de cada deploy aprovado em produção, uma cópia estática do mesmo commit é
  publicada no GitHub Pages (`pages.yml`). Um Worker
  da Cloudflare serve essa cópia, com um aviso de "modo limitado", se a VM cair. Nesse modo
  ficam no ar só as páginas públicas; login, painel e dados ao vivo voltam com a VM.
- **Domínios:** `sentinela.eco.br` (site), `links.sentinela.eco.br`, `api.sentinela.eco.br` e
  `mqtt.sentinela.eco.br`. O domínio antigo `sentinela.arthlabs.dev` redireciona para o novo;
  `supabase.arthlabs.dev` e `mqtt.arthlabs.dev` continuam no ar porque o firmware usa esses hosts.

Os procedimentos de operação da produção (instalação na VM, backup, rotação de segredos) são
mantidos pela equipe fora deste repositório público. O [`infra/README.md`](infra/README.md) descreve a
infraestrutura como código e o que é preciso para desenvolver localmente.

<br/>

## Rodando localmente

Pré-requisitos: **Node.js 20.19 ou mais novo** e npm.

```bash
git clone https://github.com/arthjhon/projeto-sentinela.git
cd projeto-sentinela
npm install
cp .env.example .env.local   # preencha as variáveis (ver abaixo)
npm run dev                  # http://localhost:5173
```

Outros comandos: `npm test` (Vitest), `npm run lint` (ESLint), `npm run build`.

### Variáveis do `.env.local`

| Variável | Para quê |
|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Backend (auth e banco) |
| `VITE_MQTT_BROKER_URL` | Broker para os dados ao vivo |
| `VITE_CARTO_BASEMAPS_KEY` *(opcional)* | Estilo escuro do mapa; sem ela, o mapa usa o Esri World Dark Gray |
| `INFLUXDB_URL`, `INFLUXDB_READ_TOKEN` | Histórico (lido pelo proxy do Vite, ver abaixo) |
| `DEV_SUPABASE_PROXY`, `DEV_MQTT_PROXY` *(opcional)* | Repassa Supabase e MQTT locais pela própria porta 5173 |

Só variáveis `VITE_*` vão para o bundle do navegador, que é público. **Nunca** dê prefixo `VITE_`
ao token do InfluxDB: o navegador chama apenas `/influx/q/<nome>` (consultas nomeadas, só leitura)
e quem anexa o token é o proxy, no servidor (o `vite.config.js` em desenvolvimento, o nginx em
produção). Use um token **somente leitura**.

### Banco de dados (Supabase)

O projeto usa Supabase self-hosted, mas também funciona com um projeto em supabase.com. Rode no SQL
Editor os arquivos de `supabase/schema/` na ordem do prefixo e depois os de `supabase/migrations/`
na ordem do nome. Todos podem ser executados de novo sem erro.

Depois crie o primeiro usuário em *Authentication → Add User* e promova-o:
`UPDATE public.profiles SET role = 'admin' WHERE id = '<uuid>';` (contas novas sempre entram como
`visualizador`; o papel nunca vem do cliente).

### Stack de dados (InfluxDB, Telegraf, broker, worker)

A composição está em `infra/stack/compose.yml` (e `compose.dev.yml` para desenvolvimento). Testes
locais e o backfill da ANA no ambiente de desenvolvimento estão em [`infra/README.md`](infra/README.md).

<br/>

## Roadmap

<p align="center">
  <img src=".github/assets/roadmap.svg" width="860"
       alt="Roadmap. Feito: site público com monitoramento ao vivo, histórico, faixas de referência e página Entenda os dados; painel com acesso por papel, ficha por boia, auditoria e conta de demonstração só leitura; broker MQTT próprio, identidade por placa e OTA pelo servidor com volta automática; stack de dados em produção (InfluxDB, Telegraf, worker com Open-Meteo, ANA e detector de falhas); deploy automático com aprovação, failover no GitHub Pages e domínio sentinela.eco.br. Próximos passos: calibração rastreável dos sensores de pH e turbidez; sensores de oxigênio dissolvido (óptico) e condutividade/salinidade, de imersão contínua (RS485); 4G e energia solar nas boias, nova case com caixa estanque acima d’água e tubo só para os sensores; novas boias na Mundaú e na Manguaba; alertas automáticos para a equipe quando um parâmetro sai da faixa; download público do histórico; suporte a viveiros de aquicultura." />
</p>

<br/>

## Contribuindo

1. Parta da branch `dev` atualizada (`git switch dev && git pull`).
2. Crie uma branch para a mudança (`git switch -c design/minha-mudanca`).
3. Rode `npm test` e `npm run lint` antes de abrir o PR.
4. Abra o Pull Request **para a `dev`** e peça revisão. A `main` é a produção.

Commits e código em inglês; textos da interface em português.

<br/>

## Equipe

Estudantes do **Centro Universitário Mário Pontes Jucá (UMJ)**, no **Kode.Lab**.

<p align="center">
  <img src=".github/assets/equipe.png" width="860"
       alt="Equipe: Arthur Jhonathas, coordenação, infraestrutura e IoT; Maryana Raphaely, UI/UX, front-end e identidade visual; Maycon Vinicius, firmware; Anwar Quirino, firmware e testes em campo; Luiz Henrique, eletrônica e sensores; Pedro Henrique, montagem e validação; Marcos Paulo, documentação técnica." />
</p>

Apoio: **Programa Centelha 3 Alagoas** (FAPEAL, SECTI-AL, SEBRAE-AL, MCTI, FINEP, CNPq, CONFAP e
Fundação CERTI).

<p align="center">
  <img src="public/assinatura/apoio-centelha-v1.png" width="520"
       alt="Apoio: Programa Centelha 3 Alagoas · FAPEAL, SECTI-AL, SEBRAE-AL, MCTI, FINEP, CNPq, CONFAP e Fundação CERTI" />
</p>

<br/>

## Licença

O código deste repositório (site, painel, migrations e functions do Supabase, worker e
infraestrutura como código) é software livre sob a **GNU Affero General Public License v3.0**,
somente a versão 3 (`AGPL-3.0-only`). O texto está em [LICENSE](LICENSE).

Você pode usar, estudar, modificar e redistribuir o código. Quem distribuir uma versão
modificada, ou oferecê-la a outras pessoas pela rede, precisa disponibilizar o código-fonte dela
sob a mesma licença.

Ficam fora da licença, com os detalhes em [NOTICE](NOTICE):

- a marca **Sentinela**, o logotipo, o escudo, o mascote Sururuzinho e as demais peças de
  identidade visual;
- as fotografias, inclusive as da equipe;
- os logotipos de terceiros (UMJ, Kode.Lab, Programa Centelha e instituições apoiadoras, redes
  sociais).

Um fork pode usar o código, mas precisa trocar o nome e a identidade visual. A fonte Intel One
Mono segue a SIL Open Font License, e cada dependência segue a sua própria licença.
